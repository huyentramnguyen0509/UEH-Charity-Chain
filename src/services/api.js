const BASE_URL = 'http://localhost:8000/api';

export const apiService = {
  async getCampaigns() {
    const res = await fetch(`${BASE_URL}/campaigns/`);
    if (!res.ok) throw new Error('Không thể tải danh sách chiến dịch');
    return res.json();
  },

  async getCampaignDetail(id) {
    const res = await fetch(`${BASE_URL}/campaigns/${id}/`);
    if (!res.ok) throw new Error('Không thể tải chi tiết chiến dịch');
    return res.json();
  },

  async createCampaign(campaignData) {
    const res = await fetch(`${BASE_URL}/campaigns/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(campaignData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Không thể tạo chiến dịch trên cơ sở dữ liệu');
    }
    return res.json();
  },

  async updateCampaign(id, updateData) {
    const res = await fetch(`${BASE_URL}/campaigns/${id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });
    if (!res.ok) throw new Error('Không thể cập nhật chiến dịch');
    return res.json();
  },

  async getDonations() {
    const res = await fetch(`${BASE_URL}/donations/`);
    if (!res.ok) throw new Error('Không thể tải lịch sử quyên góp');
    return res.json();
  },

  async recordDonation(donationData) {
    const res = await fetch(`${BASE_URL}/donations/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(donationData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Không thể ghi nhận quyên góp trên hệ thống');
    }
    return res.json();
  },

  async checkOrCreateWallet(walletAddress, role = 'DONOR') {
    const res = await fetch(`${BASE_URL}/wallets/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ wallet_address: walletAddress, role }),
    });
    if (!res.ok) throw new Error('Không thể đăng ký ví trên hệ thống');
    return res.json();
  },

  async getWeb3Status() {
    const res = await fetch(`${BASE_URL}/web3/status/`);
    if (!res.ok) throw new Error('Không thể kiểm tra trạng thái Web3');
    return res.json();
  },

  async getContractCampaignDetail(campaignId) {
    const res = await fetch(`${BASE_URL}/contract/campaigns/${campaignId}/`);
    if (!res.ok) throw new Error('Không thể đọc dữ liệu chiến dịch từ Smart Contract');
    return res.json();
  },

  async recordRefund(refundData) {
    const res = await fetch(`${BASE_URL}/refunds/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(refundData),
    });
    if (!res.ok) throw new Error('Không thể ghi nhận lịch sử hoàn tiền');
    return res.json();
  },

  async recordWithdraw(withdrawData) {
    const res = await fetch(`${BASE_URL}/withdraws/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(withdrawData),
    });
    if (!res.ok) throw new Error('Không thể ghi nhận lịch sử rút tiền');
    return res.json();
  },

  async getSpendingReports() {
    const res = await fetch(`${BASE_URL}/spending-reports/`);
    if (!res.ok) throw new Error("Không thể tải báo cáo chi tiêu");
    return await res.json();
  },

  async createSpendingReport(data) {
    const res = await fetch(`${BASE_URL}/spending-reports/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Không thể tạo báo cáo chi tiêu");
    return await res.json();
  },
};