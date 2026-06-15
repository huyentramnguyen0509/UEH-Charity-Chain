import { ethers } from 'ethers';
import CharityDonationABI from '../contracts/CharityDonation.json';

export const CONTRACT_ADDRESS = '0xC6977d593d074b2988fA8F9793256c30F9E5407F';

export const getWeb3Provider = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  return null;
};

export const web3Service = {

  getWeb3Provider,
  
  async connectWallet() {
    const provider = getWeb3Provider();
    if (!provider) {
      throw new Error('Vui lòng cài đặt MetaMask để tương tác với dApp!');
    }
    
    const accounts = await provider.send('eth_requestAccounts', []);
    if (accounts.length === 0) {
      throw new Error('Không tìm thấy tài khoản ví nào được kết nối.');
    }
    
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    
    return {
      address,
      signer
    };
  },

  async getContract(withSigner = false) {
    const provider = getWeb3Provider();
    if (!provider) throw new Error('Không tìm thấy nhà cung cấp Web3. Hãy cài MetaMask!');
    
    if (withSigner) {
      const signer = await provider.getSigner();
      return new ethers.Contract(CONTRACT_ADDRESS, CharityDonationABI, signer);
    }
    
    return new ethers.Contract(CONTRACT_ADDRESS, CharityDonationABI, provider);
  },

  async createCampaign(name, description, goalAmountEth, deadlineDate) {
    const contract = await this.getContract(true);
    
    const goalAmountWei = ethers.parseEther(goalAmountEth.toString());
    const deadlineTimestamp = Math.floor(new Date(deadlineDate).getTime() / 1000);
    
    const tx = await contract.createCampaign(
      name,
      description,
      goalAmountWei,
      deadlineTimestamp
    );
    
    const receipt = await tx.wait();

    // Lấy campaignId chính xác từ event CampaignCreated
    let campaignId = null;
    for (const log of receipt.logs) {
      try {
        const parsed = contract.interface.parseLog(log);
        if (parsed && parsed.name === 'CampaignCreated') {
          campaignId = Number(parsed.args.campaignId);
          break;
        }
      } catch (_) {}
    }

    return {
      txHash: receipt.hash,
      receipt,
      campaignId  // ← ID chính xác từ blockchain
    };
  },

  async donate(campaignId, amountEth) {
    const contract = await this.getContract(true);
    const amountWei = ethers.parseEther(amountEth.toString());
    
    const tx = await contract.donate(campaignId, {
      value: amountWei
    });
    
    const receipt = await tx.wait();
    return {
      txHash: receipt.hash,
      receipt
    };
  },

  async approveCampaign(campaignId) {
    if (campaignId === null || campaignId === undefined) {
      throw new Error('Thiếu blockchain_campaign_id của chiến dịch.');
    }

    const contract = await this.getContract(true);
    const tx = await contract.approveCampaign(Number(campaignId));
    const receipt = await tx.wait();
    return {
      txHash: receipt.hash,
      receipt
    };
  },

  async refund(campaignId) {
    const contract = await this.getContract(true);
    const tx = await contract.refund(campaignId);
    const receipt = await tx.wait();
    return {
      txHash: receipt.hash,
      receipt
    };
  },

  async withdraw(campaignId) {
    const contract = await this.getContract(true);
    const tx = await contract.withdraw(campaignId);
    const receipt = await tx.wait();
    return {
      txHash: receipt.hash,
      receipt
    };
  },

  async isCampaignAdmin(address) {
    try {
      const contract = await this.getContract();
      const isAdmin = await contract.campaignAdmins(address);
      const superAdmin = await contract.superAdmin();
      return isAdmin || (address.toLowerCase() === superAdmin.toLowerCase());
    } catch (error) {
      console.error('Lỗi khi kiểm tra quyền admin:', error);
      return false;
    }
  },

  async getSuperAdmin() {
    const contract = await this.getContract();
    return await contract.superAdmin();
  },

  async getCampaignOnChain(campaignId) {
    const contract = await this.getContract();
    const c = await contract.getCampaign(campaignId);
    
    return {
      id: Number(c.id),
      creator: c.creator,
      name: c.name,
      description: c.description,
      goalAmount: ethers.formatEther(c.goalAmount),
      raisedAmount: ethers.formatEther(c.raisedAmount),
      deadline: Number(c.deadline),
      status: Number(c.status)
    };
  },

  async getCampaignCount() {
    const contract = await this.getContract();
    const count = await contract.campaignCount();
    return Number(count);
  },

  async rejectCampaign(campaignId) {
    const contract = await this.getContract(true);
    const tx = await contract.rejectCampaign(campaignId);
    const receipt = await tx.wait();

    return {
      txHash: receipt.hash,
      receipt,
    };
  }
};