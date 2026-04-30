import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Key, Plus, ChevronDown, ChevronRight, AlertTriangle, CheckCircle2,
  XCircle, Clock, Loader2, Zap, Package, Hash, User, Clipboard, Sparkles, Trash2
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  unused: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  assigned: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  used: "text-gray-400 bg-gray-500/10 border-gray-500/20",
  failed: "text-red-400 bg-red-500/10 border-red-500/20",
};

const STATUS_LABELS: Record<string, string> = {
  unused: "Ашиглаагүй",
  assigned: "Хуваарилсан",
  used: "Ашигласан",
  failed: "Амжилтгүй",
};

const STATUS_ICONS: Record<string, any> = {
  unused: CheckCircle2,
  assigned: Clock,
  used: Zap,
  failed: XCircle,
};

/**
 * Smart parser: extract ORDER ID and CDK tokens from raw Kinguin message.
 * Handles the exact format Kinguin sends:
 *   ORDER ID: 4C10D895029B
 *   CDK:
 *   JTC3-NDGD-7TJR
 *   PA66-LWLD-GXLD
 *   ...
 */
function parseKinguinMessage(text: string): { orderId: string; tokens: string[] } {
  // Extract ORDER ID
  const orderIdMatch = text.match(/ORDER\s+ID[:\s]+([A-Z0-9]{8,20})/i);
  const orderId = orderIdMatch?.[1]?.trim() ?? "";

  // Extract CDK tokens — pattern: XXXX-XXXX-XXXX (4-char groups separated by dashes)
  const tokenPattern = /\b([A-Z0-9]{3,6}-[A-Z0-9]{3,6}-[A-Z0-9]{3,6})\b/g;
  const tokens: string[] = [];
  let match;
  while ((match = tokenPattern.exec(text)) !== null) {
    const t = match[1].trim();
    if (!tokens.includes(t)) tokens.push(t);
  }

  return { orderId, tokens };
}

