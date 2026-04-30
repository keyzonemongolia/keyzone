import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { KeyZoneBrackets } from "@/components/KeyZoneLogo";
import {
  Search, User, LogIn, Shield, Zap,
  HeadphonesIcon, Star, ArrowRight, Loader2, ShieldCheck, LogOut, Crown, Plus,
  Bot, Palette, Play, LayoutGrid, BookOpen
} from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import Footer from "@/components/Footer";

const CATEGORIES = [
  { id: "AI хэрэгсэл", label: "AI хэрэгсэл", icon: Bot, color: "text-violet-400" },
  { id: "Дизайн", label: "Дизайн", icon: Palette, color: "text-pink-400" },
  { id: "Стриминг", label: "Стриминг", icon: Play, color: "text-red-400" },
  { id: "Оффис", label: "Оффис", icon: LayoutGrid, color: "text-blue-400" },
  { id: "Сургалт", label: "Сургалт", icon: BookOpen, color: "text-green-400" },
];

const STATUS_FILTERS = [
  { id: null, label: "Бүгд" },
  { id: "active", label: "Идэвхтэй" },
  { id: "inactive", label: "Идэвхгүй" },
  { id: "coming_soon", label: "Тун удахгүй" },
];

const STATUS_LABELS: Record<string, string> = {
  active: "Идэвхтэй",
  inactive: "Идэвхгүй",
  coming_soon: "Тун удахгүй",
};

const TESTIMONIALS = [
  { name: "Б. Батбаяр", text: "ChatGPT Plus-ыг маш хурдан идэвхжүүлж өгсөн. 2 цагийн дотор бүгд бэлэн болсон. Маш сайн үйлчилгээ!", rating: 5, product: "ChatGPT Plus" },
  { name: "Д. Сарангэрэл", text: "Найдвартай, аюулгүй. Анх итгэлгүй байсан ч одоо 3 дахь сараа ашиглаж байна. Маш их баярлалаа!", rating: 5, product: "ChatGPT Plus" },
  { name: "Г. Тэмүүлэн", text: "Хариу хурдан, үйлчилгээ тэргүүн зэрэг. Бусад бүтээгдэхүүнүүд нээгдэхийг хүлээж байна!", rating: 5, product: "ChatGPT Plus" },
  { name: "О. Мөнхжин", text: "Миний хамгийн дуртай дижитал дэлгүүр. Бүх процесс маш энгийн, ойлгомжтой.", rating: 5, product: "ChatGPT Plus" },
];

