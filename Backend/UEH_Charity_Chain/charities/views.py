import os
import requests
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from .services.web3_service import is_connected, get_latest_block
from .services.web3_service import get_campaign_from_contract
from .models import UserWallet, Campaign, Donation, CampaignLog, Refund, WithdrawLog, SpendingReport
from .serializers import (
    UserWalletSerializer,
    CampaignSerializer,
    DonationSerializer,
    CampaignLogSerializer,
    RefundSerializer,
    WithdrawLogSerializer,
    SpendingReportSerializer,
)


class UserWalletListView(APIView):
    def get(self, request):
        wallets = UserWallet.objects.all()
        serializer = UserWalletSerializer(wallets, many=True)
        return Response(serializer.data)

    def post(self, request):
        address = request.data.get("wallet_address")
        if not address:
            return Response({"error": "wallet_address is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        wallet, created = UserWallet.objects.get_or_create(
            wallet_address=address,
            defaults={"role": request.data.get("role", "DONOR")}
        )
        serializer = UserWalletSerializer(wallet)
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class CampaignListView(APIView):
    def get(self, request):
        campaigns = Campaign.objects.all().order_by('-created_at')
        serializer = CampaignSerializer(campaigns, many=True)
        return Response(serializer.data)

    def post(self, request):
        creator_address = request.data.get("creator_address")
        if not creator_address:
            return Response({"error": "creator_address is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        wallet, _ = UserWallet.objects.get_or_create(wallet_address=creator_address)
        
        data = request.data.copy()
        data["creator_address"] = wallet.wallet_address
        
        serializer = CampaignSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CampaignDetailView(APIView):
    def get(self, request, pk):
        campaign = get_object_or_404(Campaign, pk=pk)
        serializer = CampaignSerializer(campaign)
        return Response(serializer.data)
        
    def patch(self, request, pk):
        campaign = get_object_or_404(Campaign, pk=pk)
        serializer = CampaignSerializer(campaign, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DonationListView(APIView):
    def get(self, request):
        donations = Donation.objects.all().order_by('-timestamp')
        serializer = DonationSerializer(donations, many=True)
        return Response(serializer.data)

    def post(self, request):
        campaign_id = request.data.get("campaign")
        donor_address = request.data.get("donor_address")
        
        if not campaign_id or not donor_address:
            return Response({"error": "campaign and donor_address are required"}, status=status.HTTP_400_BAD_REQUEST)
            
        campaign = get_object_or_404(Campaign, pk=campaign_id)

        if campaign.status != "ACTIVE":
            return Response(
                {"error": "Only ACTIVE campaigns can receive donations."},
                status=status.HTTP_400_BAD_REQUEST
            )

        donor, _ = UserWallet.objects.get_or_create(wallet_address=donor_address)
        
        data = request.data.copy()
        data["campaign"] = campaign.id
        data["donor_address"] = donor.wallet_address
        
        serializer = DonationSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            
            campaign.raised_amount += serializer.validated_data["amount"]
            campaign.save()
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CampaignLogListView(APIView):
    def get(self, request):
        logs = CampaignLog.objects.all().order_by('-timestamp')
        serializer = CampaignLogSerializer(logs, many=True)
        return Response(serializer.data)
        
    def post(self, request):
        serializer = CampaignLogSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RefundListView(APIView):
    def get(self, request):
        refunds = Refund.objects.all().order_by('-timestamp')
        serializer = RefundSerializer(refunds, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = RefundSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class WithdrawLogListView(APIView):
    def get(self, request):
        withdraws = WithdrawLog.objects.all().order_by('-timestamp')
        serializer = WithdrawLogSerializer(withdraws, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = WithdrawLogSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class Web3StatusView(APIView):
    def get(self, request):
        connected = is_connected()
        return Response({
            "connected": connected,
            "latest_block": get_latest_block() if connected else None
        })


class ContractCampaignDetailView(APIView):
    def get(self, request, campaign_id):
        try:
            data = get_campaign_from_contract(campaign_id)
            return Response(data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class SpendingReportListView(APIView):
    def get(self, request):
        reports = SpendingReport.objects.all().order_by("-created_at")
        serializer = SpendingReportSerializer(reports, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = SpendingReportSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
@api_view(["POST"])
def upload_ipfs_image(request):
    file = request.FILES.get("file")

    if not file:
        return Response(
            {"error": "No file uploaded"},
            status=status.HTTP_400_BAD_REQUEST
        )

    token = os.getenv("PINATA_TOKEN")

    if not token:
        return Response(
            {"error": "Missing PINATA_TOKEN"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    url = "https://uploads.pinata.cloud/v3/files"

    files = {
        "file": (file.name, file.read(), file.content_type)
    }

    data = {
        "network": "public",
        "name": file.name
    }

    headers = {
        "Authorization": f"Bearer {token}"
    }

    res = requests.post(
        url,
        headers=headers,
        files=files,
        data=data
    )

    if res.status_code not in [200, 201]:
        return Response(
            {"error": res.text},
            status=status.HTTP_400_BAD_REQUEST
        )

    data = res.json()
    cid = data.get("data", {}).get("cid")

    if not cid:
        return Response(
            {"error": "No CID returned from Pinata"},
            status=status.HTTP_400_BAD_REQUEST
        )

    image_url = f"https://gateway.pinata.cloud/ipfs/{cid}"

    return Response({
        "cid": cid,
        "image_url": image_url
    })