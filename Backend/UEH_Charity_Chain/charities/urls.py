from django.urls import path
from .views import upload_ipfs_image
from .views import (
    UserWalletListView,
    CampaignListView,
    CampaignDetailView,
    DonationListView,
    CampaignLogListView,
    RefundListView,
    WithdrawLogListView,
    Web3StatusView,
    ContractCampaignDetailView,
    SpendingReportListView,
)

urlpatterns = [
    path("wallets/", UserWalletListView.as_view()),
    path("campaigns/", CampaignListView.as_view()),
    path("campaigns/<int:pk>/", CampaignDetailView.as_view()),
    path("donations/", DonationListView.as_view()),
    path("campaign-logs/", CampaignLogListView.as_view()),
    path("refunds/", RefundListView.as_view()),
    path("withdraws/", WithdrawLogListView.as_view()),
    path("web3/status/", Web3StatusView.as_view()),
    path("contract/campaigns/<int:campaign_id>/", ContractCampaignDetailView.as_view()),
    path("upload-ipfs/", upload_ipfs_image),
    path("spending-reports/", SpendingReportListView.as_view()),
]