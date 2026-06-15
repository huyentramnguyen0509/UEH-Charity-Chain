from rest_framework import serializers
from .models import UserWallet, Campaign, Donation, CampaignLog, Refund, WithdrawLog, SpendingReport


class UserWalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserWallet
        fields = "__all__"


class CampaignSerializer(serializers.ModelSerializer):
    class Meta:
        model = Campaign
        fields = "__all__"


class DonationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Donation
        fields = "__all__"


class CampaignLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampaignLog
        fields = "__all__"


class RefundSerializer(serializers.ModelSerializer):
    class Meta:
        model = Refund
        fields = "__all__"


class WithdrawLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = WithdrawLog
        fields = "__all__"

class SpendingReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = SpendingReport
        fields = "__all__"