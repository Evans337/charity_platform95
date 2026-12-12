from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from campaigns.models import Campaign
from .models import Donation, DonationStatus
from .permissions import IsDonationOwnerOrAdmin, IsCampaignOwnerOrAdmin
from .serializers import CreateDonationSerializer, DonationSerializer
from .services import mark_donation_success


class CreateDonationView(generics.CreateAPIView):
    """
    POST /api/donations/ (any authenticated user creates a PENDING donation).
    This does NOT touch campaign.raised_amount; that happens only when the
    payment is confirmed.
    """
    serializer_class = CreateDonationSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        donation = serializer.save(donor=request.user, status=DonationStatus.PENDING)
        return Response(DonationSerializer(donation).data, status=status.HTTP_201_CREATED)


class ConfirmDonationView(APIView):
    """
    POST /api/donations/:id/confirm/ (SIMULATED PAYMENTS ONLY)

    Lets a donor mark their own donation as paid without paying. That is only
    acceptable for local development, so it is refused (403) whenever real
    payments are on. Real payments are confirmed by the Stripe webhook alone.
    """
    permission_classes = [IsAuthenticated, IsDonationOwnerOrAdmin]

    def post(self, request, pk):
        if not settings.PAYMENTS_SIMULATED:
            return Response(
                {"error": "Manual confirmation is disabled. Payments are confirmed by Stripe."},
                status=status.HTTP_403_FORBIDDEN,
            )

        donation = get_object_or_404(Donation, pk=pk)
        self.check_object_permissions(request, donation)

        if donation.status != DonationStatus.PENDING:
            return Response(
                {"error": f"Donation is already {donation.status}, cannot confirm again."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        donation, _ = mark_donation_success(donation.id, f"SIMULATED-{donation.id}")
        return Response(DonationSerializer(donation).data)


class DonationDetailView(generics.RetrieveAPIView):
    """GET /api/donations/:id/ (the donor or an admin; used to poll status after paying)."""
    queryset = Donation.objects.select_related("campaign", "donor")
    serializer_class = DonationSerializer
    permission_classes = [IsAuthenticated, IsDonationOwnerOrAdmin]


class MyDonationsView(generics.ListAPIView):
    """GET /api/donations/my-donations/ (the logged-in donor's own donation history)."""
    serializer_class = DonationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Donation.objects.filter(donor=self.request.user)


class CampaignDonationsView(generics.ListAPIView):
    """
    GET /api/campaigns/:campaign_id/donations/
    Only the owning charity or an admin can see the individual donation list
    (donor identities). Public totals already show on the campaign itself
    via raised_amount; this endpoint is for the charity's own dashboard.
    """
    serializer_class = DonationSerializer
    permission_classes = [IsAuthenticated, IsCampaignOwnerOrAdmin]

    def get_queryset(self):
        campaign = get_object_or_404(Campaign, pk=self.kwargs["campaign_id"])
        self.check_object_permissions(self.request, campaign)
        return Donation.objects.filter(campaign=campaign, status=DonationStatus.SUCCESS)


# ---------------------------------------------------------------------------
# Exports (pandas): CSV or Excel downloads
# Use ?type=csv (default) or ?type=xlsx. Not ?format= (DRF reserves that one).
# ---------------------------------------------------------------------------
import pandas as pd

from .exports import dataframe_response


def _file_type(request):
    return "xlsx" if request.query_params.get("type") == "xlsx" else "csv"


def _fmt_date(series):
    return pd.to_datetime(series, utc=True).dt.strftime("%Y-%m-%d %H:%M")


class CampaignDonationsExportView(APIView):
    """GET /api/campaigns/:id/donations/export/ (owning charity or admin only)."""
    permission_classes = [IsAuthenticated, IsCampaignOwnerOrAdmin]

    def get(self, request, campaign_id):
        campaign = get_object_or_404(Campaign, pk=campaign_id)
        self.check_object_permissions(request, campaign)

        rows = Donation.objects.filter(
            campaign=campaign, status=DonationStatus.SUCCESS
        ).select_related("donor").order_by("created_at")

        data = [
            {
                "Date (UTC)": d.created_at,
                "Donor": "Anonymous" if d.anonymous else d.donor.name,
                "Amount": float(d.amount),
                "Message": d.message or "",
                "Transaction ID": d.transaction_id or "",
            }
            for d in rows
        ]
        columns = ["Date (UTC)", "Donor", "Amount", "Message", "Transaction ID"]
        df = pd.DataFrame(data, columns=columns)
        if not df.empty:
            df["Date (UTC)"] = _fmt_date(df["Date (UTC)"])

        return dataframe_response(df, f"campaign-{campaign.id}-donations", _file_type(request))


class MyDonationsExportView(APIView):
    """GET /api/donations/my-donations/export/ (the logged-in user's own history)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        rows = Donation.objects.filter(donor=request.user).select_related("campaign").order_by("created_at")

        data = [
            {
                "Date (UTC)": d.created_at,
                "Campaign": d.campaign.title,
                "Amount": float(d.amount),
                "Status": d.status,
                "Transaction ID": d.transaction_id or "",
            }
            for d in rows
        ]
        columns = ["Date (UTC)", "Campaign", "Amount", "Status", "Transaction ID"]
        df = pd.DataFrame(data, columns=columns)
        if not df.empty:
            df["Date (UTC)"] = _fmt_date(df["Date (UTC)"])

        return dataframe_response(df, "my-donations", _file_type(request))