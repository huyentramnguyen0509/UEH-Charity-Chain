"""
UEH Charity Chain – Smart Contract Test Suite
==============================================
6 test cases kiem thu cac chuc nang cot loi cua smart contract CharityDonation
thong qua lop API/service cua Django backend.

Nguyen tac ap dung (Karpathy Guidelines):
  - Think Before Coding : moi test co muc tieu ro rang truoc khi viet assertion
  - Simplicity First    : khong mock thua, chi stub dung nhung gi can thiet
  - Surgical Changes    : khong chinh serializers/models ngoai pham vi test
  - Goal-Driven         : moi test → verify criterion cu the, pass/fail ro rang

Chay: python manage.py test charities.tests
"""

from decimal import Decimal
from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from .models import Campaign, UserWallet


# ---------------------------------------------------------------------------
# Ham tro giup – tao du lieu fixture toi gian
# ---------------------------------------------------------------------------

def _make_wallet(address="0xABCDEF1234567890ABCDEF1234567890ABCDEF12", role="CLB_ADMIN"):
    """Tao UserWallet khong can tuong tac blockchain."""
    return UserWallet.objects.get_or_create(
        wallet_address=address,
        defaults={"role": role}
    )[0]


def _make_active_campaign(creator, goal=10, days_ahead=30):
    """Tao campaign trang thai ACTIVE voi deadline trong tuong lai."""
    return Campaign.objects.create(
        campaign_name="Test Campaign",
        goal_amount=Decimal(goal),
        raised_amount=Decimal(0),
        deadline=timezone.now() + timezone.timedelta(days=days_ahead),
        status="ACTIVE",
        creator_address=creator,
    )


# ===========================================================================
# TEST CASE 1 – Tao campaign hop le → trang thai ban dau phai la PENDING
# ===========================================================================

class TC01_CreateCampaignPending(TestCase):
    """
    Muc tieu  : POST /api/campaigns/ tao campaign moi → status = PENDING
    Chuc nang : createCampaign (ABI) anh xa sang CampaignListView.post()
    Verify    : HTTP 201  +  status == "PENDING"  +  raised_amount == 0
    """

    def setUp(self):
        self.client = APIClient()
        self.creator = _make_wallet()

    def test_new_campaign_defaults_to_pending_with_zero_raised(self):
        payload = {
            "campaign_name": "Ho tro hoc sinh vung cao",
            "description": "Mua sach vo cho tre em",
            "goal_amount": "5.000000000000000000",
            "deadline": (timezone.now() + timezone.timedelta(days=60)).isoformat(),
            "creator_address": self.creator.wallet_address,
        }

        response = self.client.post("/api/campaigns/", payload, format="json")

        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(
            response.data["status"], "PENDING",
            "Campaign moi phai o trang thai PENDING – cho admin duyet"
        )
        self.assertEqual(
            Decimal(response.data["raised_amount"]), Decimal("0"),
            "So tien quyen gop ban dau phai bang 0"
        )


# ===========================================================================
# TEST CASE 2 – Admin duyet campaign → trang thai chuyen sang ACTIVE
# ===========================================================================

class TC02_ApproveCampaign(TestCase):
    """
    Muc tieu  : PATCH /api/campaigns/<id>/ voi status=ACTIVE → approveCampaign
    Chuc nang : approveCampaign (ABI) phan anh qua CampaignDetailView.patch()
    Verify    : HTTP 200  +  campaign.status == "ACTIVE" (doc lai tu DB)
    """

    def setUp(self):
        self.client = APIClient()
        self.creator = _make_wallet()
        self.campaign = Campaign.objects.create(
            campaign_name="Campaign Pending",
            goal_amount=Decimal("2"),
            raised_amount=Decimal("0"),
            deadline=timezone.now() + timezone.timedelta(days=30),
            status="PENDING",
            creator_address=self.creator,
        )

    def test_patch_status_to_active_approves_campaign(self):
        url = f"/api/campaigns/{self.campaign.pk}/"
        response = self.client.patch(url, {"status": "ACTIVE"}, format="json")

        self.assertEqual(response.status_code, 200, response.data)
        self.campaign.refresh_from_db()
        self.assertEqual(
            self.campaign.status, "ACTIVE",
            "Sau khi patch, campaign phai chuyen sang ACTIVE"
        )


# ===========================================================================
# TEST CASE 3 – Quyen gop hop le → raised_amount tang dung gia tri
# ===========================================================================

class TC03_DonateUpdatesRaisedAmount(TestCase):
    """
    Muc tieu  : POST /api/donations/ ghi nhan khoan quyen gop → raisedAmount tang
    Chuc nang : donate (ABI payable) → DonationListView.post() + cap nhat raised_amount
    Verify    : HTTP 201  +  campaign.raised_amount == so tien vua quyen
    """

    def setUp(self):
        self.client = APIClient()
        self.creator = _make_wallet()
        self.donor = _make_wallet(
            address="0x1111111111111111111111111111111111111111",
            role="DONOR"
        )
        self.campaign = _make_active_campaign(self.creator, goal=10)

    def test_donation_increments_raised_amount_correctly(self):
        donation_amount = "1.500000000000000000"
        payload = {
            "campaign": self.campaign.pk,
            "donor_address": self.donor.wallet_address,
            "amount": donation_amount,
            "tx_hash": "0xabc123def456aaa000111222333444555666777888999000aaabbbccc111222dd",
        }

        response = self.client.post("/api/donations/", payload, format="json")

        self.assertEqual(response.status_code, 201, response.data)
        self.campaign.refresh_from_db()
        self.assertEqual(
            self.campaign.raised_amount,
            Decimal(donation_amount),
            "raised_amount phai bang dung gia tri vua donate"
        )


