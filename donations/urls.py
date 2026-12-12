from django.urls import path

from .payments import CheckoutView, StripeWebhookView
from .views import (
    ConfirmDonationView, CreateDonationView, DonationDetailView,
    MyDonationsExportView, MyDonationsView,
)

urlpatterns = [
    path("", CreateDonationView.as_view(), name="donation-create"),
    path("my-donations/", MyDonationsView.as_view(), name="my-donations"),
    path("my-donations/export/", MyDonationsExportView.as_view(), name="my-donations-export"),
    path("webhook/", StripeWebhookView.as_view(), name="stripe-webhook"),
    path("<int:pk>/", DonationDetailView.as_view(), name="donation-detail"),
    path("<int:pk>/checkout/", CheckoutView.as_view(), name="donation-checkout"),
    path("<int:pk>/confirm/", ConfirmDonationView.as_view(), name="donation-confirm"),
]