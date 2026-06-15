import React, {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
} from "react";
import { web3Service } from "./services/web3";
import { apiService } from "./services/api";
import { uploadImageToIPFS } from "./services/ipfs";

// ─── i18n CONTEXT ─────────────────────────────────────────────────────────────
const TRANSLATIONS = {
  vi: {
    navbar: {
      home: "Trang chủ",
      history: "Lịch sử",
      admin: "Quản lý chiến dịch",
      superadmin: "Super Admin",
      connect: "Kết nối ví",
      student: "Sinh viên",
      adminClb: "Admin CLB",
    },
    connect: {
      title: "Gây quỹ Minh bạch",
      subtitle: "Cùng Sinh viên UEH",
      desc: "Kết nối ví MetaMask của bạn để bắt đầu quyên góp hoặc quản lý chiến dịch gây quỹ trên nền tảng blockchain.",
      btnStudent: "Kết nối với tư cách Sinh viên",
      btnAdmin: "Kết nối với tư cách Admin CLB",
      btnSuperAdmin: "Kết nối với tư cách Super Admin",
      network: "Mạng: Sepolia Testnet",
      wrongNetwork: "Sai mạng blockchain",
      wrongNetDesc: "Vui lòng chuyển sang mạng Sepolia để sử dụng ứng dụng.",
    },
    home: {
      stats: {
        active: "Chiến dịch đang hoạt động",
        raised: "Tổng đã gây quỹ",
        students: "Sinh viên tham gia",
      },
      filters: {
        all: "Tất cả",
        active: "Đang hoạt động",
        pending: "Chờ duyệt",
        success: "Thành công",
        failed: "Đã kết thúc",
      },
      searchPlaceholder: "Tìm chiến dịch, CLB...",
      daysLeft: "ngày",
      ended: "Đã kết thúc",
      donateBtn: "Quyên góp →",
      noResult: "Không có chiến dịch nào phù hợp",
    },
    detail: {
      back: "← Quay lại danh sách",
      donors: "Danh sách quyên góp",
      raised: "gây quỹ được /",
      deadline: "Deadline",
      complete: "% hoàn thành",
      donateBtn: " Quyên góp ngay",
      connectToDonate: "Kết nối ví để quyên góp",
      notAccepting: "Chiến dịch không nhận quyên góp",
      form: {
        amount: "Số lượng (ETH)",
        name: "Họ và tên (Tùy chọn)",
        email: "Email (Tùy chọn)",
        nameHolder: "VD: Nguyễn Văn A",
        emailHolder: "VD: email@example.com",
      },
    },
    history: {
      title: "Lịch sử quyên góp",
      total: "Tổng đã quyên góp",
      campaigns: "Số chiến dịch",
      refundPending: "Chờ hoàn tiền",
      list: "Lịch sử giao dịch",
      refundBtn: "Hoàn tiền",
    },
  },
  en: {
    navbar: {
      home: "Home",
      history: "History",
      admin: "Manage Campaigns",
      superadmin: "Super Admin",
      connect: "Connect Wallet",
      student: "Student",
      adminClb: "Club Admin",
    },
    connect: {
      title: "Transparent Fundraising",
      subtitle: "With UEH Students",
      desc: "Connect your MetaMask wallet to start donating or managing campaigns on the blockchain platform.",
      btnStudent: "Connect as Student",
      btnAdmin: "Connect as Club Admin",
      btnSuperAdmin: "Connect as Super Admin",
      network: "Network: Sepolia Testnet",
      wrongNetwork: "Wrong Network",
      wrongNetDesc: "Please switch to Sepolia network to use the dApp.",
    },
    home: {
      stats: {
        active: "Active Campaigns",
        raised: "Total Raised",
        students: "Students Joined",
      },
      filters: {
        all: "All",
        active: "Active",
        pending: "Pending",
        success: "Successful",
        failed: "Ended",
      },
      searchPlaceholder: "Search campaigns, clubs...",
      daysLeft: "days",
      ended: "Ended",
      donateBtn: "Donate →",
      noResult: "No matching campaigns",
    },
    detail: {
      back: "← Back to list",
      donors: "Donation List",
      raised: "raised /",
      deadline: "Deadline",
      complete: "% complete",
      donateBtn: " Donate Now",
      connectToDonate: "Connect wallet to donate",
      notAccepting: "Campaign not accepting donations",
      form: {
        amount: "Amount (ETH)",
        name: "Full Name (Optional)",
        email: "Email (Optional)",
        nameHolder: "Ex: John Doe",
        emailHolder: "Ex: email@example.com",
      },
    },
    history: {
      title: "Donation History",
      total: "Total Donated",
      campaigns: "Campaigns",
      refundPending: "Pending Refund",
      list: "Transaction History",
      refundBtn: "Refund",
    },
  },
};

const LanguageContext = createContext();
const useTranslation = () => useContext(LanguageContext);

