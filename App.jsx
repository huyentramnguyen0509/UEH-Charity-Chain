import { useState, useEffect, useRef } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_CAMPAIGNS = [
  {
    id: 1,
    title: "Chiến dịch Mùa Hè Xanh 2025",
    clb: "Đoàn Khoa Kinh tế",
    description:
      "Hỗ trợ sinh viên vùng sâu vùng xa trong mùa hè tình nguyện 2025. Mang lại cơ hội học tập và phát triển cho trẻ em khó khăn.",
    goal: 5.0,
    raised: 3.2,
    deadline: "2025-07-31",
    status: "ACTIVE",
    image:
      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400&h=200&fit=crop",
  },
  {
    id: 2,
    title: "Quỹ Học Bổng Tài Năng UEH",
    clb: "CLB Học Thuật",
    description:
      "Hỗ trợ sinh viên xuất sắc vượt qua khó khăn tài chính, tiếp tục hành trình học tập và nghiên cứu tại UEH.",
    goal: 10.0,
    raised: 10.2,
    deadline: "2025-06-15",
    status: "SUCCESSFUL",
    image:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=200&fit=crop",
  },
  {
    id: 3,
    title: "Sân Chơi Khởi Nghiệp Sinh Viên",
    clb: "CLB Khởi Nghiệp",
    description:
      "Tổ chức cuộc thi khởi nghiệp, cung cấp vốn hạt giống cho các ý tưởng sáng tạo của sinh viên UEH.",
    goal: 3.0,
    raised: 0.8,
    deadline: "2025-08-20",
    status: "ACTIVE",
    image:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=400&h=200&fit=crop",
  },
  {
    id: 4,
    title: "Đêm Nhạc Gây Quỹ Sinh Viên",
    clb: "CLB Âm Nhạc UEH",
    description:
      "Đêm nhạc hội từ thiện với sự tham gia của các nghệ sĩ sinh viên UEH, toàn bộ doanh thu dành cho quỹ hỗ trợ.",
    goal: 2.0,
    raised: 0.0,
    deadline: "2025-09-10",
    status: "PENDING",
    image:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop",
  },
  {
    id: 5,
    title: "Tủ Sách Cộng Đồng UEH",
    clb: "Đoàn Khoa Luật",
    description:
      "Xây dựng tủ sách miễn phí tại ký túc xá và khu vực xung quanh trường, lan tỏa văn hóa đọc trong sinh viên.",
    goal: 1.5,
    raised: 0.3,
    deadline: "2025-05-01",
    status: "FAILED",
    image:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=200&fit=crop",
  },
  {
    id: 6,
    title: "Workshop Kỹ Năng Mềm Kỳ 2",
    clb: "CLB Phát Triển Bản Thân",
    description:
      "Chuỗi workshop kỹ năng giao tiếp, thuyết trình, lãnh đạo dành cho sinh viên UEH học kỳ 2 năm học 2025.",
    goal: 0.8,
    raised: 0.0,
    deadline: "2025-07-01",
    status: "REJECTED",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=200&fit=crop",
  },
];

const MOCK_HISTORY = [
  {
    id: 1,
    campaign: "Chiến dịch Mùa Hè Xanh 2025",
    amount: 0.5,
    date: "2025-05-10",
    status: "ACTIVE",
    txHash: "0xabc...def1",
  },
  {
    id: 2,
    campaign: "Quỹ Học Bổng Tài Năng UEH",
    amount: 1.2,
    date: "2025-04-22",
    status: "SUCCESSFUL",
    txHash: "0xabc...def2",
  },
  {
    id: 3,
    campaign: "Tủ Sách Cộng Đồng UEH",
    amount: 0.3,
    date: "2025-03-15",
    status: "FAILED",
    txHash: "0xabc...def3",
  },
];