export default function Home() {
  const { user, loading: authLoading, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);

  const { data: allProducts = [], isLoading } = trpc.products.list.useQuery();

  const featuredProduct = useMemo(() => allProducts.find((p) => p.featured === 1) || null, [allProducts]);

  const filteredProducts = useMemo(() => {
    let filtered = allProducts;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(q) || p.shortDescription?.toLowerCase().includes(q)
      );
    }
    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }
    if (selectedStatus) {
      filtered = filtered.filter((p) => p.status === selectedStatus);
    }
    return filtered.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  }, [allProducts, searchQuery, selectedCategory, selectedStatus]);

  return (
    <div className="min-h-screen bg-[#0a0e27] relative overflow-x-hidden">
      {/* ===== FULL PAGE HOLOGRAPHIC BACKGROUND ===== */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true" style={{zIndex:0}}>
        <div className="absolute top-[-10%] left-[5%] w-[700px] h-[700px] rounded-full opacity-[0.13] blur-[140px] animate-holo-1" style={{ background: "radial-gradient(circle, #7B1FA2, #E91E8C, #2196F3)" }} />
        <div className="absolute top-[30%] right-[0%] w-[500px] h-[500px] rounded-full opacity-[0.10] blur-[120px] animate-holo-2" style={{ background: "radial-gradient(circle, #00BCD4, #7B1FA2, #FF5722)" }} />
        <div className="absolute bottom-[10%] left-[20%] w-[800px] h-[400px] rounded-full opacity-[0.08] blur-[160px] animate-holo-3" style={{ background: "radial-gradient(circle, #E91E8C, #2196F3, #4CAF50)" }} />
        <div className="absolute top-[60%] left-[-5%] w-[400px] h-[400px] rounded-full opacity-[0.07] blur-[100px] animate-holo-1" style={{ background: "radial-gradient(circle, #FF5722, #7B1FA2)" }} />
        <div className="absolute inset-0 opacity-[0.03]" style={{ background: "repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.04) 2px, rgba(255,255,255,0.04) 4px)" }} />
      </div>
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-50 bg-[#0a0e27]/95 backdrop-blur-md border-b border-violet-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <Link href="/">
            <span className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition">
              <KeyZoneBrackets height={36} />
              <span className="text-xl font-bold text-white">Key<span style={{
                background: "linear-gradient(135deg, #7B1FA2 0%, #E91E8C 60%, #FF5722 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>Zone</span></span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/faq">
              <span className="text-gray-400 hover:text-violet-300 text-sm font-medium transition cursor-pointer">Тусламж</span>
            </Link>
            <Link href="/contact">
              <span className="text-gray-400 hover:text-violet-300 text-sm font-medium transition cursor-pointer">Холбоо барих</span>
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <NotificationBell />
            {authLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
            ) : user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-violet-500/30 hover:border-violet-400/60 transition bg-violet-500/5">
                  <div className="w-7 h-7 rounded-full bg-violet-500/20 flex items-center justify-center">
                    <span className="text-violet-300 font-bold text-xs">{(user.name || "U")[0].toUpperCase()}</span>
                  </div>
                  <span className="text-sm text-white hidden sm:inline max-w-[120px] truncate">{user.name || "Бүртгэл"}</span>
                  {user.role === "admin" && (
                    <span className="hidden sm:inline text-[10px] bg-violet-500 text-white px-1.5 py-0.5 rounded font-bold">ADMIN</span>
                  )}
                </button>
                <div className="absolute right-0 top-full mt-1 w-48 bg-[#0d1235] border border-violet-500/20 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <div className="px-4 py-3 border-b border-violet-500/10">
                    <p className="text-white text-sm font-semibold truncate">{user.name || "Хэрэглэгч"}</p>
                    <p className="text-gray-500 text-xs truncate">{user.email || ""}</p>
                  </div>
                  <Link href="/account">
                    <span className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:text-violet-400 hover:bg-violet-500/5 transition cursor-pointer">
                      <User className="w-4 h-4" /> Миний бүртгэл
                    </span>
                  </Link>
                  {user.role === "admin" && (
                    <Link href="/admin">
                      <span className="flex items-center gap-2 px-4 py-2.5 text-sm text-violet-400 hover:bg-violet-500/5 transition cursor-pointer font-semibold">
                        <ShieldCheck className="w-4 h-4" /> Админ панел
                      </span>
                    </Link>
                  )}
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition border-t border-violet-500/10"
                  >
                    <LogOut className="w-4 h-4" /> Гарах
                  </button>
                </div>
              </div>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="sm" className="bg-violet-600 text-white hover:bg-violet-500 font-bold text-xs">
                  <LogIn className="w-3.5 h-3.5 mr-1.5" /> Нэвтрэх
                </Button>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* ===== HERO ===== */}
      <section className="relative pt-14 pb-6" style={{zIndex:1}}>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/5 mb-5">
            <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            <span className="text-xs text-violet-300 font-medium">Хурдан. Найдвартай. Баталгаатай.</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-4 leading-tight">
            Premium{" "}
            <span style={{
              background: "linear-gradient(135deg, #2196F3 0%, #7B1FA2 40%, #E91E8C 70%, #FF5722 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>Дижитал</span>{" "}
            Бүтээгдэхүүн
          </h1>
          <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto">
            ChatGPT Plus, Netflix, Spotify, Adobe, Figma болон 15+ үйлчилгээ. Хурдан, хямд, найдвартай.
          </p>

          {/* Search */}
          <div className="relative max-w-xl mx-auto mb-5">
            <div className="flex items-center gap-3 bg-[#1a1f3a] border border-violet-500/25 hover:border-violet-500/50 focus-within:border-violet-500/70 px-4 py-3 rounded-xl transition">
              <Search className="w-5 h-5 text-violet-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="ChatGPT, Netflix, Spotify хайх..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
              />
            </div>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap justify-center gap-2 mb-3">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                !selectedCategory
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                  : "bg-[#1a1f3a] text-gray-400 hover:text-white border border-gray-700/50 hover:border-violet-500/40"
              }`}
            >
              Бүгд
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                  selectedCategory === cat.id
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                    : "bg-[#1a1f3a] text-gray-400 hover:text-white border border-gray-700/50 hover:border-violet-500/40"
                }`}
              >
                <cat.icon className={`w-3.5 h-3.5 ${selectedCategory === cat.id ? "text-white" : cat.color}`} />
                {cat.label}
              </button>
            ))}
          </div>

          {/* Status filters */}
          <div className="flex flex-wrap justify-center gap-2">
            {STATUS_FILTERS.map((sf) => (
              <button
                key={String(sf.id)}
                onClick={() => setSelectedStatus(sf.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition ${
                  selectedStatus === sf.id
                    ? sf.id === "active"
                      ? "bg-violet-500/30 text-violet-300 border border-violet-400/50"
                      : sf.id === "coming_soon"
                      ? "bg-blue-500/20 text-blue-300 border border-blue-400/40"
                      : sf.id === "inactive"
                      ? "bg-gray-600/30 text-gray-300 border border-gray-500/40"
                      : "bg-violet-600 text-white border border-violet-500"
                    : "text-gray-500 hover:text-gray-300 border border-gray-700/50 hover:border-gray-600"
                }`}
              >
                {sf.id !== null && (
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    sf.id === "active" ? "bg-violet-400" :
                    sf.id === "coming_soon" ? "bg-blue-400" :
                    "bg-gray-500"
                  }`} />
                )}
                {sf.label}
              </button>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* ===== FEATURED — Single Premium Card ===== */}
      {featuredProduct && !searchQuery && !selectedCategory && !selectedStatus && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-2 mb-4">
            <Crown className="w-5 h-5 text-yellow-400" />
            <h2 className="text-xl font-bold text-white">Онцлох бүтээгдэхүүн</h2>
          </div>

          <Link href={`/product/${featuredProduct.slug}`}>
            <div className="relative rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300 hover:-translate-y-0.5"
              style={{ background: "linear-gradient(135deg, #0d1235 0%, #1a1040 50%, #0d1235 100%)" }}
            >
              {/* Gradient border */}
              <div className="absolute inset-0 rounded-2xl pointer-events-none z-0"
                style={{
                  padding: "1.5px",
                  background: "linear-gradient(135deg, #2196F3 0%, #7B1FA2 30%, #E91E8C 65%, #FF5722 85%, #FFC107 100%)",
                  WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                  WebkitMaskComposite: "xor",
                  maskComposite: "exclude",
                }}
              />
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ boxShadow: "0 0 60px rgba(123,31,162,0.25), 0 0 120px rgba(233,30,140,0.1)" }}
              />

              <div className="relative z-10 flex flex-col md:flex-row items-stretch">
                {/* Left: Image */}
                <div className="md:w-72 flex-shrink-0 flex items-center justify-center py-10 px-8 relative"
                  style={{ background: "linear-gradient(145deg, #0a0e27 0%, #1a1040 100%)", borderRight: "1px solid rgba(123,31,162,0.2)" }}
                >
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-40 h-40 rounded-full blur-3xl opacity-30"
                      style={{ background: "radial-gradient(circle, #7B1FA2 0%, #E91E8C 100%)" }}
                    />
                  </div>
                  {featuredProduct.imageUrl ? (
                    <img src={featuredProduct.imageUrl} alt={featuredProduct.name}
                      className="relative w-32 h-32 object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="relative text-7xl font-black text-violet-400/40">{featuredProduct.name.charAt(0)}</span>
                  )}
                  {featuredProduct.originalPriceMnt && featuredProduct.originalPriceMnt > featuredProduct.priceMnt && (
                    <div className="absolute top-4 left-4 px-2.5 py-1 rounded-lg text-xs font-black text-white"
                      style={{ background: "linear-gradient(135deg, #E91E8C 0%, #FF5722 100%)" }}
                    >
                      -{Math.round(((featuredProduct.originalPriceMnt - featuredProduct.priceMnt) / featuredProduct.originalPriceMnt) * 100)}%
                    </div>
                  )}
                </div>

                {/* Right: Info */}
                <div className="flex-1 p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white"
                        style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}
                      >
                        <Crown className="w-3 h-3" /> ОНЦЛОХ
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-500/15 text-violet-300 border border-violet-500/30">
                        ✓ Идэвхтэй
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                        ⚡ Шууд идэвхжинэ
                      </span>
                    </div>
                    <h3 className="text-3xl font-black text-white mb-2 group-hover:text-violet-200 transition">{featuredProduct.name}</h3>
                    <p className="text-gray-400 text-sm mb-5 max-w-lg">{featuredProduct.shortDescription}</p>
                    <div className="grid grid-cols-2 gap-2 mb-6">
                      {["GPT-4o хандалт", "DALL-E зураг үүсгэлт", "Хязгааргүй хэрэглээ", "Хамгийн сүүлийн загвар"].map((feat, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
                          <div className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                          {feat}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-baseline gap-3">
                      {featuredProduct.originalPriceMnt && featuredProduct.originalPriceMnt > featuredProduct.priceMnt && (
                        <span className="text-lg font-medium text-red-400/80 line-through">{featuredProduct.originalPriceMnt.toLocaleString()}₮</span>
                      )}
                      <span className="text-4xl font-black"
                        style={{ background: "linear-gradient(135deg, #a855f7 0%, #E91E8C 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
                      >
                        {featuredProduct.priceMnt?.toLocaleString()}₮
                      </span>
                      <span className="text-sm text-gray-500">/ сар</span>
                    </div>
                    <span className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all group-hover:shadow-lg group-hover:shadow-violet-500/30 group-hover:scale-105"
                      style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}
                    >
                      Одоо захиалах <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* ===== ALL PRODUCTS — Vertical Cards (reference image style) ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-14">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">
            {selectedCategory || selectedStatus ? (
              <>{selectedCategory || ""}{selectedCategory && selectedStatus ? " · " : ""}{selectedStatus ? STATUS_LABELS[selectedStatus] : ""}</>
            ) : "Бүх бүтээгдэхүүн"}
            <span className="text-sm text-gray-600 font-normal ml-2">({filteredProducts.length})</span>
          </h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin w-8 h-8 text-violet-400" />
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const discountPct = product.originalPriceMnt && product.originalPriceMnt > product.priceMnt
                ? Math.round(((product.originalPriceMnt - product.priceMnt) / product.originalPriceMnt) * 100)
                : null;
              const isActive = product.status === "active";
              const isComingSoon = product.status === "coming_soon";

              // Brand-specific gradient backgrounds using each app's official brand color
              const getBrandBg = (name: string) => {
                const n = name.toLowerCase();
                // ChatGPT — teal green
                if (n.includes("chatgpt")) return "linear-gradient(145deg, #10a37f40 0%, #10a37f20 100%)";
                // Claude — warm orange-brown
                if (n.includes("claude")) return "linear-gradient(145deg, #d4956040 0%, #cc785c20 100%)";
                // Gemini — Google blue to purple
                if (n.includes("gemini")) return "linear-gradient(145deg, #4285F440 0%, #8b5cf620 100%)";
                // Grok / xAI — dark slate blue
                if (n.includes("grok")) return "linear-gradient(145deg, #1d4ed840 0%, #3b82f620 100%)";
                // Netflix — red
                if (n.includes("netflix")) return "linear-gradient(145deg, #E5091440 0%, #b2071020 100%)";
                // Spotify — green
                if (n.includes("spotify")) return "linear-gradient(145deg, #1DB95440 0%, #17a34920 100%)";
                // Apple Music — pink-red
                if (n.includes("apple music")) return "linear-gradient(145deg, #fc3c4440 0%, #e91e6320 100%)";
                // Canva — cyan to purple
                if (n.includes("canva")) return "linear-gradient(145deg, #00C4CC40 0%, #7B2FBE20 100%)";
                // Figma — multi-color
                if (n.includes("figma")) return "linear-gradient(145deg, #F24E1E40 0%, #A259FF20 100%)";
                // Adobe — red
                if (n.includes("adobe")) return "linear-gradient(145deg, #FF000040 0%, #cc000020 100%)";
                // CapCut — black/dark
                if (n.includes("capcut")) return "linear-gradient(145deg, #ffffff15 0%, #ffffff08 100%)";
                // Microsoft / Office — blue
                if (n.includes("microsoft") || n.includes("office")) return "linear-gradient(145deg, #0078D440 0%, #005a9e20 100%)";
                // Duolingo — green
                if (n.includes("duolingo")) return "linear-gradient(145deg, #58CC0240 0%, #46a30220 100%)";
                // Freepik — blue
                if (n.includes("freepik")) return "linear-gradient(145deg, #1273EB40 0%, #0d5abf20 100%)";
                // Envato — green
                if (n.includes("envato")) return "linear-gradient(145deg, #82B54140 0%, #6a943320 100%)";
                // Default — violet/pink
                return "linear-gradient(145deg, #7c3aed30 0%, #E91E8C20 100%)";
              };

              return (
                <Link key={product.id} href={`/product/${product.slug}`}>
                  <div className="group cursor-pointer rounded-2xl overflow-hidden border border-[#1e2448] hover:border-violet-500/50 bg-[#0d1235] hover:bg-[#10163a] transition-all duration-200 hover:shadow-xl hover:shadow-violet-500/10 hover:-translate-y-1 flex flex-col h-full">

                    {/* Top: Image area */}
                    <div className="relative flex items-center justify-center py-8 px-6"
                      style={{ background: getBrandBg(product.name), minHeight: "160px" }}
                    >
                      {/* Glow behind image */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-24 h-24 rounded-full blur-2xl opacity-30"
                          style={{ background: "radial-gradient(circle, #7c3aed 0%, #E91E8C 100%)" }}
                        />
                      </div>

                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="relative w-20 h-20 object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-lg"
                        />
                      ) : (
                        <span className="relative text-5xl font-black text-gray-700 group-hover:text-violet-500/40 transition">{product.name.charAt(0)}</span>
                      )}

                      {/* ОНЦЛОХ badge — top left */}
                      {product.featured === 1 && (
                        <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white"
                          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}
                        >
                          <Plus className="w-2.5 h-2.5" /> ОНЦЛОХ
                        </div>
                      )}

                      {/* Status badge — top right */}
                      <div className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        isActive
                          ? "bg-[#0a2a1a] text-emerald-400 border border-emerald-500/30"
                          : isComingSoon
                          ? "bg-[#0a1a2a] text-blue-400 border border-blue-500/30"
                          : "bg-gray-800/60 text-gray-400 border border-gray-600/30"
                      }`}>
                        {STATUS_LABELS[product.status || "active"]}
                      </div>

                      {/* Discount badge — below ОНЦЛОХ or top-left if no featured */}
                      {discountPct && (
                        <div className="absolute left-3 px-2 py-0.5 rounded text-[11px] font-black text-white"
                          style={{
                            top: product.featured === 1 ? "2.4rem" : "3rem",
                            background: "linear-gradient(135deg, #E91E8C 0%, #FF5722 100%)"
                          }}
                        >
                          -{discountPct}%
                        </div>
                      )}
                    </div>

                    {/* Bottom: Info area */}
                    <div className="flex-1 flex flex-col px-5 py-4 border-t border-[#1e2448]">
                      <h3 className="text-base font-bold text-white mb-1 group-hover:text-violet-200 transition leading-tight">{product.name}</h3>
                      <p className="text-xs text-gray-500 mb-4 line-clamp-2 flex-1">{product.shortDescription}</p>

                      <div className="flex items-end justify-between gap-2">
                        <div>
                          {product.originalPriceMnt && product.originalPriceMnt > product.priceMnt && (
                            <p className="text-xs text-red-400/70 line-through font-medium leading-none mb-0.5">{product.originalPriceMnt.toLocaleString()}₮</p>
                          )}
                          <div className="flex items-baseline gap-1">
                            <span className="text-xl font-black text-violet-400">{product.priceMnt?.toLocaleString()}₮</span>
                            <span className="text-[10px] text-gray-600">/ сар</span>
                          </div>
                        </div>

                        {isActive ? (
                          <span className="flex items-center gap-1.5 text-xs font-bold text-white px-4 py-2 rounded-xl transition-all group-hover:shadow-md group-hover:shadow-violet-500/30 flex-shrink-0"
                            style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}
                          >
                            Захиалах <ArrowRight className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-blue-400/80 px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 flex-shrink-0">
                            Удахгүй
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg mb-2">Хайлтын үр дүн олдсонгүй</p>
            <p className="text-gray-600 text-sm">Өөр түлхүүр үгээр хайж үзнэ үү</p>
          </div>
        )}
      </section>

      {/* ===== WHY CHOOSE US ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="text-2xl font-bold text-white mb-8 text-center">
          Яагаад{" "}
          <span style={{ background: "linear-gradient(135deg, #7B1FA2 0%, #E91E8C 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>KeyZone</span>?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { title: "Шууд идэвхжүүлэлт", desc: "Захиалга баталгаажсаны дараа 5-15 минутанд идэвхжүүлнэ", icon: Zap, color: "text-violet-400", bg: "bg-violet-500/10 border border-violet-500/20" },
            { title: "Асуудал шийдвэрлэнэ", desc: "Идэвхжүүлэлт амжилтгүй болвол дахин оролдох эсвэл буцаан олголт хийнэ", icon: Shield, color: "text-blue-400", bg: "bg-blue-500/10 border border-blue-500/20" },
            { title: "24/7 Тусламж", desc: "Чат, утас, имэйлээр үргэлж туслах бэлэн", icon: HeadphonesIcon, color: "text-pink-400", bg: "bg-pink-500/10 border border-pink-500/20" },
          ].map((item, idx) => (
            <div key={idx} className="rounded-xl p-6 bg-[#0d1235] border border-gray-800/60 text-center hover:border-violet-500/25 transition">
              <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center mx-auto mb-4`}>
                <item.icon className={`w-6 h-6 ${item.color}`} />
              </div>
              <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="text-2xl font-bold text-white mb-8 text-center">
          Хэрэглэгчдийн{" "}
          <span style={{ background: "linear-gradient(135deg, #7B1FA2 0%, #E91E8C 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>сэтгэгдэл</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TESTIMONIALS.map((t, idx) => (
            <div key={idx} className="rounded-xl p-5 bg-[#0d1235] border border-gray-800/60 hover:border-violet-500/25 transition">
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-sm text-gray-400 mb-4 leading-relaxed">"{t.text}"</p>
              <div className="flex items-center gap-2 pt-3 border-t border-gray-800/60">
                <div className="w-7 h-7 rounded-full bg-violet-500/15 flex items-center justify-center">
                  <span className="text-xs font-bold text-violet-300">{t.name.charAt(0)}</span>
                </div>
                <div>
                  <p className="text-xs font-medium text-white">{t.name}</p>
                  <p className="text-[10px] text-gray-600">{t.product}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-2xl p-10 bg-[#0d1235] border border-violet-500/20 text-center relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-64 h-64 rounded-full opacity-8 blur-3xl"
              style={{ background: "radial-gradient(circle, #7c3aed 0%, #E91E8C 100%)" }}
            />
          </div>
          <h2 className="text-3xl font-bold text-white mb-3 relative">Эхлэхэд бэлэн үү?</h2>
          <p className="text-gray-400 mb-8 relative">Хүссэн бүтээгдэхүүнээ сонгоод захиалга өгөөрэй</p>
          <div className="flex justify-center gap-3 relative">
            <Link href="/faq">
              <Button variant="outline" className="border-gray-700 text-gray-300 hover:border-violet-500/50 hover:text-violet-400 bg-transparent">
                Тусламж
              </Button>
            </Link>
            <Link href="/contact">
              <Button className="font-bold text-white" style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}>
                Холбоо барих
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <Footer />
    </div>
  );
}
