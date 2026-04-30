import { useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { ArrowLeft, MessageCircle, Check, Clock, Shield, ChevronDown, Zap, Star, ShoppingCart, Tag } from "lucide-react";
import Footer from "@/components/Footer";

const DURATION_OPTIONS = [
  { months: 1, label: "1 сар", discount: 0, badge: null },
  { months: 3, label: "3 сар", discount: 10, badge: "-10%" },
  { months: 6, label: "6 сар", discount: 20, badge: "-20%" },
  { months: 12, label: "12 сар", discount: 30, badge: "-30%" },
];

export default function ProductDetail() {
  const [, params] = useRoute("/product/:slug");
  const [, setLocation] = useLocation();
  const slug = (params?.slug as string) || "";

  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({ slug }, { enabled: !!slug });
  const { isAuthenticated } = useAuth();

  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [selectedMonths, setSelectedMonths] = useState(1);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
          <p className="text-gray-400 text-sm">Ачааллаж байна...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl font-bold mb-2">Бүтээгдэхүүн олдсонгүй</p>
          <Link href="/"><span className="text-violet-400 hover:underline cursor-pointer">Нүүр хуудас руу буцах</span></Link>
        </div>
      </div>
    );
  }

  const statusLabels: Record<string, string> = {
    active: "Идэвхтэй",
    inactive: "Идэвхгүй",
    coming_soon: "Тун удахгүй",
  };

  const isActive = product.status === "active";

  const getBrandBg = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("chatgpt")) return { from: "#10a37f", to: "#0d7a5f" };
    if (n.includes("claude")) return { from: "#d49560", to: "#cc785c" };
    if (n.includes("gemini")) return { from: "#4285F4", to: "#8b5cf6" };
    if (n.includes("grok")) return { from: "#1d4ed8", to: "#3b82f6" };
    if (n.includes("netflix")) return { from: "#E50914", to: "#b20710" };
    if (n.includes("spotify")) return { from: "#1DB954", to: "#17a349" };
    if (n.includes("apple music")) return { from: "#fc3c44", to: "#e91e63" };
    if (n.includes("canva")) return { from: "#00C4CC", to: "#7B2FBE" };
    if (n.includes("figma")) return { from: "#F24E1E", to: "#A259FF" };
    if (n.includes("adobe")) return { from: "#FF0000", to: "#cc0000" };
    if (n.includes("microsoft") || n.includes("office")) return { from: "#0078D4", to: "#005a9e" };
    if (n.includes("duolingo")) return { from: "#58CC02", to: "#46a302" };
    if (n.includes("freepik")) return { from: "#1273EB", to: "#0d5abf" };
    if (n.includes("envato")) return { from: "#82B541", to: "#6a9433" };
    return { from: "#7c3aed", to: "#E91E8C" };
  };

  // Price calculation based on selected duration
  const selectedOption = DURATION_OPTIONS.find((o) => o.months === selectedMonths) || DURATION_OPTIONS[0];
  const basePrice = product.priceMnt || 0;
  const discountedMonthlyPrice = Math.round(basePrice * (1 - selectedOption.discount / 100));
  const totalPrice = discountedMonthlyPrice * selectedMonths;
  const originalTotal = basePrice * selectedMonths;
  const savedAmount = originalTotal - totalPrice;

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    if (product) {
      setLocation(`/checkout/${product.slug}?months=${selectedMonths}`);
    }
  };

  const faqItems = [
    {
      question: "Яаж авах вэ?",
      answer: "Бүтээгдэхүүнээ сонгоод, захиалгаа илгээнэ. Төлбөр хийсний дараа идэвхжүүлнэ.",
    },
    {
      question: "Хэр хугацаанд идэвхжих вэ?",
      answer: "Ихэвчлэн 5-15 минутанд идэвхжинэ. 30 минут хүлээд болоогүй бол бидэнтэй холбогдоно уу.",
    },
    {
      question: "Өөрийн аккаунт дээр идэвхжих үү?",
      answer: "Тийм, өөрийн аккаунт дээр идэвхжүүлнэ. Бид хүртэхгүй.",
    },
    {
      question: "Баталгаа байгаа юу?",
      answer: "Тийм. Идэвхжүүлэлт амжилтгүй болвол дахин оролдох эсвэл буцаан олголт хийнэ.",
    },
  ];

  const discountPct = product.originalPriceMnt && product.originalPriceMnt > (product.priceMnt || 0)
    ? Math.round(((product.originalPriceMnt - (product.priceMnt || 0)) / product.originalPriceMnt) * 100)
    : null;

  const brand = getBrandBg(product.name);

  return (
    <div className="min-h-screen bg-[#0a0e27] relative overflow-x-hidden">
      {/* Full page holographic background */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true" style={{ zIndex: 0 }}>
        <div className="absolute top-[-10%] left-[5%] w-[700px] h-[700px] rounded-full opacity-[0.10] blur-[140px] animate-holo-1"
          style={{ background: `radial-gradient(circle, ${brand.from}60, #7B1FA2, #2196F3)` }} />
        <div className="absolute top-[40%] right-[0%] w-[500px] h-[500px] rounded-full opacity-[0.07] blur-[120px] animate-holo-2"
          style={{ background: `radial-gradient(circle, ${brand.to}50, #E91E8C, #7c3aed)` }} />
        <div className="absolute bottom-[5%] left-[20%] w-[600px] h-[300px] rounded-full opacity-[0.06] blur-[160px] animate-holo-3"
          style={{ background: "radial-gradient(circle, #E91E8C, #2196F3)" }} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0e27]/90 backdrop-blur-xl border-b border-violet-500/20" style={{ zIndex: 50 }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/">
            <button className="flex items-center gap-2 text-gray-400 hover:text-violet-300 transition group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Буцах</span>
            </button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: brand.from }} />
            <span className="text-sm font-semibold text-white">{product.name}</span>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <div className="relative" style={{ zIndex: 1 }}>
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">

            {/* Left: Product Visual */}
            <div className="lg:col-span-2">
              {/* Main image card */}
              <div className="relative rounded-3xl overflow-hidden mb-4 group"
                style={{
                  background: `linear-gradient(145deg, ${brand.from}25 0%, ${brand.to}15 100%)`,
                  border: `1px solid ${brand.from}40`,
                  boxShadow: `0 0 60px ${brand.from}20, 0 0 120px ${brand.from}10`,
                }}
              >
                {/* Glow orb */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-64 h-64 rounded-full opacity-20 blur-3xl transition-opacity group-hover:opacity-30"
                    style={{ background: `radial-gradient(circle, ${brand.from}, ${brand.to})` }} />
                </div>
                {/* Grid pattern */}
                <div className="absolute inset-0 opacity-[0.04]"
                  style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

                <div className="relative flex items-center justify-center py-16 px-8">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name}
                      className="w-40 h-40 object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <span className="text-9xl font-black" style={{
                      background: `linear-gradient(135deg, ${brand.from}, ${brand.to})`,
                      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                    }}>{product.name.charAt(0)}</span>
                  )}
                </div>

                {/* Status badge */}
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    isActive ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
                    product.status === "coming_soon" ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" :
                    "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                  }`}>
                    {isActive && <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />}
                    {statusLabels[product.status || "active"]}
                  </span>
                </div>

                {discountPct && (
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full text-xs font-black bg-red-500 text-white shadow-lg shadow-red-500/30">
                      -{discountPct}%
                    </span>
                  </div>
                )}
              </div>

              {/* Trust badges */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Shield, label: "Аюулгүй төлбөр", color: "text-violet-400" },
                  { icon: Zap, label: "5-15 мин идэвхжинэ", color: "text-yellow-400" },
                  { icon: Check, label: "Өөрийн аккаунт", color: "text-emerald-400" },
                  { icon: Star, label: "24/7 тусламж", color: "text-pink-400" },
                ].map(({ icon: Icon, label, color }) => (
                  <div key={label} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${color}`} />
                    <span className="text-xs text-gray-300 leading-tight">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Details & CTA */}
            <div className="lg:col-span-3 flex flex-col gap-5">
              {/* Title & description */}
              <div>
                <h1 className="text-4xl sm:text-5xl font-black text-white mb-3 leading-tight">{product.name}</h1>
                {product.shortDescription && (
                  <p className="text-gray-400 text-lg leading-relaxed">{product.shortDescription}</p>
                )}
              </div>

              {/* Duration Selector */}
              <div className="rounded-2xl p-5 bg-white/[0.03] border border-white/[0.06]">
                <p className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-violet-400" />
                  Хугацаа сонгох
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {DURATION_OPTIONS.map((option) => {
                    const isSelected = selectedMonths === option.months;
                    return (
                      <button
                        key={option.months}
                        onClick={() => setSelectedMonths(option.months)}
                        className="relative flex flex-col items-center justify-center py-3 px-2 rounded-xl font-semibold text-sm transition-all duration-200 border"
                        style={isSelected ? {
                          background: `linear-gradient(135deg, ${brand.from}30, ${brand.to}20)`,
                          borderColor: brand.from,
                          boxShadow: `0 0 16px ${brand.from}30`,
                          color: "#fff",
                        } : {
                          background: "rgba(255,255,255,0.03)",
                          borderColor: "rgba(255,255,255,0.08)",
                          color: "#9ca3af",
                        }}
                      >
                        {option.badge && (
                          <span
                            className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] font-black px-1.5 py-0.5 rounded-full"
                            style={{ background: brand.from, color: "#fff" }}
                          >
                            {option.badge}
                          </span>
                        )}
                        <span className="font-bold text-base leading-tight">{option.months}</span>
                        <span className="text-[11px] opacity-70 mt-0.5">сар</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price card */}
              <div className="rounded-2xl p-6 relative overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(233,30,140,0.08) 100%)",
                  border: "1px solid rgba(124,58,237,0.25)",
                }}
              >
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20"
                  style={{ background: `radial-gradient(circle, ${brand.from}, transparent)` }} />
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Нийт үнэ</p>
                    {selectedMonths > 1 && (
                      <span className="text-xs text-gray-500 line-through">{originalTotal.toLocaleString()}₮</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-3 mb-2">
                    <span className="text-5xl font-black" style={{
                      background: `linear-gradient(135deg, ${brand.from}, ${brand.to})`,
                      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                    }}>
                      {totalPrice.toLocaleString()}₮
                    </span>
                    {selectedMonths > 1 && (
                      <span className="text-gray-500 text-sm">/ {selectedMonths} сар</span>
                    )}
                    {selectedMonths === 1 && (
                      <span className="text-gray-500 text-sm">/ сар</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedOption.discount > 0 && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                        <Tag className="w-3 h-3 text-emerald-400" />
                        <span className="text-xs font-bold text-emerald-400">{savedAmount.toLocaleString()}₮ хэмнэлт</span>
                      </div>
                    )}
                    {discountPct && selectedMonths === 1 && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20">
                        <span className="text-xs font-bold text-red-400">{discountPct}% хэмнэлттэй</span>
                      </div>
                    )}
                    {selectedMonths > 1 && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20">
                        <span className="text-xs font-semibold text-violet-400">
                          {discountedMonthlyPrice.toLocaleString()}₮ / сар
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* What's included */}
              <div className="rounded-2xl p-5 bg-white/[0.03] border border-white/[0.06]">
                <p className="text-sm font-semibold text-gray-300 mb-3">Яагаад сонгох вэ?</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "Өөрийн аккаунт дээр идэвхжүүлнэ",
                    "Асуудал гарвал шийдвэрлэнэ",
                    "5-15 минутанд идэвхжинэ",
                    "Аюулгүй банкны шилжүүлэг",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2">
                      <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: `linear-gradient(135deg, ${brand.from}50, ${brand.to}50)` }}>
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                      <span className="text-sm text-gray-300">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleBuyNow}
                  disabled={!isActive}
                  className="flex-1 flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl font-black text-white text-lg transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: isActive
                      ? `linear-gradient(135deg, ${brand.from} 0%, ${brand.to} 100%)`
                      : "rgba(100,100,100,0.3)",
                    boxShadow: isActive ? `0 8px 32px ${brand.from}40` : "none",
                  }}
                >
                  <ShoppingCart className="w-5 h-5" />
                  {isActive ? `${selectedMonths} сараар захиалах` : "Тун удахгүй"}
                </button>
                <a href="https://m.me/544644335405808" target="_blank" rel="noopener noreferrer">
                  <button className="w-full sm:w-auto flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-bold text-gray-300 border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] hover:text-white hover:border-violet-500/40 transition-all duration-200">
                    <MessageCircle className="w-5 h-5" />
                    Чатлах
                  </button>
                </a>
              </div>

              {/* Delivery time */}
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4 text-violet-400" />
                <span>Баталгаажсаны дараа <span className="text-violet-300 font-semibold">5-15 минутанд</span> идэвхжинэ</span>
              </div>
            </div>
          </div>
        </section>

        {/* Description Section */}
        {product.description && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="rounded-2xl p-8 bg-white/[0.02] border border-white/[0.06]">
              <h2 className="text-2xl font-bold text-white mb-4">Бүтээгдэхүүний талаар</h2>
              <p className="text-gray-300 leading-relaxed mb-8">{product.description}</p>

              <h3 className="text-lg font-bold text-white mb-4">Яаж ажилладаг вэ?</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { step: "01", text: "Бүтээгдэхүүнээ сонгоод \"Одоо захиалах\" дарна" },
                  { step: "02", text: "Дансны мэдээллийн дагуу төлбөрөө хийнэ" },
                  { step: "03", text: "Идэвхжүүлэлтийн мэдээллийг авна" },
                  { step: "04", text: "Premium эрхээ эдлэнэ!" },
                ].map(({ step, text }) => (
                  <div key={step} className="relative p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] group hover:border-violet-500/30 transition">
                    <div className="text-3xl font-black mb-2 opacity-20" style={{
                      background: `linear-gradient(135deg, ${brand.from}, ${brand.to})`,
                      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                    }}>{step}</div>
                    <p className="text-sm text-gray-300">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FAQ Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
          <h2 className="text-2xl font-bold text-white mb-6">
            Түгээмэл асуулт{" "}
            <span style={{
              background: `linear-gradient(135deg, ${brand.from}, ${brand.to})`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>хариулт</span>
          </h2>
          <div className="space-y-3">
            {faqItems.map((item, idx) => (
              <div key={idx}
                className="rounded-2xl overflow-hidden border transition-all duration-200"
                style={{
                  background: expandedFaq === idx ? "rgba(124,58,237,0.06)" : "rgba(255,255,255,0.02)",
                  borderColor: expandedFaq === idx ? `${brand.from}40` : "rgba(255,255,255,0.06)",
                }}
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left px-6 py-4 gap-4"
                >
                  <h3 className="text-base font-semibold text-white">{item.question}</h3>
                  <ChevronDown
                    className={`w-4 h-4 text-violet-400 flex-shrink-0 transition-transform duration-300 ${expandedFaq === idx ? "rotate-180" : ""}`}
                  />
                </button>
                {expandedFaq === idx && (
                  <div className="px-6 pb-5">
                    <div className="h-px bg-white/[0.06] mb-4" />
                    <p className="text-gray-400 text-sm leading-relaxed">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