const MOCK_ROLES = [
  { address: "0x1234...5678", role: "CLB_ADMIN_ROLE", granted: "2025-01-15" },
  {
    address: "0xabcd...ef01",
    role: "FACULTY_ADMIN_ROLE",
    granted: "2025-02-20",
  },
  { address: "0x9876...5432", role: "CLB_ADMIN_ROLE", granted: "2025-03-10" },
];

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
          Contract: 0xAbCd...1234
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
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium shadow-lg text-white transition-all ${t.type === "success" ? "bg-teal-600" : "bg-red-500"}`}
        >
          <span>{t.type === "success" ? "✓" : "✕"}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar({ page, setPage, wallet, role }) {
  const navItems = [
    { id: "home", label: "Trang chủ" },
    ...(wallet ? [{ id: "history", label: "Lịch sử" }] : []),
    ...(role === "admin" ? [{ id: "admin", label: "Quản lý chiến dịch" }] : []),
    ...(role === "superadmin"
      ? [{ id: "superadmin", label: "Super Admin" }]
      : []),
  ];
  const roleLabel =
    role === "superadmin"
      ? "Super Admin"
      : role === "admin"
        ? "Admin CLB"
        : "Sinh viên";
  const rolePill =
    role === "superadmin"
      ? "bg-red-100 text-red-700"
      : role === "admin"
        ? "bg-blue-100 text-blue-800"
        : "bg-teal-100 text-teal-800";

  return (
    <nav className="sticky top-0 z-40 bg-teal-700 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setPage("home")}
            className="flex items-center gap-2"
          >
            <div className="bg-white text-teal-700 font-black text-lg px-2.5 py-0.5 rounded-md leading-tight tracking-tight">
              UEH
            </div>
            <span className="text-white/70 text-xs font-semibold hidden sm:block">
              UNIVERSITY
            </span>
          </button>
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${page === item.id ? "bg-white/20 text-white" : "text-white/70 hover:text-white hover:bg-white/10"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {wallet ? (
            <>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${rolePill}`}
              >
                {roleLabel}
              </span>
              <span className="font-mono text-xs bg-white/15 text-white px-3 py-1.5 rounded-lg">
                {wallet}
              </span>
            </>
          ) : (
            <button
              onClick={() => setPage("connect")}
              className="bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all"
            >
              Kết nối ví
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─── PAGE: CONNECT WALLET ─────────────────────────────────────────────────────
function ConnectPage({ setWallet, setRole, setPage, addToast }) {
  const [loading, setLoading] = useState(false);
  const [wrongNetwork, setWrongNetwork] = useState(true);

  const connect = (role) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setWallet("0xA1b2...3c4D");
      setRole(role);
      addToast("success", "Kết nối ví thành công!");
      setPage("home");
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-16">
      <TxOverlay show={loading} message="Đang kết nối ví..." />
      {wrongNetwork && (
        <div className="w-full max-w-md mb-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3">
          <span className="text-amber-500 text-lg mt-0.5">⚠</span>
          <div>
            <p className="text-sm font-semibold text-amber-800">
              Sai mạng blockchain
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              Vui lòng chuyển sang mạng <strong>Sepolia</strong> để sử dụng ứng
              dụng.
            </p>
          </div>
          <button
            onClick={() => setWrongNetwork(false)}
            className="ml-auto text-amber-400 hover:text-amber-600 text-lg"
          >
            ×
          </button>
        </div>
      )}
      <div className="bg-white border border-slate-200 rounded-2xl p-10 max-w-md w-full text-center shadow-sm">
        <div className="flex justify-center mb-6">
          <div className="bg-teal-700 text-white font-black text-3xl px-5 py-2 rounded-xl tracking-tight">
            UEH
          </div>
        </div>
        <h1 className="text-2xl font-black text-teal-700 mb-1">
          Gây quỹ Minh bạch
        </h1>
        <p className="text-orange-500 font-bold text-lg mb-4">
          Cùng Sinh viên UEH
        </p>
        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
          Kết nối ví MetaMask của bạn để bắt đầu quyên góp hoặc quản lý chiến
          dịch gây quỹ trên nền tảng blockchain.
        </p>

        <div className="flex flex-col gap-3 mb-6">
          <button
            onClick={() => connect("student")}
            className="w-full bg-orange-500 hover:bg-orange-400 active:scale-95 text-white font-bold py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2"
          >
            <span className="text-lg">🦊</span> Kết nối với tư cách Sinh viên
          </button>
          <button
            onClick={() => connect("admin")}
            className="w-full bg-teal-700 hover:bg-teal-600 active:scale-95 text-white font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2"
          >
            <span className="text-lg">🦊</span> Kết nối với tư cách Admin CLB
          </button>
          <button
            onClick={() => connect("superadmin")}
            className="w-full bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2"
          >
            <span className="text-lg">🦊</span> Kết nối với tư cách Super Admin
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Chưa có MetaMask?{" "}
          <a href="https://metamask.io" className="text-teal-600 underline">
            Tải tại metamask.io
          </a>
        </p>
        <p className="text-xs text-slate-300 mt-2">Mạng: Sepolia Testnet</p>
      </div>
    </div>
  );
}