export default function CdkManager() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  // Form fields
  const [pasteMode, setPasteMode] = useState(true); // smart paste vs manual
  const [rawPaste, setRawPaste] = useState("");
  const [kinguinOrderId, setKinguinOrderId] = useState("");
  const [tokenList, setTokenList] = useState("");
  const [notes, setNotes] = useState("");

  const { data: cdkOrders, isLoading, refetch } = trpc.cdk.listOrders.useQuery();
  const { data: availableData, refetch: refetchAvailable } = trpc.cdk.availableCount.useQuery();
  const { data: tokenData, isLoading: tokensLoading } = trpc.cdk.listTokensWithUsers.useQuery(
    { cdkOrderId: expandedOrderId! },
    { enabled: !!expandedOrderId }
  );

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const deleteOrderMut = trpc.cdk.deleteOrder.useMutation({
    onSuccess: () => {
      toast.success("CDK Order устгагдлаа");
      setConfirmDeleteId(null);
      if (expandedOrderId === confirmDeleteId) setExpandedOrderId(null);
      refetch();
      refetchAvailable();
    },
    onError: (err) => toast.error(err.message),
  });

  const addOrderMut = trpc.cdk.addOrder.useMutation({
    onSuccess: (data) => {
      toast.success(`✅ ${data.tokenCount} токен амжилттай нэмэгдлээ!`);
      setShowAddForm(false);
      setRawPaste("");
      setKinguinOrderId("");
      setTokenList("");
      setNotes("");
      refetch();
      refetchAvailable();
    },
    onError: (err) => toast.error(err.message),
  });

  // Parse smart paste
  const parsed = useMemo(() => {
    if (!rawPaste.trim()) return null;
    return parseKinguinMessage(rawPaste);
  }, [rawPaste]);

  const handleSmartPaste = () => {
    if (!parsed?.orderId || !parsed?.tokens.length) {
      toast.error("ORDER ID эсвэл токен илрүүлэгдсэнгүй. Kinguin мессежийг бүтнээр нь paste хийнэ үү.");
      return;
    }
    addOrderMut.mutate({
      kinguinOrderId: parsed.orderId,
      tokenList: parsed.tokens.join("\n"),
      notes,
    });
  };

  const handleManualAdd = () => {
    if (!kinguinOrderId.trim() || !tokenList.trim()) {
      toast.error("Order дугаар болон токен оруулна уу");
      return;
    }
    addOrderMut.mutate({ kinguinOrderId: kinguinOrderId.trim(), tokenList, notes });
  };

  const available = availableData?.count ?? 0;
  const isLowStock = available > 0 && available < 5;
  const isEmpty = available === 0 && (cdkOrders?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Key className="w-5 h-5 text-violet-400" />
            CDK Токен Менежмент
          </h2>
          <p className="text-sm text-gray-400 mt-1">Зөвхөн ChatGPT Plus захиалгуудад ашиглагдана</p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 text-white font-semibold"
          style={{ background: "linear-gradient(135deg, #7c3aed, #E91E8C)" }}
        >
          <Plus className="w-4 h-4" />
          Шинэ Order нэмэх
        </Button>
      </div>

      {/* Alerts */}
      {isEmpty && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
          <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-300">🚨 Токен бүрэн дууссан!</p>
            <p className="text-sm text-red-200/80 mt-0.5">
              Ашиглах CDK токен байхгүй. Шинэ Kinguin order авч нэмнэ үү.
            </p>
          </div>
        </div>
      )}
      {isLowStock && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-300">⚠️ Токен бага байна!</p>
            <p className="text-sm text-amber-200/80 mt-0.5">
              Одоо <strong>{available}</strong> токен үлдсэн. Kinguin-ээс шинэ CDK order авна уу.
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.06] flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">{available}</p>
            <p className="text-xs text-gray-400">Ашиглагдаагүй токен</p>
          </div>
        </div>
        <div className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.06] flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
            <Package className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">{cdkOrders?.length ?? 0}</p>
            <p className="text-xs text-gray-400">Нийт CDK Order</p>
          </div>
        </div>
        <div className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.06] flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <Zap className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">
              {cdkOrders?.reduce((s, o) => s + o.usedCount, 0) ?? 0}
            </p>
            <p className="text-xs text-gray-400">Нийт ашигласан</p>
          </div>
        </div>
      </div>

      {/* Add Order Form */}
      {showAddForm && (
        <div className="rounded-2xl p-6 bg-[#0d1235] border border-violet-500/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-violet-400" />
              Kinguin Order нэмэх
            </h3>
            {/* Mode toggle */}
            <div className="flex gap-1 bg-white/[0.05] rounded-lg p-1">
              <button
                onClick={() => setPasteMode(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  pasteMode ? "bg-violet-600 text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                <Sparkles className="w-3 h-3 inline mr-1" />
                Ухаалаг paste
              </button>
              <button
                onClick={() => setPasteMode(false)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  !pasteMode ? "bg-violet-600 text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                Гараар оруулах
              </button>
            </div>
          </div>

          {pasteMode ? (
            /* ── Smart paste mode ── */
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5 flex items-center gap-2">
                  <Clipboard className="w-4 h-4 text-violet-400" />
                  Kinguin мессежийг бүтнээр нь paste хийнэ үү
                </label>
                <textarea
                  value={rawPaste}
                  onChange={(e) => setRawPaste(e.target.value)}
                  placeholder={`ORDER ID: 4C10D895029B\nNAME: ChatGPT Top-Up...\n\nCDK:\nJTC3-NDGD-7TJR\nPA66-LWLD-GXLD\n...`}
                  rows={10}
                  className="w-full bg-[#0a0e27] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 outline-none transition font-mono text-sm"
                />
              </div>

              {/* Preview */}
              {parsed && (
                <div className="rounded-xl p-4 bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-wide">Илрүүлсэн мэдээлэл</p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">ORDER ID:</span>
                    <span className={`font-mono text-sm font-bold ${parsed.orderId ? "text-white" : "text-red-400"}`}>
                      {parsed.orderId || "❌ Олдсонгүй"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">Токен тоо:</span>
                    <span className={`font-bold text-sm ${parsed.tokens.length > 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {parsed.tokens.length > 0 ? `✅ ${parsed.tokens.length} токен` : "❌ Токен олдсонгүй"}
                    </span>
                  </div>
                  {parsed.tokens.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2 max-h-24 overflow-y-auto">
                      {parsed.tokens.map((t, i) => (
                        <span key={i} className="font-mono text-xs text-violet-300 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  onClick={handleSmartPaste}
                  disabled={addOrderMut.isPending || !parsed?.orderId || !parsed?.tokens.length}
                  className="text-white font-bold"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #E91E8C)" }}
                >
                  {addOrderMut.isPending ? (
                    <><Loader2 className="animate-spin w-4 h-4 mr-2" /> Нэмж байна...</>
                  ) : (
                    <><Plus className="w-4 h-4 mr-2" /> {parsed?.tokens.length ?? 0} токен нэмэх</>
                  )}
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)} className="border-gray-600 text-gray-400">
                  Болих
                </Button>
              </div>
            </div>
          ) : (
            /* ── Manual mode ── */
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Kinguin Order дугаар <span className="text-red-400">*</span>
                </label>
                <input
                  value={kinguinOrderId}
                  onChange={(e) => {
                    // Strip common prefixes like "ORDER ID: " or "ORDER ID:" automatically
                    const raw = e.target.value;
                    const cleaned = raw.replace(/^ORDER\s*ID[:\s]+/i, "").trim();
                    setKinguinOrderId(cleaned || raw);
                  }}
                  placeholder="жишээ: 4C10D895029B"
                  className="w-full bg-[#0a0e27] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 outline-none transition font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  CDK Токенүүд <span className="text-red-400">*</span>
                  <span className="text-gray-500 font-normal ml-2">(мөр тус бүр нэг токен)</span>
                </label>
                <textarea
                  value={tokenList}
                  onChange={(e) => setTokenList(e.target.value)}
                  placeholder={"JTC3-NDGD-7TJR\nPA66-LWLD-GXLD\n9N7M-385B-Z2VM"}
                  rows={8}
                  className="w-full bg-[#0a0e27] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 outline-none transition font-mono text-sm"
                />
                {tokenList.trim() && (
                  <p className="text-xs text-violet-400 mt-1">
                    {tokenList.split(/[\n,]+/).filter(t => t.trim()).length} токен илрүүлэгдлээ
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={handleManualAdd}
                  disabled={addOrderMut.isPending || !kinguinOrderId.trim() || !tokenList.trim()}
                  className="text-white font-bold"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #E91E8C)" }}
                >
                  {addOrderMut.isPending ? (
                    <><Loader2 className="animate-spin w-4 h-4 mr-2" /> Нэмж байна...</>
                  ) : (
                    <><Plus className="w-4 h-4 mr-2" /> Нэмэх</>
                  )}
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)} className="border-gray-600 text-gray-400">
                  Болих
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CDK Orders List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin w-8 h-8 text-violet-400" />
        </div>
      ) : !cdkOrders?.length ? (
        <div className="text-center py-16 text-gray-500">
          <Key className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-semibold">CDK Order байхгүй байна</p>
          <p className="text-sm mt-1">Kinguin-ээс авсан мессежийг paste хийж нэмнэ үү</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cdkOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const usagePercent = order.totalCount > 0
              ? Math.round((order.usedCount / order.totalCount) * 100)
              : 0;
            const isExhausted = order.unusedCount === 0;

            return (
              <div
                key={order.id}
                className={`rounded-2xl overflow-hidden border ${
                  isExhausted ? "border-gray-700/50 bg-[#0d1235]/50 opacity-70" : "border-white/[0.06] bg-[#0d1235]"
                }`}
              >
                {/* Order header */}
                <button
                  className="w-full flex items-center gap-4 p-4 hover:bg-white/[0.03] transition text-left"
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    isExhausted ? "bg-gray-700/30" : "bg-violet-500/20"
                  }`}>
                    <Hash className={`w-5 h-5 ${isExhausted ? "text-gray-500" : "text-violet-400"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white font-mono">{order.kinguinOrderId}</span>
                      {isExhausted && (
                        <span className="text-xs text-gray-500 bg-gray-700/30 px-2 py-0.5 rounded-full">Дууссан</span>
                      )}
                      {order.notes && (
                        <span className="text-xs text-gray-500 truncate max-w-[200px]">{order.notes}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-1.5">
                      <span className="text-xs text-emerald-400 font-semibold">{order.unusedCount} үлдсэн</span>
                      <span className="text-xs text-blue-400">{order.usedCount} ашигласан</span>
                      {order.failedCount > 0 && (
                        <span className="text-xs text-red-400">{order.failedCount} амжилтгүй</span>
                      )}
                      <span className="text-xs text-gray-500">нийт {order.totalCount}</span>
                    </div>
                    {/* Progress bar */}
                    <div className="mt-2 h-1.5 rounded-full bg-white/[0.06] overflow-hidden w-full max-w-xs">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${usagePercent}%`,
                          background: usagePercent >= 100
                            ? "#6b7280"
                            : usagePercent > 80
                            ? "linear-gradient(90deg, #ef4444, #dc2626)"
                            : "linear-gradient(90deg, #7c3aed, #E91E8C)",
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">{usagePercent}% ашигласан</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("mn-MN")}
                    </span>
                    {isExpanded
                      ? <ChevronDown className="w-4 h-4 text-gray-400" />
                      : <ChevronRight className="w-4 h-4 text-gray-400" />
                    }
                    {/* Delete button — stop propagation so it doesn't toggle expand */}
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(order.id); }}
                      className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Order устгах"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </button>

                {/* Token audit trail */}
                {isExpanded && (
                  <div className="border-t border-white/[0.06] p-4">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                      Токен ашиглалтын бүртгэл
                    </p>
                    {tokensLoading ? (
                      <div className="flex justify-center py-6">
                        <Loader2 className="animate-spin w-5 h-5 text-violet-400" />
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
                        {tokenData?.map((token) => {
                          const StatusIcon = STATUS_ICONS[token.status] ?? Clock;
                          return (
                            <div
                              key={token.id}
                              className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition"
                            >
                              {/* Token */}
                              <span className="font-mono text-sm text-white tracking-wider flex-shrink-0 w-36">
                                {token.token}
                              </span>

                              {/* Status badge */}
                              <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold flex items-center gap-1 flex-shrink-0 ${STATUS_COLORS[token.status]}`}>
                                <StatusIcon className="w-3 h-3" />
                                {STATUS_LABELS[token.status]}
                              </span>

                              {/* User info / response */}
                              <div className="flex-1 min-w-0">
                                {token.status === "used" && (token as any).userName ? (
                                  <div className="flex items-center gap-1.5">
                                    <User className="w-3 h-3 text-gray-500 flex-shrink-0" />
                                    <span className="text-xs text-gray-300 truncate">{(token as any).userName}</span>
                                    {(token as any).userEmail && (
                                      <span className="text-xs text-gray-500 truncate hidden sm:block">
                                        · {(token as any).userEmail}
                                      </span>
                                    )}
                                  </div>
                                ) : token.status === "failed" && (token as any).autosubResponse ? (
                                  <span
                                    className="text-xs text-red-300 truncate block"
                                    title={(token as any).autosubResponse}
                                  >
                                    {(token as any).autosubResponse.substring(0, 80)}
                                    {(token as any).autosubResponse.length > 80 ? "..." : ""}
                                  </span>
                                ) : token.status === "assigned" && (token as any).orderRef ? (
                                  <span className="text-xs text-yellow-400">
                                    Захиалга: {(token as any).orderRef}
                                  </span>
                                ) : (
                                  <span className="text-xs text-gray-600">—</span>
                                )}
                              </div>

                              {/* Date */}
                              {token.usedAt && (
                                <span className="text-xs text-gray-500 flex-shrink-0">
                                  {new Date(token.usedAt).toLocaleDateString("mn-MN")}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirmation dialog */}
      {confirmDeleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0d1235] border border-white/10 rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="font-bold text-white">Order устгах уу?</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {cdkOrders?.find(o => o.id === confirmDeleteId)?.kinguinOrderId}
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-5">
              Тэр order дахь бүх токенүүд бүрмөсөөр устгагдана. Энэ үйлдлийг цуцлах боломжгүй.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-white/10 text-gray-300 hover:bg-white/5"
                onClick={() => setConfirmDeleteId(null)}
                disabled={deleteOrderMut.isPending}
              >
                Болих
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                onClick={() => deleteOrderMut.mutate({ cdkOrderId: confirmDeleteId })}
                disabled={deleteOrderMut.isPending}
              >
                {deleteOrderMut.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Устгаж байна...</>
                ) : (
                  <><Trash2 className="w-4 h-4 mr-2" /> Тийм, устгах</>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
