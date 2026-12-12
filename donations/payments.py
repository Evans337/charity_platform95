import logging
from decimal import Decimal

import stripe
from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Donation, DonationStatus
from .permissions import IsDonationOwnerOrAdmin
from .services import mark_donation_failed, mark_donation_success

logger = logging.getLogger(__name__)


def to_cents(amount: Decimal) -> int:
    return int((amount * 100).quantize(Decimal("1")))


class CheckoutView(APIView):
    """
    POST /api/donations/:id/checkout/

    Starts a Stripe Checkout payment for a PENDING donation and returns the
    Stripe-hosted page URL for the frontend to redirect to. Card details never
    touch our server (Stripe collects them), which keeps us out of PCI scope.

    In simulated mode (local dev, no Stripe key) it returns {"simulated": true}
    and the frontend falls back to the manual confirm endpoint.
    """
    permission_classes = [IsAuthenticated, IsDonationOwnerOrAdmin]

    def post(self, request, pk):
        donation = get_object_or_404(Donation.objects.select_related("campaign"), pk=pk)
        self.check_object_permissions(request, donation)

        if donation.status != DonationStatus.PENDING:
            return Response(
                {"error": f"Donation is already {donation.status}."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if settings.PAYMENTS_SIMULATED:
            return Response({"simulated": True})

        if not settings.STRIPE_SECRET_KEY:
            return Response({"error": "Payments are not configured."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        campaign = donation.campaign
        try:
            session = stripe.checkout.Session.create(
                api_key=settings.STRIPE_SECRET_KEY,
                mode="payment",
                line_items=[{
                    "quantity": 1,
                    "price_data": {
                        "currency": settings.DONATION_CURRENCY,
                        "unit_amount": to_cents(donation.amount),
                        "product_data": {"name": f"Donation to {campaign.title}"},
                    },
                }],
                client_reference_id=str(donation.id),
                metadata={"donation_id": str(donation.id)},
                customer_email=request.user.email,
                success_url=f"{settings.FRONTEND_URL}/donation/success?donation={donation.id}",
                cancel_url=f"{settings.FRONTEND_URL}/campaigns/{campaign.id}",
                # Same donation always maps to the same key, so a double-click
                # can't create two sessions.
                idempotency_key=f"donation-{donation.id}-checkout",
            )
        except stripe.StripeError:
            logger.exception("Stripe checkout session creation failed for donation %s", donation.id)
            return Response({"error": "Could not start payment. Please try again."},
                            status=status.HTTP_502_BAD_GATEWAY)

        donation.stripe_session_id = session.id
        donation.save(update_fields=["stripe_session_id", "updated_at"])
        return Response({"url": session.url})


class StripeWebhookView(APIView):
    """
    POST /api/donations/webhook/ (called by Stripe, not by browsers)

    This is the only thing that can confirm a real payment. Anyone can POST to
    this URL, so every request must carry a valid Stripe signature, computed with
    our webhook secret over the raw body. We never trust the browser's redirect
    back to /donation/success as proof of payment.
    """
    authentication_classes = []
    permission_classes = []

    def post(self, request):
        if not settings.STRIPE_WEBHOOK_SECRET:
            return Response({"error": "Webhook not configured."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        try:
            event = stripe.Webhook.construct_event(
                request.body,
                request.META.get("HTTP_STRIPE_SIGNATURE", ""),
                settings.STRIPE_WEBHOOK_SECRET,
            )
        except (ValueError, stripe.SignatureVerificationError):
            return Response({"error": "Invalid signature."}, status=status.HTTP_400_BAD_REQUEST)

        event_type = event["type"]
        session = event["data"]["object"]
        # Recent stripe-python versions return StripeObject, which isn't a dict
        # (so .get() raises). Convert to a plain dict once, here.
        if hasattr(session, "to_dict"):
            session = session.to_dict()

        if event_type in ("checkout.session.completed", "checkout.session.async_payment_succeeded"):
            self._handle_paid(session)
        elif event_type in ("checkout.session.expired", "checkout.session.async_payment_failed"):
            donation = self._find_donation(session)
            if donation:
                mark_donation_failed(donation.id)

        # Always 200 for events we handled or don't care about; a non-2xx makes
        # Stripe retry for days.
        return Response({"received": True})

    @staticmethod
    def _find_donation(session):
        donation_id = (session.get("metadata") or {}).get("donation_id")
        if not donation_id or not str(donation_id).isdigit():
            return None
        return Donation.objects.filter(pk=int(donation_id)).first()

    def _handle_paid(self, session):
        if session.get("payment_status") != "paid":
            return  # e.g. delayed payment methods: wait for async_payment_succeeded

        donation = self._find_donation(session)
        if donation is None:
            logger.warning("Paid session %s has no matching donation", session.get("id"))
            return

        # Verify the payment is really for this donation, in the amount we expect,
        # before crediting the campaign.
        problems = []
        if donation.stripe_session_id != session.get("id"):
            problems.append("session id mismatch")
        if session.get("amount_total") != to_cents(donation.amount):
            problems.append(f"amount {session.get('amount_total')} != {to_cents(donation.amount)}")
        if (session.get("currency") or "").lower() != settings.DONATION_CURRENCY:
            problems.append("currency mismatch")
        if problems:
            logger.error("Refusing to credit donation %s: %s", donation.id, "; ".join(problems))
            return

        mark_donation_success(donation.id, session.get("payment_intent") or session.get("id"))