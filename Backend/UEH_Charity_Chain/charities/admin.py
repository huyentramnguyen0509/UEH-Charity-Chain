from django.contrib import admin

from .models import(
    UserWallet,
    Campaign,
    Donation,
    CampaignLog,
    Refund,
    WithdrawLog,
)

admin.site.register(UserWallet)
admin.site.register(Campaign)
admin.site.register(Donation)
admin.site.register(CampaignLog)
admin.site.register(Refund)
admin.site.register(WithdrawLog)