// ─── STATUS CONFIG ─────────────────────────────────────────────────────────────
const STATUS = {
  ACTIVE: {
    label: "Đang hoạt động",
    bg: "bg-teal-100",
    text: "text-teal-800",
    dot: "bg-teal-500",
  },
  PENDING: {
    label: "Chờ duyệt",
    bg: "bg-amber-100",
    text: "text-amber-800",
    dot: "bg-amber-500",
  },
  REJECTED: {
    label: "Từ chối",
    bg: "bg-red-100",
    text: "text-red-800",
    dot: "bg-red-500",
  },
  PAUSED: {
    label: "Tạm dừng",
    bg: "bg-slate-100",
    text: "text-slate-700",
    dot: "bg-slate-400",
  },
  FAILED: {
    label: "Thất bại",
    bg: "bg-red-100",
    text: "text-red-700",
    dot: "bg-red-400",
  },
  SUCCESSFUL: {
    label: "Thành công",
    bg: "bg-green-100",
    text: "text-green-800",
    dot: "bg-green-500",
  },
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.PENDING;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

function ProgressBar({ raised, goal }) {
  const pct = Math.min((raised / goal) * 100, 100).toFixed(0);
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span className="font-semibold text-teal-700">{raised} ETH</span>
        <span>{pct}%</span>
        <span>{goal} ETH</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-teal-600 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function TxOverlay({ show, message = "Đang chờ xác nhận..." }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-sm w-full mx-4 text-center shadow-lg">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h3 className="font-bold text-slate-800 text-lg mb-2">{message}</h3>
        <p className="text-sm text-slate-500 mb-3">
          Vui lòng xác nhận giao dịch trong MetaMask của bạn.
        </p>
        <p className="text-xs font-mono text-slate-400">
          Contract: {web3Service.CONTRACT_ADDRESS}
        </p>
        <p className="text-xs text-slate-400 mt-2">
          Không đóng trang này cho đến khi giao dịch hoàn tất.
        </p>
      </div>
    </div>
  );
}

function Toast({ toasts }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium shadow-lg text-white transition-all ${t.type === "success" ? "bg-teal-600" : "bg-red-500"}`}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar({ page, setPage, wallet, role, onLogout }) {
  const { t, lang, setLang } = useTranslation();
  const navItems = [
    { id: "home", label: t("navbar.home") },
    ...(wallet ? [{ id: "history", label: t("navbar.history") }] : []),
    ...(role === "admin" || role === "superadmin"
      ? [{ id: "admin", label: t("navbar.admin") }]
      : []),
    ...(role === "superadmin"
      ? [{ id: "superadmin", label: t("navbar.superadmin") }]
      : []),
  ];
  const roleLabel =
    role === "superadmin"
      ? t("navbar.superadmin")
      : role === "admin"
        ? t("navbar.adminClb")
        : t("navbar.student");
  const rolePill =
    role === "superadmin"
      ? "bg-red-100 text-red-700"
      : role === "admin"
        ? "bg-blue-100 text-blue-800"
        : "bg-teal-100 text-teal-800";

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top Tier: White Background */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <button
            onClick={() => setPage("home")}
            className="flex items-center gap-2 border-0 bg-transparent cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="UEH University"
              className="h-10 object-contain"
            />
          </button>

          <div className="flex items-center gap-4">
            {/* Language Dropdown */}
            <div className="relative group z-50">
              <button className="text-slate-600 hover:text-teal-700 text-sm font-semibold flex items-center gap-1.5 py-2 border-0 bg-transparent cursor-pointer">
                <span className="text-lg"></span>
                {lang === "vi" ? "Vietnamese" : "English"}{" "}
                <span className="text-xs">▾</span>
              </button>
              <div className="absolute right-0 top-full mt-0 w-44 bg-white rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all border border-slate-100 overflow-hidden">
                <button
                  onClick={() => setLang("vi")}
                  className={`block w-full text-left px-4 py-2.5 text-sm border-0 cursor-pointer ${lang === "vi" ? "text-teal-700 font-bold bg-teal-50" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  Vietnamese (Tiếng Việt)
                </button>
                <button
                  onClick={() => setLang("en")}
                  className={`block w-full text-left px-4 py-2.5 text-sm border-0 cursor-pointer ${lang === "en" ? "text-teal-700 font-bold bg-teal-50" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Wallet / Connect */}
            {wallet ? (
              <div className="flex items-center gap-2">
                <span
                  className={`hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${rolePill}`}
                >
                  {roleLabel}
                </span>

                <span className="font-mono text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200">
                  {wallet.substring(0, 6)}...{wallet.substring(wallet.length - 4)}
                </span>

                <button
                  onClick={onLogout}
                  className="bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all border-0 cursor-pointer"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <button
                onClick={() => setPage("connect")}
                className="bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all border-0 cursor-pointer"
              >
                {t("navbar.connect")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Tier: Dark Teal Background */}
      <div className="bg-[#005f69]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center h-12">
          <div className="flex items-center gap-1 overflow-x-auto w-full scrollbar-hide">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all border-0 cursor-pointer whitespace-nowrap ${
                  page === item.id
                    ? "bg-white/20 text-white"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

// ─── PAGE: CONNECT WALLET ─────────────────────────────────────────────────────
function ConnectPage({ setWallet, setRole, setPage, addToast, setManualLogout }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [wrongNetwork, setWrongNetwork] = useState(false);

  useEffect(() => {
    async function checkNetwork() {
      if (window.ethereum) {
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        if (chainId !== '0xaa36a7' && chainId !== '11155111') {
          setWrongNetwork(true);
        }
      }
    }
    checkNetwork();
  }, []);

  const connect = async (preferredRole) => {
    setLoading(true);
    try {
      const { address } = await web3Service.connectWallet();
      setWallet(address);
      setManualLogout(false);

      // Check roles
      const isUserAdmin = await web3Service.isCampaignAdmin(address);
      const superAdmin = await web3Service.getSuperAdmin();

      let detectedRole = "student";

      if (address.toLowerCase() === superAdmin.toLowerCase()) {
        detectedRole = "superadmin";
      } else if (isUserAdmin) {
        detectedRole = "admin";
      }

      const roleName = {
        superadmin: "Super Admin",
        admin: "Admin CLB",
        student: "Sinh viên",
      };

      console.log("preferredRole =", preferredRole);
      console.log("detectedRole =", detectedRole);

      if (preferredRole === "superadmin" && detectedRole !== "superadmin") {
        addToast("error", "Ví này không có quyền Super Admin.");
        return;
      }

      if (preferredRole === "admin" && detectedRole !== "admin") {
        addToast("error", "Ví này chưa được cấp quyền Admin CLB.");
        return;
      }

      if (preferredRole === "student" && detectedRole !== "student") {
        addToast(
          "error",
          `Ví này thuộc quyền ${roleName[detectedRole]}, không thể đăng nhập với tư cách Sinh viên.`
        );
        return;
      }

      setRole(detectedRole);
      addToast("success", "Kết nối ví thành công!");
      setPage("home");

      // Register/sync wallet in Django DB
      await apiService.checkOrCreateWallet(address, detectedRole.toUpperCase());
    } catch (err) {
      console.error(err);
      addToast("error", err.message || "Lỗi kết nối ví");
    } finally {
      setLoading(false);
    }
  };

  const switchNetwork = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }],
        });
        setWrongNetwork(false);
      } catch (err) {
        console.error('Lỗi chuyển mạng:', err);
      }
    }
  };

  return (
    <div className="min-h-[70vh] bg-slate-50 flex flex-col items-center justify-center px-4 py-16">
      <TxOverlay show={loading} message="Đang kết nối ví..." />
      {wrongNetwork && (
        <div className="w-full max-w-md mb-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3">
          <span className="text-amber-500 text-lg mt-0.5">⚠</span>
          <div>
            <p className="text-sm font-semibold text-amber-800">
              {t("connect.wrongNetwork")}
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              {t("connect.wrongNetDesc")}
            </p>
            <button
              onClick={switchNetwork}
              className="mt-2 bg-amber-600 hover:bg-amber-700 text-white text-xs px-3 py-1.5 rounded-lg border-0 cursor-pointer font-bold"
            >
              Chuyển mạng Sepolia
            </button>
          </div>
          <button
            onClick={() => setWrongNetwork(false)}
            className="ml-auto text-amber-400 hover:text-amber-600 text-lg border-0 bg-transparent cursor-pointer"
          >
            ×
          </button>
        </div>
      )}
      <div className="bg-white border border-slate-200 rounded-2xl p-10 max-w-md w-full text-center shadow-sm">
        <div className="flex justify-center mb-6">
          <img
            src="/logo.png"
            alt="UEH University"
            className="h-12 object-contain"
          />
        </div>
        <h1 className="text-2xl font-black text-teal-700 mb-1">
          {t("connect.title")}
        </h1>
        <p className="text-orange-500 font-bold text-lg mb-4">
          {t("connect.subtitle")}
        </p>
        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
          {t("connect.desc")}
        </p>

        <div className="flex flex-col gap-3 mb-6">
          <button
            onClick={() => connect("student")}
            className="w-full bg-orange-500 hover:bg-orange-400 active:scale-95 text-white font-bold py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 border-0 cursor-pointer"
          >
            <span className="text-lg"></span> {t("connect.btnStudent")}
          </button>
          <button
            onClick={() => connect("admin")}
            className="w-full bg-teal-700 hover:bg-teal-600 active:scale-95 text-white font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 border-0 cursor-pointer"
          >
            <span className="text-lg"></span> {t("connect.btnAdmin")}
          </button>
          <button
            onClick={() => connect("superadmin")}
            className="w-full bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 border-0 cursor-pointer"
          >
            <span className="text-lg"></span> {t("connect.btnSuperAdmin")}
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Chưa có MetaMask?{" "}
          <a href="https://metamask.io" target="_blank" rel="noopener noreferrer" className="text-teal-600 underline">
            Tải tại metamask.io
          </a>
        </p>
        <p className="text-xs text-slate-300 mt-2">{t("connect.network")}</p>
      </div>
    </div>
  );
}

// ─── PAGE: HOME / CAMPAIGN LIST ───────────────────────────────────────────────
function HomePage({ setPage, setSelectedCampaign, campaigns, role }) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const filters = [
    { id: "ALL", label: t("home.filters.all") },
    { id: "ACTIVE", label: t("home.filters.active") },
    ...(role !== "student"
      ? [{ id: "PENDING", label: t("home.filters.pending") }]
      : []),
    { id: "SUCCESSFUL", label: t("home.filters.success") },
    { id: "FAILED", label: t("home.filters.failed") },
  ];

  const filtered = campaigns.filter((c) => {
    const visibleByRole =
      role === "student"
        ? c.status === "ACTIVE"
        : true;

    const matchFilter = filter === "ALL" || c.status === filter;

    const matchSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.clb.toLowerCase().includes(search.toLowerCase());

    return visibleByRole && matchFilter && matchSearch;
  });

  const daysLeft = (deadline) => {
    const d = Math.ceil((new Date(deadline) - new Date()) / 86400000);
    return d > 0 ? `${d} ${t("home.daysLeft")}` : t("home.ended");
  };

  const topDonors = [
    { name: "Nguyễn Văn A", amount: 0.5, role: "Alumni" },
    { name: "Lê Thị B", amount: 0.2, role: "Student" },
    { name: "Trần Văn C", amount: 0.1, role: "Staff" },
  ];

  const totalRaised = campaigns.reduce((a, c) => a + c.raised, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero Banner */}
      <div className="mb-6 rounded-2xl overflow-hidden shadow-sm bg-white border border-slate-200">
        <img
          src="/banner.png"
          alt="GIVING TO UEH FOR A MORE SUSTAINABLE FUTURE"
          className="w-full h-auto object-cover"
          style={{ minHeight: "200px", backgroundColor: "#f0fdfa" }}
        />
      </div>

      {/* Stats Summary */}
      <div className="flex flex-wrap gap-8 justify-center items-center bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
        {[
          {
            v: `${campaigns.filter((c) => c.status === "ACTIVE").length}`,
            l: t("home.stats.active"),
          },
          {
            v: `${totalRaised.toFixed(3)} ETH`,
            l: t("home.stats.raised"),
          },
          { v: "154", l: t("home.stats.students") },
        ].map((s) => (
          <div key={s.l} className="text-center px-4">
            <div className="text-3xl font-black text-teal-700">{s.v}</div>
            <div className="text-slate-500 text-sm mt-1 font-semibold uppercase tracking-wider">
              {s.l}
            </div>
          </div>
        ))}
      </div>

      {/* Top Donors */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
          <span className="text-orange-500"></span> Nhà quyên góp tiêu biểu
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {topDonors.map((d, i) => (
            <div
              key={i}
              className="bg-gradient-to-r from-orange-50 to-white border border-orange-100 rounded-xl p-4 flex items-center gap-4 shadow-sm"
            >
              <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold text-lg">
                #{i + 1}
              </div>
              <div>
                <p className="font-bold text-slate-800">{d.name}</p>
                <p className="text-xs text-orange-600 font-semibold">
                  {d.amount} ETH{" "}
                  <span className="text-slate-400 font-normal">· {d.role}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex gap-2 flex-wrap">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border-0 cursor-pointer ${filter === f.id ? "bg-teal-700 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-teal-300"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("home.searchPlaceholder")}
          className="sm:ml-auto border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white w-full sm:w-64"
        />
      </div>

      {/* Campaign Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group"
            onClick={() => {
              setSelectedCampaign(c);
              setPage("detail");
            }}
          >
            <div className="relative h-44 overflow-hidden bg-slate-100">
              <img
                src={c.image}
                alt={c.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3">
                <StatusBadge status={c.status} />
              </div>
            </div>
            <div className="p-5">
              <p className="text-xs text-orange-500 font-semibold mb-1 truncate">
                {c.clb}
              </p>
              <h3 className="font-bold text-slate-800 text-base leading-snug mb-2 line-clamp-2">
                {c.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-2">
                {c.description}
              </p>
              <ProgressBar raised={c.raised} goal={c.goal} />
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-slate-400">
                   {daysLeft(c.deadline)}
                </span>
                {c.status === "ACTIVE" && (
                  <button className="bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold px-4 py-1.5 rounded-full transition-all border-0 cursor-pointer active:scale-95">
                    {t("home.donateBtn")}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <div className="text-5xl mb-4"></div>
          <p className="font-semibold">{t("home.noResult")}</p>
        </div>
      )}
    </div>
  );
}

// ─── PAGE: CAMPAIGN DETAIL ────────────────────────────────────────────────────
function DetailPage({ campaign, setPage, wallet, addToast, reloadCampaigns }) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [txLoading, setTxLoading] = useState(false);
  const [donors, setDonors] = useState([]);
  const [campaignState, setCampaignState] = useState(campaign);
  const canDonate = campaignState.status === "ACTIVE" && wallet;

  const loadDonationsAndDetails = async () => {
    try {
      const allDonations = await apiService.getDonations();
      const campaignDonors = allDonations
        .filter(d => Number(d.campaign) === Number(campaign.id))
        .map(d => ({
          addr: d.donor_address,
          amount: Number(d.amount)
        }));
      setDonors(campaignDonors);

      const updatedDetails = await apiService.getCampaignDetail(campaign.id);
      setCampaignState({
        id: updatedDetails.id,
        title: updatedDetails.campaign_name,
        clb: updatedDetails.creator_address,
        blockchainCampaignId: updatedDetails.blockchain_campaign_id,
        description: updatedDetails.description,
        goal: Number(updatedDetails.goal_amount),
        raised: Number(updatedDetails.raised_amount),
        deadline: updatedDetails.deadline.split('T')[0],
        status: updatedDetails.status,
        image: updatedDetails.image_url || campaign.image
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadDonationsAndDetails();
  }, [campaign.id]);

  const donate = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      addToast("error", "Vui lòng nhập số ETH hợp lệ.");
      return;
    }
    setTxLoading(true);
    try {
      const { txHash } = await web3Service.donate(
        campaign.blockchainCampaignId ?? campaign.id,
        amount
      );
      
      // Save in Django DB
      await apiService.recordDonation({
        campaign: Number(campaign.id),
        donor_address: wallet,
        amount: amount,
        tx_hash: txHash
      });

      addToast("success", `Quyên góp ${amount} ETH thành công!`);
      setAmount("");
      setDonorName("");
      setDonorEmail("");
      loadDonationsAndDetails();
      reloadCampaigns();
    } catch (err) {
      console.error(err);
      addToast("error", err.message || "Lỗi khi quyên góp.");
    } finally {
      setTxLoading(false);
    }
  };

  const pct = Math.min((campaignState.raised / campaignState.goal) * 100, 100).toFixed(1);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <TxOverlay show={txLoading} message="Đang gửi giao dịch quyên góp..." />
      <button
        onClick={() => setPage("home")}
        className="flex items-center gap-2 text-teal-700 font-semibold text-sm mb-6 hover:text-teal-900 border-0 bg-transparent cursor-pointer transition-colors"
      >
        {t("detail.back")}
      </button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="h-64 overflow-hidden bg-slate-100">
              <img
                src={campaignState.image}
                alt={campaignState.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs text-orange-500 font-semibold mb-1 truncate">
                    Ví người tạo: {campaignState.clb}
                  </p>
                  <h1 className="text-2xl font-black text-slate-800 leading-snug">
                    {campaignState.title}
                  </h1>
                </div>
                <StatusBadge status={campaignState.status} />
              </div>
              <p className="text-slate-500 text-sm leading-relaxed whitespace-pre-line">
                {campaignState.description || "Chưa có mô tả chi tiết."}
              </p>
            </div>
          </div>

          {/* Donors */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
              <span className="text-teal-600"></span> {t("detail.donors")} ({donors.length})
            </h2>
            {donors.length > 0 ? (
              <div className="space-y-2">
                {donors.map((d, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"
                  >
                    <span className="font-mono text-xs text-slate-500">
                      Ví: {d.addr.substring(0, 12)}...{d.addr.substring(d.addr.length - 10)}
                    </span>
                    <span className="font-bold text-teal-700 text-sm">
                      {d.amount} ETH
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-sm py-4 text-center">Chưa có lượt quyên góp nào.</p>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="text-center mb-6">
              <div className="text-4xl font-black text-teal-700">
                {campaignState.raised} ETH
              </div>
              <div className="text-slate-400 text-sm mt-1">
                {t("detail.raised")} {campaignState.goal} ETH
              </div>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-teal-600 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-400 mb-6">
              <span>{pct}{t("detail.complete")}</span>
              <span>{t("detail.deadline")}: {campaignState.deadline}</span>
            </div>

            {canDonate ? (
              <div className="space-y-3">
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.0"
                    min="0"
                    step="0.01"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 pr-14"
                  />
                  <span className="absolute right-4 top-3 text-sm font-semibold text-slate-400">
                    ETH
                  </span>
                </div>
                <input
                  type="text"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder={t("detail.form.nameHolder")}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
                <input
                  type="email"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  placeholder={t("detail.form.emailHolder")}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
                <button
                  onClick={donate}
                  className="w-full bg-orange-500 hover:bg-orange-400 active:scale-95 text-white font-bold py-3.5 rounded-xl text-sm border-0 cursor-pointer transition-all active:scale-95"
                >
                  {t("detail.donateBtn")}
                </button>
              </div>
            ) : !wallet ? (
              <div className="text-center text-sm text-slate-400 py-4 border border-dashed border-slate-200 rounded-xl">
                {t("detail.connectToDonate")}
              </div>
            ) : (
              <div className="text-center text-sm py-4 border border-dashed border-slate-200 rounded-xl">
                <StatusBadge status={campaignState.status} />
                <p className="text-slate-400 text-xs mt-2">
                  {t("detail.notAccepting")}
                </p>
              </div>
            )}
          </div>

          <div className="bg-teal-50 border border-teal-100 rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-teal-700 font-semibold mb-2">
               Thông tin on-chain
            </p>
            <div className="space-y-1.5 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Contract</span>
                <span className="font-mono text-[10px]">{web3Service.CONTRACT_ADDRESS}</span>
              </div>
              <div className="flex justify-between">
                <span>Mạng lưới</span>
                <span className="font-semibold text-teal-600">Sepolia</span>
              </div>
              <div className="flex justify-between">
                <span>Mã số chiến dịch</span>
                <span className="font-mono">#{campaignState.id}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: DONATION HISTORY ───────────────────────────────────────────────────
function HistoryPage({ walletAddress, addToast }) {
  const { t } = useTranslation();
  const [txLoading, setTxLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, campaigns: 0, failed: 0 });
  const getDonorBadge = (total) => {
    const value = Number(total);

    if (value >= 1) {
      return {
        label: "Nhà tài trợ tiêu biểu",
        desc: "Đóng góp nổi bật cho nhiều chiến dịch thiện nguyện.",
        color: "text-orange-600",
        bg: "bg-orange-50 border-orange-200",
      };
    }

    if (value >= 0.1) {
      return {
        label: "Người quyên góp tích cực",
        desc: "Thường xuyên đồng hành cùng các hoạt động cộng đồng.",
        color: "text-teal-700",
        bg: "bg-teal-50 border-teal-200",
      };
    }

    return {
      label: "Thành viên đóng góp",
      desc: "Đã tham gia ủng hộ các chiến dịch thiện nguyện.",
      color: "text-slate-700",
      bg: "bg-slate-50 border-slate-200",
    };
  };

  const loadHistory = async () => {
    try {
      const data = await apiService.getDonations();
      // Filter by donor address
      const myDonations = data.filter(
        (h) => h.donor_address.toLowerCase() === walletAddress.toLowerCase()
      );
      
      const campaignsList = await apiService.getCampaigns();
      const campaignMap = {};
      campaignsList.forEach(c => {
        campaignMap[c.id] = c;
      });

      const formatted = myDonations.map((d) => {
        const camp = campaignMap[d.campaign] || {};
        return {
          id: d.id,
          campaignId: d.campaign,
          campaign: camp.campaign_name || `Chiến dịch #${d.campaign}`,
          amount: Number(d.amount),
          date: new Date(d.timestamp).toLocaleDateString('vi-VN'),
          status: camp.status || 'ACTIVE',
          txHash: d.tx_hash
        };
      });

      setHistory(formatted);

      const total = formatted.reduce((a, h) => a + h.amount, 0);
      const uniqueCampaigns = new Set(formatted.map(h => h.campaignId)).size;
      const failedCount = formatted.filter(h => h.status === 'FAILED').length;

      setStats({
        total: total.toFixed(3),
        campaigns: uniqueCampaigns,
        failed: failedCount
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (walletAddress) loadHistory();
  }, [walletAddress]);

  const refund = async (item) => {
    setTxLoading(true);
    try {
      const { txHash } = await web3Service.refund(item.campaignId);
      
      // Update database refund log
      await apiService.recordRefund({
        campaign: Number(item.campaignId),
        donor_address: walletAddress,
        amount: item.amount,
        tx_hash: txHash
      });

      addToast("success", `Hoàn trả ${item.amount} ETH thành công!`);
      loadHistory();
    } catch (err) {
      console.error(err);
      addToast("error", err.message || "Lỗi khi hoàn tiền.");
    } finally {
      setTxLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <TxOverlay show={txLoading} message="Đang xử lý hoàn tiền..." />
      <h1 className="text-2xl font-black text-slate-800 mb-2">
        Hồ sơ Nhà quyên góp
      </h1>

      <p className="text-sm text-slate-400 mb-6">
        Theo dõi tổng số tiền đã quyên góp, số chiến dịch đã tham gia, trạng thái hoàn tiền.
      </p>

      <div className={`border rounded-2xl p-5 mb-6 ${getDonorBadge(stats.total).bg}`}>
        <p className={`text-xl font-black ${getDonorBadge(stats.total).color}`}>
          {getDonorBadge(stats.total).label}
        </p>

        <p className="text-sm text-slate-500 mt-1">
          {getDonorBadge(stats.total).desc}
        </p>

        <p className="text-xs text-slate-400 mt-3 font-mono">
          Ví: {walletAddress?.slice(0, 8)}...
          {walletAddress?.slice(-6)}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          {
            label: t("history.total"),
            value: `${stats.total} ETH`,
            color: "text-teal-700",
          },
          {
            label: t("history.campaigns"),
            value: stats.campaigns,
            color: "text-blue-700",
          },
          {
            label: t("history.refundPending"),
            value: stats.failed,
            color: "text-red-600",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white border border-slate-200 rounded-xl p-4 text-center shadow-sm"
          >
            <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-1 font-semibold">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-700">{t("history.list")}</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {history.length > 0 ? (
            history.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-sm truncate">
                    {item.campaign}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {item.date} · <span className="font-mono text-teal-600">{item.txHash.substring(0, 10)}...</span>
                  </p>
                </div>
                <div className="w-32 flex flex-col items-end justify-center mr-6">
                  <p className="font-bold text-teal-700">
                    {item.amount} ETH
                  </p>
                <div className="translate-x-2">
                  <StatusBadge status={item.status} />
                </div>

                  {item.status === "FAILED" && (
                    <button
                      onClick={() => refund(item)}
                      className="mt-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer active:scale-95"
                    >
                      {t("history.refundBtn")}
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-sm text-center py-6">Lịch sử quyên góp trống.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: ADMIN DASHBOARD ────────────────────────────────────────────────────
function AdminPage({ walletAddress, addToast, reloadCampaigns, campaigns }) {
  const [tab, setTab] = useState("list");
  const [spendingForm, setSpendingForm] = useState({
  campaign: "",
  title: "",
  description: "",
  amount_spent: "",
  document_url: "",
  });
  const [spendingReports, setSpendingReports] = useState([]);
  const [txLoading, setTxLoading] = useState(false);
  const [txMsg, setTxMsg] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({
    title: "",
    desc: "",
    image: "",
    goal: "",
    deadline: "",
  });
  const [errors, setErrors] = useState({
    campaigns: "",
    title: "",
    description: "",
    amount_spent: "",
    document_url: "",
  });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Tên chiến dịch không được để trống";
    if (!form.goal || Number(form.goal) <= 0)
      e.goal = "Goal phải lớn hơn 0 ETH";
    if (!form.deadline || new Date(form.deadline) <= new Date())
      e.deadline = "Deadline phải sau thời điểm hiện tại";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submitCreate = async () => {
    if (!validate()) return;

    setTxLoading(true);

    try {
      let ipfsImageUrl = null;

      if (imageFile) {
        setTxMsg("Đang upload ảnh lên IPFS...");
        ipfsImageUrl = await uploadImageToIPFS(imageFile);
      }

      setTxMsg("Đang tạo chiến dịch trên Blockchain...");

      const { txHash, campaignId } = await web3Service.createCampaign(
        form.title,
        form.desc,
        form.goal,
        form.deadline
      );

      await apiService.createCampaign({
        blockchain_campaign_id: campaignId,
        campaign_name: form.title,
        description: form.desc,
        goal_amount: form.goal,
        raised_amount: 0,
        deadline: new Date(form.deadline).toISOString(),
        status: "PENDING",
        creator_address: walletAddress,
        image_url: ipfsImageUrl || "/banner.png",
      });

      addToast("success", "Tạo chiến dịch thành công! Chờ Super Admin duyệt.");
      setForm({ title: "", desc: "", image: "", goal: "", deadline: "" });
      setImageFile(null);
      reloadCampaigns();
      setTab("list");
    } catch (err) {
      console.error(err);
      addToast("error", err.message || "Lỗi tạo chiến dịch.");
    } finally {
      setTxLoading(false);
    }
  };

  const submitSpendingReport = async () => {
  if (!spendingForm.campaign || !spendingForm.title || !spendingForm.amount_spent) {
    addToast("error", "Vui lòng nhập đủ chiến dịch, tiêu đề và số tiền đã chi.");
    return;
  }

  try {
    await apiService.createSpendingReport({
      campaign: Number(spendingForm.campaign),
      title: spendingForm.title,
      description: spendingForm.description,
      amount_spent: spendingForm.amount_spent,
      document_url: spendingForm.document_url,
    });

    addToast("success", "Đã tạo báo cáo chi tiêu.");
    loadSpendingReports();

    setSpendingForm({
      campaign: "",
      title: "",
      description: "",
      amount_spent: "",
      document_url: "",
    });
  } catch (err) {
    console.error(err);
    addToast("error", err.message || "Lỗi tạo báo cáo chi tiêu.");
  }
  };

  const withdraw = async (c) => {
    setTxMsg("Đang rút tiền từ Smart Contract...");
    setTxLoading(true);
    try {
      const { txHash } = await web3Service.withdraw(c.id);
      
      // Update database status to SUCCESSFUL
      await apiService.updateCampaign(c.id, { status: 'SUCCESSFUL' });
      await apiService.recordWithdraw({
        campaign: Number(c.id),
        admin_address: walletAddress,
        amount: c.raised,
        tx_hash: txHash
      });

      addToast("success", `Rút ${c.raised} ETH thành công!`);
      reloadCampaigns();
    } catch (err) {
      console.error(err);
      addToast("error", err.message || "Lỗi rút tiền.");
    } finally {
      setTxLoading(false);
    }
  };

  const canWithdraw = (c) => {
    return c.status === "ACTIVE" && (c.raised >= c.goal || new Date(c.deadline) < new Date());
  };

  const canEdit = (c) => c.status === "PENDING" || c.status === "REJECTED";

  const myCampaigns = campaigns.filter(
    (c) => c.clb.toLowerCase() === walletAddress.toLowerCase()
  );
  const loadSpendingReports = async () => {
    try {
      const data = await apiService.getSpendingReports();
      setSpendingReports(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (tab === "spending") {
      loadSpendingReports();
    }
  }, [tab]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <TxOverlay show={txLoading} message={txMsg} />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-slate-800">
          Dashboard Admin CLB
        </h1>
        <div className="flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
          {[
            { id: "list", label: "Chiến dịch của tôi" },
            { id: "create", label: "Tạo chiến dịch mới" },
            { id: "spending", label: "Báo cáo chi tiêu" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border-0 cursor-pointer ${tab === t.id ? "bg-teal-700 text-white" : "text-slate-500 hover:text-slate-700 bg-transparent"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "list" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
            <h2 className="font-bold text-slate-700">Chiến dịch của tôi</h2>
            <span className="text-xs text-slate-400">
              {myCampaigns.length} chiến dịch
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {[
                    "Tên chiến dịch",
                    "Trạng thái",
                    "Đã gây quỹ",
                    "Mục tiêu",
                    "Hành động",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {myCampaigns.length > 0 ? (
                  myCampaigns.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">{c.title}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: #{c.id}</p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-5 py-4 font-semibold text-teal-700">
                        {c.raised} ETH
                      </td>
                      <td className="px-5 py-4 text-slate-500">{c.goal} ETH</td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          {canEdit(c) && (
                            <button
                              onClick={() =>
                                addToast("success", "Vui lòng chỉnh sửa trực tiếp trên Django Admin")
                              }
                              className="border border-blue-200 text-blue-700 bg-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-50 cursor-pointer transition-all"
                            >
                              Chỉnh sửa
                            </button>
                          )}
                          {canWithdraw(c) && (
                            <button
                              onClick={() => withdraw(c)}
                              className="bg-teal-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg border-0 hover:bg-teal-600 cursor-pointer transition-all active:scale-95"
                            >
                              Rút tiền
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-slate-400 text-sm">Chưa có chiến dịch nào được tạo từ ví này.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "create" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl shadow-sm">
          <h2 className="font-bold text-slate-700 mb-6">Tạo chiến dịch mới</h2>
          <div className="space-y-4">
            {[
              {
                key: "title",
                label: "Tên chiến dịch *",
                type: "text",
                placeholder: "VD: Chiến dịch Mùa Hè Xanh 2025",
              },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                  {f.label}
                </label>
                <input
                  type={f.type}
                  value={form[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) =>
                    setForm({ ...form, [f.key]: e.target.value })
                  }
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 ${errors[f.key] ? "border-red-300 bg-red-50" : "border-slate-200"}`}
                />
                {errors[f.key] && (
                  <p className="text-red-500 text-xs mt-1">{errors[f.key]}</p>
                )}
              </div>
            ))}
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                Mô tả *
              </label>

              <textarea
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
                rows={4}
                placeholder="Mô tả chi tiết về chiến dịch gây quỹ..."
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                Ảnh chiến dịch (IPFS)
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              />

              {imageFile && (
                <p className="text-xs text-slate-500 mt-2">
                  Đã chọn: {imageFile.name}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                  Mục tiêu (ETH) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={form.goal}
                    min="0"
                    step="0.01"
                    onChange={(e) => setForm({ ...form, goal: e.target.value })}
                    className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 pr-14 ${errors.goal ? "border-red-300 bg-red-50" : "border-slate-200"}`}
                    placeholder="0.0"
                  />
                  <span className="absolute right-4 top-3 text-sm font-semibold text-slate-400">
                    ETH
                  </span>
                </div>
                {errors.goal && (
                  <p className="text-red-500 text-xs mt-1">{errors.goal}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                  Deadline *
                </label>
                <input
                  type="datetime-local"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm({ ...form, deadline: e.target.value })
                  }
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 ${errors.deadline ? "border-red-300 bg-red-50" : "border-slate-200"}`}
                />
                {errors.deadline && (
                  <p className="text-red-500 text-xs mt-1">{errors.deadline}</p>
                )}
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={submitCreate}
                className="bg-orange-500 hover:bg-orange-400 active:scale-95 text-white font-bold px-8 py-3 rounded-xl text-sm border-0 cursor-pointer transition-all shadow-sm"
              >
                Tạo chiến dịch →
              </button>
            </div>
          </div>
        </div>
      )}
      {tab === "spending" && (
  <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl shadow-sm">
    <h2 className="font-bold text-slate-700 mb-6">
      Báo cáo chi tiêu & minh chứng hoạt động
    </h2>

    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-slate-600 mb-1.5">
          Chọn chiến dịch *
        </label>
        <select
          value={spendingForm.campaign}
          onChange={(e) =>
            setSpendingForm({ ...spendingForm, campaign: e.target.value })
          }
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
        >
          <option value="">-- Chọn chiến dịch --</option>
          {myCampaigns.map((c) => (
            <option key={c.id} value={c.id}>
              #{c.id} - {c.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-600 mb-1.5">
          Tiêu đề báo cáo *
        </label>
        <input
          value={spendingForm.title}
          onChange={(e) =>
            setSpendingForm({ ...spendingForm, title: e.target.value })
          }
          placeholder="VD: Mua quà tặng cho sinh viên khó khăn"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-600 mb-1.5">
          Mô tả
        </label>
        <textarea
          value={spendingForm.description}
          onChange={(e) =>
            setSpendingForm({ ...spendingForm, description: e.target.value })
          }
          rows={4}
          placeholder="Mô tả khoản chi, mục đích sử dụng tiền..."
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-600 mb-1.5">
          Số tiền đã chi (ETH) *
        </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={spendingForm.amount_spent}
          onChange={(e) =>
            setSpendingForm({ ...spendingForm, amount_spent: e.target.value })
          }
          placeholder="0.0"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-600 mb-1.5">
          Link minh chứng / hóa đơn
        </label>
        <input
          value={spendingForm.document_url}
          onChange={(e) =>
            setSpendingForm({ ...spendingForm, document_url: e.target.value })
          }
          placeholder="https://... hoặc link IPFS"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={submitSpendingReport}
          className="bg-teal-700 hover:bg-teal-600 text-white font-bold px-8 py-3 rounded-xl text-sm border-0 cursor-pointer transition-all shadow-sm"
        >
          Lưu báo cáo chi tiêu
        </button>
      </div>
      <hr className="my-6" />

<h3 className="font-bold text-slate-700 mb-4">
  Danh sách báo cáo chi tiêu
</h3>

{spendingReports.length === 0 ? (
  <p className="text-sm text-slate-400">
    Chưa có báo cáo chi tiêu nào.
  </p>
) : (
  <div className="space-y-3">
    {spendingReports.map((r) => (
      <div
        key={r.id}
        className="border border-slate-200 rounded-xl p-4"
      >
        <p className="font-bold text-slate-800">
          {r.title}
        </p>

        <p className="text-sm text-slate-500 mt-1">
          {r.description}
        </p>

        <p className="text-sm font-semibold text-teal-700 mt-2">
          {r.amount_spent} ETH
        </p>

        {r.document_url && (
          <a
            href={r.document_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-500 text-sm"
          >
            Xem minh chứng
          </a>
        )}
      </div>
    ))}
  </div>
)}
    </div>
  </div>
)}
    </div>
  );
}

// ─── PAGE: SUPER ADMIN ────────────────────────────────────────────────────────
function SuperAdminPage({ walletAddress, addToast, campaigns, reloadCampaigns }) {
  const [tab, setTab] = useState("approve");
  const [txLoading, setTxLoading] = useState(false);
  const [txMsg, setTxMsg] = useState("");
  const [roleForm, setRoleForm] = useState({
    address: "",
    role: "CLB_ADMIN_ROLE",
  });
  const [search, setSearch] = useState("");
  const [roles, setRoles] = useState([]);

  const loadWallets = async () => {
    try {
      const res = await fetch('/api/wallets/');
      if (!res.ok) throw new Error('Không thể tải ví');
      const data = await res.json();
      const formatted = data
        .filter(w => w.role !== 'DONOR')
        .map(w => ({
          address: w.wallet_address,
          role: w.role,
          granted: 'On-chain'
        }));
      setRoles(formatted);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadWallets();
  }, []);

  const pending = campaigns.filter((c) => c.status === "PENDING");
  const allCampaigns = campaigns.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.clb.toLowerCase().includes(search.toLowerCase())
  );

  const handleApprove = async (c) => {
    setTxMsg("Đang duyệt chiến dịch...");
    setTxLoading(true);

    try {
      if (c.blockchainCampaignId !== null && c.blockchainCampaignId !== undefined) {
        await web3Service.approveCampaign(c.blockchainCampaignId);
      }

      await apiService.updateCampaign(c.id, { status: 'ACTIVE' });

      addToast("success", `Đã duyệt chiến dịch: ${c.title}`);
      reloadCampaigns();
    } catch (err) {
      console.error(err);
      addToast("error", err.message || "Lỗi phê duyệt chiến dịch.");
    } finally {
      setTxLoading(false);
    }
  };

  const handleReject = async (c) => {
    setTxMsg("Đang từ chối chiến dịch trên Blockchain...");
    setTxLoading(true);

    try {
      await apiService.updateCampaign(c.id, { status: "REJECTED" });

      addToast("success", `Đã từ chối: ${c.title}`);
      reloadCampaigns();
    } catch (err) {
      console.error(err);
      addToast("error", err.message || "Lỗi từ chối.");
    } finally {
      setTxLoading(false);
    }
  };

  const grantRole = async () => {
    if (!roleForm.address.startsWith("0x") || roleForm.address.length !== 42) {
      addToast("error", "Địa chỉ ví không hợp lệ");
      return;
    }
    setTxMsg("Đang phân quyền trên Smart Contract...");
    setTxLoading(true);
    try {
      const contract = await web3Service.getContract(true);
      const tx = await contract.grantCampaignAdmin(roleForm.address);
      await tx.wait();

      // Sync backend
      await apiService.checkOrCreateWallet(roleForm.address, 'CLB_ADMIN');

      addToast("success", `Cấp quyền thành công!`);
      loadWallets();
      setRoleForm({ address: "", role: "CLB_ADMIN_ROLE" });
    } catch (err) {
      console.error(err);
      addToast("error", err.message || "Lỗi cấp quyền.");
    } finally {
      setTxLoading(false);
    }
  };

  const tabs = [
    { id: "approve", label: "Duyệt chiến dịch", count: pending.length },
    { id: "manage", label: "Quản lý chiến dịch" },
    { id: "roles", label: "Phân quyền" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <TxOverlay show={txLoading} message={txMsg} />
      <div className="flex items-center gap-2 mb-3">
        <div className="mb-3">
      <h1 className="text-3xl font-black text-slate-800">
        Super Admin Panel
      </h1>
      <p className="text-slate-500 mt-1">
        Quản lý chiến dịch, phân quyền và giám sát hoạt động gây quỹ.
      </p>
    </div>
      </div>

      <div className="flex bg-white border border-slate-200 rounded-xl p-1 gap-1 mb-6 w-fit shadow-sm">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border-0 cursor-pointer flex items-center gap-2 ${tab === t.id ? "bg-[#005f69] text-white" : "text-slate-500 hover:text-slate-700 bg-transparent"}`}
          >
            {t.label}
            {t.count > 0 && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.id ? "bg-white/20 text-white" : "bg-orange-100 text-orange-700"}`}
              >
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: APPROVE */}
      {tab === "approve" && (
        <div>
          {pending.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <p className="font-semibold">Không có chiến dịch nào chờ duyệt</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pending.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <img
                    src={c.image}
                    alt={c.title}
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-orange-500 font-semibold mb-1 truncate">
                        Ví tạo: {c.clb}
                      </p>
                      <h3 className="font-bold text-slate-800 mb-2 line-clamp-2 leading-snug">{c.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed mb-3 line-clamp-2">
                        {c.description}
                      </p>
                      <div className="flex gap-2 text-xs text-slate-500 mb-4">
                        <span className="bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg">
                           {c.goal} ETH
                        </span>
                        <span className="bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg">
                           {c.deadline}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleApprove(c)}
                        className="flex-1 bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold py-2.5 rounded-xl border-0 cursor-pointer transition-all active:scale-95"
                      >
                         Duyệt
                      </button>
                      <button
                        onClick={() => handleReject(c)}
                        className="flex-1 border border-red-200 text-red-600 bg-white text-xs font-bold py-2.5 rounded-xl hover:bg-red-50 cursor-pointer transition-all active:scale-95"
                      >
                         Từ chối
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MANAGE */}
      {tab === "manage" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên chiến dịch hoặc ví người tạo..."
              className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {[
                    "#ID",
                    "Tên chiến dịch",
                    "Ví người tạo",
                    "Trạng thái",
                    "Đã gây quỹ",
                    "Mục tiêu",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {allCampaigns.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3 text-slate-400 text-xs font-mono">
                      #{c.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 max-w-xs truncate">
                      {c.title}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono">
                      {c.clb.substring(0, 10)}...
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 font-semibold text-teal-700">
                      {c.raised} ETH
                    </td>
                    <td className="px-4 py-3 text-slate-500">{c.goal} ETH</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ROLES */}
      {tab === "roles" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <span className="text-teal-600"></span> Cấp quyền Admin CLB
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                    Địa chỉ ví
                  </label>
                  <input
                    value={roleForm.address}
                    onChange={(e) =>
                      setRoleForm({ ...roleForm, address: e.target.value })
                    }
                    placeholder="0x..."
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                    Chọn role
                  </label>
                  <select
                    value={roleForm.role}
                    onChange={(e) =>
                      setRoleForm({ ...roleForm, role: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  >
                    <option value="CLB_ADMIN_ROLE">CLB_ADMIN (Quyền duyệt/rút tiền chiến dịch)</option>
                  </select>
                </div>
                <button
                  onClick={grantRole}
                  className="w-full bg-teal-700 hover:bg-teal-600 text-white font-bold py-2.5 rounded-xl text-sm border-0 cursor-pointer transition-all active:scale-95 shadow-sm"
                >
                  Cấp quyền
                </button>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <span className="text-teal-600"></span> Thông tin phân quyền
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Hệ thống phân quyền được thực hiện on-chain bằng cách ghi nhận địa chỉ ví quản trị viên câu lạc bộ trực tiếp lên Smart Contract.
                </p>
                <p className="text-sm text-slate-500 leading-relaxed mt-2">
                  Sau khi giao dịch ghi nhận quyền thành công trên blockchain Sepolia, tài khoản ví được cấp quyền sẽ có thể tạo chiến dịch và quản lý tiền quyên góp của các chiến dịch do mình tạo ra.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-700">
                Danh sách tài khoản quản lý (Admin CLB)
              </h3>
            </div>
            <div className="divide-y divide-slate-50">
              {roles.length > 0 ? (
                roles.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <span className="font-mono text-xs text-slate-600 flex-1">
                      {r.address}
                    </span>
                    <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">
                      {r.role}
                    </span>
                    <span className="text-xs text-slate-400">{r.granted}</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-sm text-center py-6">Chưa có danh sách phân quyền.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ROOT APP ──────────────────────────────────────────────────────────────────
function MainApp() {
  const [page, setPage] = useState("home");
  const [wallet, setWallet] = useState(null);
  const [role, setRole] = useState("student");
  const [manualLogout, setManualLogout] = useState(false);
  const handleLogout = () => {
    setManualLogout(true);
    setWallet(null);
    setRole("student");
    setSelectedCampaign(null);
    setPage("connect");

    addToast(
      "success",
      "Đã đăng xuất ví. Hãy chọn tài khoản khác trong MetaMask."
    );
  };

  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  
  // Real campaigns state
  const [campaigns, setCampaigns] = useState([]);

  const addToast = (type, msg) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, type, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  };

  const loadCampaigns = async () => {
    try {
      const data = await apiService.getCampaigns();

      const mapped = data.map(c => ({
        id: c.id,
        blockchainCampaignId: c.blockchain_campaign_id,
        title: c.campaign_name,
        clb: c.creator_address,
        description: c.description,
        goal: Number(c.goal_amount),
        raised: Number(c.raised_amount),
        deadline: c.deadline.split('T')[0],
        status: c.status,
        image: c.image_url || "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400&h=200&fit=crop",
      }));

      setCampaigns(mapped);
    } catch (err) {
      console.error("Load campaigns error:", err);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  useEffect(() => {
    if (manualLogout) return;
    // Check initial connection
    async function initCheck() {
      if (window.ethereum) {
        const provider = web3Service.getWeb3Provider();
        if (provider) {
          try {
            const accounts = await provider.send('eth_accounts', []);
            if (accounts.length > 0) {
              const address = accounts[0];
              setWallet(address);
              
              // Check role
              const isUserAdmin = await web3Service.isCampaignAdmin(address);
              const superAdmin = await web3Service.getSuperAdmin();
              
              let detectedRole = "student";
              if (address.toLowerCase() === superAdmin.toLowerCase()) {
                detectedRole = "superadmin";
              } else if (isUserAdmin) {
                detectedRole = "admin";
              }
              setRole(detectedRole);
              
              apiService.checkOrCreateWallet(address, detectedRole.toUpperCase()).catch(console.error);
            }
          } catch (e) {
            console.error(e);
          }
        }
      }
    }
    initCheck();

    // Listen to changes
    if (window.ethereum) {
      const handleAccounts = async (accounts) => {
        if (accounts.length > 0) {
          const address = accounts[0];
          setWallet(address);
          
          try {
            const isUserAdmin = await web3Service.isCampaignAdmin(address);
            const superAdmin = await web3Service.getSuperAdmin();
            
            let detectedRole = "student";
            if (address.toLowerCase() === superAdmin.toLowerCase()) {
              detectedRole = "superadmin";
            } else if (isUserAdmin) {
              detectedRole = "admin";
            }
            setRole(detectedRole);
            apiService.checkOrCreateWallet(address, detectedRole.toUpperCase()).catch(console.error);
          } catch (e) {
            console.error(e);
          }
        } else {
          setWallet(null);
          setRole("student");
        }
      };

      const handleChain = () => {
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccounts);
      window.ethereum.on('chainChanged', handleChain);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccounts);
        window.ethereum.removeListener('chainChanged', handleChain);
      };
    }
  }, [manualLogout]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar page={page} setPage={setPage} wallet={wallet} role={role} onLogout={handleLogout} />
      {page === "home" && (
        <HomePage
          setPage={setPage}
          setSelectedCampaign={setSelectedCampaign}
          campaigns={campaigns}
          role={role}
          onLogout={handleLogout}
        />
      )}
      {page === "detail" && selectedCampaign && (
        <DetailPage
          campaign={selectedCampaign}
          setPage={setPage}
          wallet={wallet}
          addToast={addToast}
          reloadCampaigns={loadCampaigns}
        />
      )}
      {page === "history" && <HistoryPage walletAddress={wallet} addToast={addToast} />}
      {page === "admin" && (role === "admin" || role === "superadmin") && (
        <AdminPage walletAddress={wallet} addToast={addToast} reloadCampaigns={loadCampaigns} campaigns={campaigns} />
      )}
      {page === "superadmin" && role === "superadmin" && (
        <SuperAdminPage walletAddress={wallet} addToast={addToast} campaigns={campaigns} reloadCampaigns={loadCampaigns} />
      )}
      {page === "connect" && (
        <ConnectPage
          setWallet={setWallet}
          setRole={setRole}
          setPage={setPage}
          addToast={addToast}
          setManualLogout={setManualLogout}
        />
      )}
      <footer className="bg-slate-800 text-white/60 text-center py-8 text-xs mt-12 border-t border-slate-700">
        <div className="flex flex-col justify-center items-center gap-3 mb-4">
          <div className="bg-white p-2 rounded-xl">
            <img
              src="/logo.png"
              alt="UEH University"
              className="h-8 object-contain"
            />
          </div>
          <span className="text-white/50 mt-1 font-semibold tracking-wide block uppercase">
            Blockchain Fundraising Platform
          </span>
        </div>
        <p>
          UEH Charity Chain · Minh bạch · An toàn · Sepolia Testnet
        </p>
      </footer>
      <Toast toasts={toasts} />
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState("vi");
  const t = (key) => {
    const keys = key.split(".");
    let val = TRANSLATIONS[lang];
    for (const k of keys) {
      if (!val) break;
      val = val[k];
    }
    return val || key;
  };
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      <MainApp />
    </LanguageContext.Provider>
  );
}
