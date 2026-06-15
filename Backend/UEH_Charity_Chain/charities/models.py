from django.db import models


class UserWallet(models.Model):
    ROLE_CHOICES = [
        ("SUPER_ADMIN", "SUPER_ADMIN"),
        ("CLB_ADMIN", "CLB_ADMIN"),
        ("DONOR", "DONOR"),
    ]

    wallet_address = models.CharField(max_length=42, primary_key=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="DONOR")
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.wallet_address


class Campaign(models.Model):
    STATUS_CHOICES = [
        ("PENDING", "PENDING"),
        ("ACTIVE", "ACTIVE"),
        ("PAUSED", "PAUSED"),
        ("REJECTED", "REJECTED"),
        ("FAILED", "FAILED"),
        ("SUCCESSFUL", "SUCCESSFUL"),
    ]

    campaign_name = models.CharField(max_length=200)
    description = models.TextField(null=True, blank=True)
    goal_amount = models.DecimalField(max_digits=36, decimal_places=18)
    raised_amount = models.DecimalField(max_digits=36, decimal_places=18, default=0)

    deadline = models.DateTimeField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING"
    )

    creator_address = models.ForeignKey(
        UserWallet,
        on_delete=models.CASCADE
    )

    image_url = models.URLField(null=True, blank=True)

    blockchain_campaign_id = models.IntegerField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.campaign_name


class Donation(models.Model):
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE)
    donor_address = models.ForeignKey(UserWallet, on_delete=models.CASCADE)

    amount = models.DecimalField(max_digits=36, decimal_places=18)

    tx_hash = models.CharField(max_length=100)

    timestamp = models.DateTimeField(auto_now_add=True)


class CampaignLog(models.Model):
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE)

    action = models.CharField(max_length=100)

    timestamp = models.DateTimeField(auto_now_add=True)


class Refund(models.Model):
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE)

    donor_address = models.ForeignKey(UserWallet, on_delete=models.CASCADE)

    amount = models.DecimalField(max_digits=36, decimal_places=18)

    tx_hash = models.CharField(max_length=100)

    timestamp = models.DateTimeField(auto_now_add=True)


class WithdrawLog(models.Model):
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE)

    admin_address = models.ForeignKey(UserWallet, on_delete=models.CASCADE)

    amount = models.DecimalField(max_digits=36, decimal_places=18)

    tx_hash = models.CharField(max_length=100)

    timestamp = models.DateTimeField(auto_now_add=True)

class SpendingReport(models.Model):
    campaign = models.ForeignKey(
        Campaign,
        on_delete=models.CASCADE,
        related_name="spending_reports"
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    amount_spent = models.DecimalField(max_digits=18, decimal_places=6)
    document_url = models.URLField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - {self.campaign.campaign_name}"