# ===========================================================================
# TEST CASE 4 – Tu choi quyen gop thieu truong bat buoc → HTTP 400
# ===========================================================================

class TC04_DonateRejectsMissingFields(TestCase):
    """
    Muc tieu  : POST /api/donations/ thieu donor_address → backend tu choi
    Chuc nang : Validation tang API – chan truoc khi goi smart contract
    Verify    : HTTP 400  +  response.data chua key "error"
    """

    def test_donation_without_donor_address_returns_400(self):
        client = APIClient()
        payload = {
            "campaign": 999,
            # "donor_address": bi bo
        }

        response = client.post("/api/donations/", payload, format="json")

        self.assertEqual(
            response.status_code, 400,
            "Thieu donor_address phai tra ve 400 Bad Request"
        )
        self.assertIn(
            "error", response.data,
            "Response phai chua key 'error' mo ta ly do bi tu choi"
        )


# ===========================================================================
# TEST CASE 5 – getCampaign tu smart contract tra ve dung cau truc du lieu
# ===========================================================================

class TC05_GetCampaignFromContract(TestCase):
    """
    Muc tieu  : GET /api/contract/campaigns/<id>/ → goi getCampaign on-chain
    Chuc nang : getCampaign (ABI view) → ContractCampaignDetailView + get_campaign_from_contract
    Verify    : HTTP 200  +  response chua du 8 truong theo ABI struct Campaign
    """

    EXPECTED_KEYS = {
        "id", "creator", "name", "description",
        "goalAmount", "raisedAmount", "deadline", "status"
    }

    @patch("charities.services.web3_service.contract")
    def test_get_campaign_returns_all_required_fields(self, mock_contract):
        # Mock tuple theo thu tu ABI: (id, creator, name, desc, goal, raised, deadline, status)
        mock_contract.functions.getCampaign.return_value.call.return_value = (
            1,
            "0xABCDEF1234567890ABCDEF1234567890ABCDEF12",
            "Campaign Test",
            "Mo ta",
            1_000_000_000_000_000_000,   # 1 ETH in wei
            500_000_000_000_000_000,     # 0.5 ETH in wei
            9_999_999_999,
            1,                           # status = ACTIVE (enum index 1)
        )

        client = APIClient()
        response = client.get("/api/contract/campaigns/1/")

        self.assertEqual(response.status_code, 200, response.data)
        missing = self.EXPECTED_KEYS - set(response.data.keys())
        self.assertFalse(
            missing,
            f"Response thieu cac truong: {missing}"
        )


# ===========================================================================
# TEST CASE 6 – Pause campaign → trang thai PAUSED, raised_amount khong doi
# ===========================================================================

class TC06_PausedCampaignRejectsDonation(TestCase):
    """
    Muc tieu  : Campaign o trang thai PAUSED khong duoc nhan quyen gop moi
    Chuc nang : pauseCampaign (ABI) anh xa sang status=PAUSED;
                donate() chi hop le khi campaign ACTIVE
    Verify    : (A) PATCH status=PAUSED → HTTP 200
                (B) POST /donations/ vao campaign PAUSED → raised_amount KHONG thay doi
    Ghi chu   : Neu backend chua chay guard → test B se FAIL
                → intentional regression test, can fix DonationListView.post()
    """

    def setUp(self):
        self.client = APIClient()
        self.creator = _make_wallet()
        self.donor = _make_wallet(
            address="0x2222222222222222222222222222222222222222",
            role="DONOR"
        )
        self.campaign = _make_active_campaign(self.creator, goal=5)

    def test_patch_status_to_paused(self):
        """Phan A: PATCH status=PAUSED → HTTP 200 + DB co status=PAUSED."""
        url = f"/api/campaigns/{self.campaign.pk}/"
        response = self.client.patch(url, {"status": "PAUSED"}, format="json")

        self.assertEqual(response.status_code, 200, response.data)
        self.campaign.refresh_from_db()
        self.assertEqual(
            self.campaign.status, "PAUSED",
            "Sau PATCH, campaign phai o trang thai PAUSED"
        )

    def test_raised_amount_unchanged_after_donation_to_paused_campaign(self):
        """
        Phan B: donate vao campaign PAUSED → raised_amount khong thay doi.
        FAIL o day co nghia: backend chua block donate khi status=PAUSED.
        """
        self.campaign.status = "PAUSED"
        self.campaign.save()
        initial_raised = self.campaign.raised_amount

        payload = {
            "campaign": self.campaign.pk,
            "donor_address": self.donor.wallet_address,
            "amount": "2.000000000000000000",
            "tx_hash": "0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef",
        }
        self.client.post("/api/donations/", payload, format="json")

        self.campaign.refresh_from_db()
        self.assertEqual(
            self.campaign.raised_amount,
            initial_raised,
            "Campaign PAUSED khong duoc cap nhat raised_amount.\n"
            "FAIL = thieu guard → can them validation vao DonationListView.post()"
        )