// ─── PAGE: HOME / CAMPAIGN LIST ───────────────────────────────────────────────
function HomePage({ setPage, setSelectedCampaign, wallet }) {
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const filters = [
    { id: "ALL", label: "Tất cả" },
    { id: "ACTIVE", label: "Đang hoạt động" },
    { id: "PENDING", label: "Chờ duyệt" },
    { id: "SUCCESSFUL", label: "Thành công" },
    { id: "FAILED", label: "Đã kết thúc" },
  ];

  const filtered = MOCK_CAMPAIGNS.filter((c) => {
    const matchFilter = filter === "ALL" || c.status === filter;
    const matchSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.clb.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const daysLeft = (deadline) => {
    const d = Math.ceil((new Date(deadline) - new Date()) / 86400000);
    return d > 0 ? `${d} ngày` : "Đã kết thúc";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-teal-700 to-teal-900 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute right-16 bottom-0 w-32 h-32 bg-orange-400/20 rounded-full translate-y-1/2" />
        <div className="relative">
          <p className="text-orange-300 font-semibold text-sm mb-2 tracking-wider uppercase">
            UEH University · Blockchain Platform
          </p>
          <h1 className="text-3xl md:text-4xl font-black mb-3 leading-tight">
            Gây quỹ <span className="text-orange-400">Minh bạch</span>
            <br />
            Cùng Sinh viên UEH
          </h1>
          <p className="text-white/70 text-sm max-w-lg leading-relaxed mb-6">
            Nền tảng gây quỹ phi tập trung trên Sepolia Testnet — mọi giao dịch
            đều được ghi nhận minh bạch trên blockchain.
          </p>
          <div className="flex flex-wrap gap-6 text-center">
            {[
              {
                v: `${MOCK_CAMPAIGNS.filter((c) => c.status === "ACTIVE").length}`,
                l: "Chiến dịch đang hoạt động",
              },
              {
                v: `${MOCK_CAMPAIGNS.reduce((a, c) => a + c.raised, 0).toFixed(1)} ETH`,
                l: "Tổng đã gây quỹ",
              },
              { v: "247", l: "Sinh viên tham gia" },
            ].map((s) => (
              <div key={s.l}>
                <div className="text-2xl font-black text-orange-300">{s.v}</div>
                <div className="text-white/60 text-xs mt-0.5">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex gap-2 flex-wrap">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${filter === f.id ? "bg-teal-700 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-teal-300"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm chiến dịch, CLB..."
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
            <div className="relative h-44 overflow-hidden">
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
              <p className="text-xs text-orange-500 font-semibold mb-1">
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
                  ⏰ {daysLeft(c.deadline)}
                </span>
                {c.status === "ACTIVE" && (
                  <button className="bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold px-4 py-1.5 rounded-full transition-all active:scale-95">
                    Quyên góp →
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <div className="text-5xl mb-4">📭</div>
          <p className="font-semibold">Không có chiến dịch nào phù hợp</p>
        </div>
      )}
    </div>
  );
}

// ─── PAGE: CAMPAIGN DETAIL ────────────────────────────────────────────────────
function DetailPage({ campaign, setPage, wallet, addToast }) {
  const [amount, setAmount] = useState("");
  const [txLoading, setTxLoading] = useState(false);
  const canDonate = campaign.status === "ACTIVE" && wallet;

  const donate = () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      addToast("error", "Vui lòng nhập số ETH hợp lệ.");
      return;
    }
    setTxLoading(true);
    setTimeout(() => {
      setTxLoading(false);
      addToast("success", `Quyên góp ${amount} ETH thành công!`);
      setAmount("");
    }, 2200);
  };

  const pct = Math.min((campaign.raised / campaign.goal) * 100, 100).toFixed(1);
  const donors = [
    { addr: "0xAb12...3456", amount: 0.5 },
    { addr: "0xCd34...7890", amount: 1.2 },
    { addr: "0xEf56...1234", amount: 0.3 },
    { addr: "0x1234...abcd", amount: 0.8 },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <TxOverlay show={txLoading} />
      <button
        onClick={() => setPage("home")}
        className="flex items-center gap-2 text-teal-700 font-semibold text-sm mb-6 hover:text-teal-900 transition-colors"
      >
        ← Quay lại danh sách
      </button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="h-64 overflow-hidden">
              <img
                src={campaign.image}
                alt={campaign.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs text-orange-500 font-semibold mb-1">
                    {campaign.clb}
                  </p>
                  <h1 className="text-2xl font-black text-slate-800">
                    {campaign.title}
                  </h1>
                </div>
                <StatusBadge status={campaign.status} />
              </div>
              <p className="text-slate-500 text-sm leading-relaxed">
                {campaign.description}
              </p>
            </div>
          </div>

          {/* Donors */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
              <span className="text-teal-600">💚</span> Danh sách quyên góp
            </h2>
            <div className="space-y-2">
              {donors.map((d, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"
                >
                  <span className="font-mono text-xs text-slate-500">
                    {d.addr}
                  </span>
                  <span className="font-bold text-teal-700 text-sm">
                    {d.amount} ETH
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="text-center mb-6">
              <div className="text-4xl font-black text-teal-700">
                {campaign.raised} ETH
              </div>
              <div className="text-slate-400 text-sm mt-1">
                gây quỹ được / {campaign.goal} ETH
              </div>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-teal-600 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-400 mb-6">
              <span>{pct}% hoàn thành</span>
              <span>Deadline: {campaign.deadline}</span>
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
                <button
                  onClick={donate}
                  className="w-full bg-orange-500 hover:bg-orange-400 active:scale-95 text-white font-bold py-3.5 rounded-xl text-sm transition-all"
                >
                  💛 Quyên góp ngay
                </button>
              </div>
            ) : !wallet ? (
              <div className="text-center text-sm text-slate-400 py-4 border border-dashed border-slate-200 rounded-xl">
                Kết nối ví để quyên góp
              </div>
            ) : (
              <div className="text-center text-sm py-4 border border-dashed border-slate-200 rounded-xl">
                <StatusBadge status={campaign.status} />
                <p className="text-slate-400 text-xs mt-2">
                  Chiến dịch không nhận quyên góp
                </p>
              </div>
            )}
          </div>

          <div className="bg-teal-50 border border-teal-100 rounded-2xl p-4">
            <p className="text-xs text-teal-700 font-semibold mb-2">
              📋 Thông tin on-chain
            </p>
            <div className="space-y-1.5 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Contract</span>
                <span className="font-mono">0xAbCd...1234</span>
              </div>
              <div className="flex justify-between">
                <span>Network</span>
                <span className="font-semibold text-teal-600">Sepolia</span>
              </div>
              <div className="flex justify-between">
                <span>Campaign ID</span>
                <span className="font-mono">#{campaign.id}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: DONATION HISTORY ───────────────────────────────────────────────────
function HistoryPage({ addToast }) {
  const [txLoading, setTxLoading] = useState(false);

  const refund = (item) => {
    setTxLoading(true);
    setTimeout(() => {
      setTxLoading(false);
      addToast("success", `Hoàn tiền ${item.amount} ETH thành công!`);
    }, 2000);
  };

  const total = MOCK_HISTORY.reduce((a, h) => a + h.amount, 0).toFixed(2);
  const failed = MOCK_HISTORY.filter((h) => h.status === "FAILED").length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <TxOverlay show={txLoading} message="Đang xử lý hoàn tiền..." />
      <h1 className="text-2xl font-black text-slate-800 mb-6">
        Lịch sử quyên góp
      </h1>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Tổng đã quyên góp",
            value: `${total} ETH`,
            color: "text-teal-700",
          },
          {
            label: "Số chiến dịch",
            value: MOCK_HISTORY.length,
            color: "text-blue-700",
          },
          { label: "Chờ hoàn tiền", value: failed, color: "text-red-600" },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white border border-slate-200 rounded-xl p-4 text-center"
          >
            <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-700">Lịch sử giao dịch</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {MOCK_HISTORY.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${STATUS[item.status]?.bg}`}
              >
                {item.status === "SUCCESSFUL"
                  ? "🎉"
                  : item.status === "FAILED"
                    ? "💔"
                    : "💛"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 text-sm truncate">
                  {item.campaign}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {item.date} · <span className="font-mono">{item.txHash}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-teal-700">{item.amount} ETH</p>
                <StatusBadge status={item.status} />
              </div>
              <div className="w-28 flex justify-end">
                {item.status === "FAILED" && (
                  <button
                    onClick={() => refund(item)}
                    className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all active:scale-95"
                  >
                    Hoàn tiền
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: ADMIN DASHBOARD ────────────────────────────────────────────────────
function AdminPage({ addToast }) {
  const [tab, setTab] = useState("list");
  const [txLoading, setTxLoading] = useState(false);
  const [txMsg, setTxMsg] = useState("");
  const [form, setForm] = useState({
    title: "",
    desc: "",
    image: "",
    goal: "",
    deadline: "",
  });
  const [errors, setErrors] = useState({});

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

  const submitCreate = () => {
    if (!validate()) return;
    setTxMsg("Đang tạo chiến dịch...");
    setTxLoading(true);
    setTimeout(() => {
      setTxLoading(false);
      addToast("success", "Tạo chiến dịch thành công! Chờ Super Admin duyệt.");
      setForm({ title: "", desc: "", image: "", goal: "", deadline: "" });
      setTab("list");
    }, 2200);
  };

  const withdraw = (c) => {
    setTxMsg("Đang rút tiền...");
    setTxLoading(true);
    setTimeout(() => {
      setTxLoading(false);
      addToast("success", `Rút ${c.raised} ETH thành công!`);
    }, 2000);
  };

  const canWithdraw = (c) =>
    c.raised >= c.goal ||
    (new Date(c.deadline) < new Date() && c.status !== "FAILED");
  const canEdit = (c) => c.status === "PENDING" || c.status === "REJECTED";
  const myCampaigns = MOCK_CAMPAIGNS.filter(
    (c) => c.clb === "CLB Học Thuật" || c.clb === "CLB Khởi Nghiệp" || true,
  );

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
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.id ? "bg-teal-700 text-white" : "text-slate-500 hover:text-slate-700"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "list" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-700">Chiến dịch của tôi</h2>
            <span className="text-xs text-slate-400">
              {myCampaigns.length} chiến dịch
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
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
                      className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {myCampaigns.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{c.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{c.clb}</p>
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
                              addToast("success", "Đã mở form chỉnh sửa")
                            }
                            className="border border-blue-200 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-all"
                          >
                            Chỉnh sửa
                          </button>
                        )}
                        {canWithdraw(c) && c.status !== "FAILED" && (
                          <button
                            onClick={() => withdraw(c)}
                            className="bg-teal-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-teal-600 transition-all active:scale-95"
                          >
                            Rút tiền
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "create" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl">
          <h2 className="font-bold text-slate-700 mb-6">Tạo chiến dịch mới</h2>
          <div className="space-y-4">
            {[
              {
                key: "title",
                label: "Tên chiến dịch *",
                type: "text",
                placeholder: "VD: Chiến dịch Mùa Hè Xanh 2025",
              },
              {
                key: "image",
                label: "URL hình ảnh",
                type: "text",
                placeholder: "https://...",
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
                className="bg-orange-500 hover:bg-orange-400 active:scale-95 text-white font-bold px-8 py-3 rounded-xl text-sm transition-all"
              >
                Tạo chiến dịch →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── PAGE: SUPER ADMIN ────────────────────────────────────────────────────────
function SuperAdminPage({ addToast }) {
  const [tab, setTab] = useState("approve");
  const [txLoading, setTxLoading] = useState(false);
  const [txMsg, setTxMsg] = useState("");
  const [roleForm, setRoleForm] = useState({
    address: "",
    role: "CLB_ADMIN_ROLE",
  });
  const [search, setSearch] = useState("");
  const [roles, setRoles] = useState(MOCK_ROLES);

  const pending = MOCK_CAMPAIGNS.filter((c) => c.status === "PENDING");
  const allCampaigns = MOCK_CAMPAIGNS.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.clb.toLowerCase().includes(search.toLowerCase()),
  );

  const doAction = (msg, successMsg) => {
    setTxMsg(msg);
    setTxLoading(true);
    setTimeout(() => {
      setTxLoading(false);
      addToast("success", successMsg);
    }, 2000);
  };

  const grantRole = () => {
    if (!roleForm.address.startsWith("0x")) {
      addToast("error", "Địa chỉ ví không hợp lệ");
      return;
    }
    setRoles([
      ...roles,
      {
        address: roleForm.address,
        role: roleForm.role,
        granted: new Date().toISOString().split("T")[0],
      },
    ]);
    doAction("Đang cấp quyền...", `Cấp ${roleForm.role} thành công!`);
    setRoleForm({ address: "", role: "CLB_ADMIN_ROLE" });
  };

  const revokeRole = (addr) => {
    setRoles(roles.filter((r) => r.address !== addr));
    doAction("Đang thu hồi quyền...", "Thu hồi quyền thành công!");
  };

  const tabs = [
    { id: "approve", label: "Duyệt chiến dịch", count: pending.length },
    { id: "manage", label: "Quản lý chiến dịch" },
    { id: "roles", label: "Phân quyền" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <TxOverlay show={txLoading} message={txMsg} />
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-xl">
          🛡️
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-800">
            Super Admin Panel
          </h1>
          <p className="text-xs text-slate-400">
            Quản lý toàn bộ hệ thống gây quỹ UEH
          </p>
        </div>
      </div>

      <div className="flex bg-white border border-slate-200 rounded-xl p-1 gap-1 mb-6 w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${tab === t.id ? "bg-teal-700 text-white" : "text-slate-500 hover:text-slate-700"}`}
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
              <div className="text-5xl mb-4">✅</div>
              <p className="font-semibold">Không có chiến dịch nào chờ duyệt</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pending.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                >
                  <img
                    src={c.image}
                    alt={c.title}
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-5">
                    <p className="text-xs text-orange-500 font-semibold mb-1">
                      {c.clb}
                    </p>
                    <h3 className="font-bold text-slate-800 mb-2">{c.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3 line-clamp-2">
                      {c.description}
                    </p>
                    <div className="flex gap-2 text-xs text-slate-500 mb-4">
                      <span className="bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg">
                        🎯 {c.goal} ETH
                      </span>
                      <span className="bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg">
                        📅 {c.deadline}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          doAction(
                            "Đang duyệt chiến dịch...",
                            `Đã duyệt: ${c.title}`,
                          )
                        }
                        className="flex-1 bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold py-2.5 rounded-xl transition-all active:scale-95"
                      >
                        ✓ Duyệt
                      </button>
                      <button
                        onClick={() =>
                          doAction("Đang từ chối...", `Đã từ chối: ${c.title}`)
                        }
                        className="flex-1 border border-red-200 text-red-600 text-xs font-bold py-2.5 rounded-xl hover:bg-red-50 transition-all active:scale-95"
                      >
                        ✕ Từ chối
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
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên chiến dịch hoặc CLB..."
              className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {[
                    "#",
                    "Tên chiến dịch",
                    "CLB",
                    "Trạng thái",
                    "Raised",
                    "Mục tiêu",
                    "Hành động",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap"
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
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      #{c.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 max-w-xs truncate">
                      {c.title}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {c.clb}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 font-semibold text-teal-700">
                      {c.raised} ETH
                    </td>
                    <td className="px-4 py-3 text-slate-500">{c.goal} ETH</td>
                    <td className="px-4 py-3">
                      {c.status === "ACTIVE" && (
                        <button
                          onClick={() =>
                            doAction(
                              "Đang tạm dừng...",
                              `Đã tạm dừng: ${c.title}`,
                            )
                          }
                          className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-all active:scale-95"
                        >
                          ⏸ Tạm dừng
                        </button>
                      )}
                    </td>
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
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <span className="text-teal-600">➕</span> Cấp quyền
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
                    <option value="CLB_ADMIN_ROLE">CLB_ADMIN_ROLE</option>
                    <option value="FACULTY_ADMIN_ROLE">
                      FACULTY_ADMIN_ROLE
                    </option>
                  </select>
                </div>
                <button
                  onClick={grantRole}
                  className="w-full bg-teal-700 hover:bg-teal-600 text-white font-bold py-2.5 rounded-xl text-sm transition-all active:scale-95"
                >
                  Cấp quyền
                </button>
              </div>
            </div>
            <div className="bg-white border border-red-100 rounded-2xl p-6">
              <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <span className="text-red-500">➖</span> Thu hồi quyền
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                    Địa chỉ ví
                  </label>
                  <input
                    placeholder="0x..."
                    className="w-full border border-red-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                    Chọn role
                  </label>
                  <select className="w-full border border-red-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300">
                    <option>CLB_ADMIN_ROLE</option>
                    <option>FACULTY_ADMIN_ROLE</option>
                  </select>
                </div>
                <button
                  onClick={() =>
                    doAction("Đang thu hồi...", "Thu hồi quyền thành công!")
                  }
                  className="w-full border border-red-300 text-red-600 font-bold py-2.5 rounded-xl text-sm hover:bg-red-50 transition-all active:scale-95"
                >
                  Thu hồi quyền
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-700">
                Danh sách phân quyền hiện tại
              </h3>
            </div>
            <div className="divide-y divide-slate-50">
              {roles.map((r, i) => (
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
                  <button
                    onClick={() => revokeRole(r.address)}
                    className="text-red-400 hover:text-red-600 text-xs font-semibold px-2 py-1 hover:bg-red-50 rounded-lg transition-all"
                  >
                    Thu hồi
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ROOT APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [wallet, setWallet] = useState(null);
  const [role, setRole] = useState("student");
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const addToast = (type, msg) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, type, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  };

  const isConnect = page === "connect" || !wallet;

  if (page === "connect" || (!wallet && page !== "home" && page !== "detail")) {
    return (
      <>
        {page === "home" || page === "detail" ? (
          <Navbar page={page} setPage={setPage} wallet={wallet} role={role} />
        ) : null}
        <ConnectPage
          setWallet={setWallet}
          setRole={setRole}
          setPage={setPage}
          addToast={addToast}
        />
        <Toast toasts={toasts} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar page={page} setPage={setPage} wallet={wallet} role={role} />
      {page === "home" && (
        <HomePage
          setPage={setPage}
          setSelectedCampaign={setSelectedCampaign}
          wallet={wallet}
        />
      )}
      {page === "detail" && selectedCampaign && (
        <DetailPage
          campaign={selectedCampaign}
          setPage={setPage}
          wallet={wallet}
          addToast={addToast}
        />
      )}
      {page === "history" && <HistoryPage addToast={addToast} />}
      {page === "admin" && role === "admin" && (
        <AdminPage addToast={addToast} />
      )}
      {page === "superadmin" && role === "superadmin" && (
        <SuperAdminPage addToast={addToast} />
      )}
      {page === "connect" && (
        <ConnectPage
          setWallet={setWallet}
          setRole={setRole}
          setPage={setPage}
          addToast={addToast}
        />
      )}
      <footer className="bg-teal-800 text-white/60 text-center py-6 text-xs mt-12">
        <div className="flex justify-center items-center gap-2 mb-1">
          <div className="bg-white text-teal-800 font-black text-sm px-2 py-0.5 rounded">
            UEH
          </div>
          <span className="text-white/40">
            University · Blockchain Fundraising Platform
          </span>
        </div>
        <p>
          Unbounded Creativity · Empowered Futures · Holistic Values · Sepolia
          Testnet
        </p>
      </footer>
      <Toast toasts={toasts} />
    </div>
  );
}
