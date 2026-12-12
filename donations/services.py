from django.db import transaction

from campaigns.models import Campaign
from .models import Donation, DonationStatus


def mark_donation_success(donation_id, transaction_id):
    """
    Move a donation to SUCCESS and add it to the campaign total, exactly once.

    The only place raised_amount changes. Called by the Stripe webhook (real
    payments) and by the simulated-confirm endpoint (local dev). It is idempotent:
    Stripe retries webhooks and can deliver the same event twice, and a second call
    must not count the money twice. Locking the donation row inside the transaction
    makes two simultaneous deliveries queue up, so the second one sees SUCCESS.

    Returns (donation, changed).
    """
    with transaction.atomic():
        donation = Donation.objects.select_for_update().get(pk=donation_id)
        if donation.status == DonationStatus.SUCCESS:
            return donation, False

        # PENDING or FAILED -> SUCCESS. If Stripe says it was paid, the money is
        # taken, so we record it even if we had marked the donation failed earlier.
        campaign = Campaign.objects.select_for_update().get(pk=donation.campaign_id)
        campaign.raised_amount = campaign.raised_amount + donation.amount
        campaign.save(update_fields=["raised_amount", "updated_at"])

        donation.status = DonationStatus.SUCCESS
        donation.transaction_id = transaction_id
        donation.save(update_fields=["status", "transaction_id", "updated_at"])
        return donation, True


def mark_donation_failed(donation_id):
    """PENDING -> FAILED (checkout expired or payment failed). Never downgrades SUCCESS."""
    with transaction.atomic():
        donation = Donation.objects.select_for_update().get(pk=donation_id)
        if donation.status == DonationStatus.PENDING:
            donation.status = DonationStatus.FAILED
            donation.save(update_fields=["status", "updated_at"])
        return donation