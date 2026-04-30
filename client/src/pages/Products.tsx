import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Loader2, Search, ArrowRight, Plus } from "lucide-react";
import { KeyZoneBrackets } from "@/components/KeyZoneLogo";

const STATUS_LABELS: Record<string, string> = {
  active: "Идэвхтэй",
  inactive: "Идэвхгүй",
  coming_soon: "Тун удахгүй",
};

const getBrandBg = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("chatgpt")) return "linear-gradient(145deg, #10a37f40 0%, #10a37f20 100%)";
  if (n.includes("claude")) return "linear-gradient(145deg, #d4956040 0%, #cc785c20 100%)";
  if (n.includes("gemini")) return "linear-gradient(145deg, #4285F440 0%, #8b5cf620 100%)";
  if (n.includes("grok")) return "linear-gradient(145deg, #1d4ed840 0%, #3b82f620 100%)";
  if (n.includes("netflix")) return "linear-gradient(145deg, #E5091440 0%, #b2071020 100%)";
  if (n.includes("spotify")) return "linear-gradient(145deg, #1DB95440 0%, #17a34920 100%)";
  if (n.includes("apple music")) return "linear-gradient(145deg, #fc3c4440 0%, #e91e6320 100%)";
  if (n.includes("canva")) return "linear-gradient(145deg, #00C4CC40 0%, #7B2FBE20 100%)";
  if (n.includes("figma")) return "linear-gradient(145deg, #F24E1E40 0%, #A259FF20 100%)";
  if (n.includes("adobe")) return "linear-gradient(145deg, #FF000040 0%, #cc000020 100%)";
  if (n.includes("capcut")) return "linear-gradient(145deg, #ffffff15 0%, #ffffff08 100%)";
  if (n.includes("microsoft") || n.includes("office")) return "linear-gradient(145deg, #0078D440 0%, #005a9e20 100%)";
  if (n.includes("duolingo")) return "linear-gradient(145deg, #58CC0240 0%, #46a30220 100%)";
  if (n.includes("freepik")) return "linear-gradient(145deg, #1273EB40 0%, #0d5abf20 100%)";
  if (n.includes("envato")) return "linear-gradient(145deg, #82B54140 0%, #6a943320 100%)";
  return "linear-gradient(145deg, #7c3aed30 0%, #E91E8C20 100%)";
};

export default function Products() {
  const { data: products = [], isLoading } = trpc.products.list.useQuery();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.shortDescription?.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  return (
    <div className="min-h-screen bg-[#0a0a1a]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a1a]/95 backdrop-blur-md border-b border-violet-500/20">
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
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-black text-white mb-2">Бүх бүтээгдэхүүн</h1>
        <p className="text-gray-400 mb-8">Premium дижитал бүтээгдэхүүнүүд</p>

        {/* Search */}
        <div className="relative max-w-md mb-8">
          <div className="flex items-center gap-3 bg-[#1a1f3a] border border-violet-500/25 hover:border-violet-500/50 focus-within:border-violet-500/70 px-4 py-3 rounded-xl transition">
            <Search className="w-5 h-5 text-violet-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Бүтээгдэхүүн хайх..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin w-8 h-8 text-violet-400" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg mb-2">Хайлтын үр дүн олдсонгүй</p>
            <p className="text-gray-600 text-sm">Өөр түлхүүр үгээр хайж үзнэ үү</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const discountPct = product.originalPriceMnt && product.originalPriceMnt > product.priceMnt
                ? Math.round(((product.originalPriceMnt - product.priceMnt) / product.originalPriceMnt) * 100)
                : null;
              const isActive = product.status === "active";
              const isComingSoon = product.status === "coming_soon";

              return (
                <Link key={product.id} href={`/product/${product.slug}`}>
                  <div className="group cursor-pointer rounded-2xl overflow-hidden border border-[#1e2448] hover:border-violet-500/50 bg-[#0d1235] hover:bg-[#10163a] transition-all duration-200 hover:shadow-xl hover:shadow-violet-500/10 hover:-translate-y-1 flex flex-col h-full">

                    {/* Top: Image area with brand bg */}
                    <div className="relative flex items-center justify-center py-8 px-6"
                      style={{ background: getBrandBg(product.name), minHeight: "160px" }}
                    >
                      {/* Glow */}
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

                      {/* ОНЦЛОХ badge */}
                      {product.featured === 1 && (
                        <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white"
                          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}
                        >
                          <Plus className="w-2.5 h-2.5" /> ОНЦЛОХ
                        </div>
                      )}

                      {/* Status badge */}
                      <div className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        isActive
                          ? "bg-[#0a2a1a] text-emerald-400 border border-emerald-500/30"
                          : isComingSoon
                          ? "bg-[#0a1a2a] text-blue-400 border border-blue-500/30"
                          : "bg-gray-800/60 text-gray-400 border border-gray-600/30"
                      }`}>
                        {STATUS_LABELS[product.status || "active"]}
                      </div>

                      {/* Discount badge */}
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
        )}
      </div>
    </div>
  );
}
