import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link } from "wouter";
import {
  ArrowLeft, Loader2, Copy, Download, Eye, CheckCircle,
  Clock, AlertTriangle, Package, DollarSign, ShoppingCart,
  ShieldCheck, FileText, XCircle, RefreshCw, Trash2, ImagePlus, LayoutGrid, Upload,
  Search, SlidersHorizontal, X, ArrowUpDown, ArrowUp, ArrowDown, Bell, Send, Key, Zap, Users
} from "lucide-react";
import CdkManager from "@/components/CdkManager";

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "Хүлээгдэж буй", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30", icon: Clock },
  payment_verifying: { label: "Төлбөр шалгаж буй", color: "text-blue-400 bg-blue-400/10 border-blue-400/30", icon: DollarSign },
  payment_verified: { label: "Төлбөр баталгаажсан", color: "text-cyan-400 bg-cyan-400/10 border-cyan-400/30", icon: ShieldCheck },
  form_pending: { label: "Маягт хүлээгдэж буй", color: "text-orange-400 bg-orange-400/10 border-orange-400/30", icon: FileText },
  form_submitted: { label: "Маягт илгээгдсэн", color: "text-indigo-400 bg-indigo-400/10 border-indigo-400/30", icon: FileText },
  processing: { label: "Боловсруулж буй", color: "text-purple-400 bg-purple-400/10 border-purple-400/30", icon: Package },
  completed: { label: "Дууссан", color: "text-violet-400 bg-violet-400/10 border-violet-400/30", icon: CheckCircle },
  rejected: { label: "Татгалзсан", color: "text-red-400 bg-red-400/10 border-red-400/30", icon: XCircle },
  need_correction: { label: "Засвар шаардлагатай", color: "text-amber-400 bg-amber-400/10 border-amber-400/30", icon: RefreshCw },
  cancelled: { label: "Цуцлагдсан", color: "text-gray-400 bg-gray-400/10 border-gray-400/30", icon: AlertTriangle },
};

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] || STATUS_MAP.pending;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${s.color}`}>
      <Icon className="w-3 h-3" /> {s.label}
    </span>
  );
}

function JsonPreview({ json }: { json: string }) {
  const [expanded, setExpanded] = useState(false);
  const preview = json.length > 100 ? json.substring(0, 100) + "..." : json;

  const copyJson = () => {
    navigator.clipboard.writeText(json);
    toast.success("JSON хуулагдлаа!");
  };

  const downloadJson = () => {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "session.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-2">
      <div className="bg-[#0a0a1a] rounded-lg p-3 border border-violet-900/30">
        <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap break-all">
          {expanded ? json : preview}
        </pre>
      </div>
      <div className="flex gap-2">
        {json.length > 100 && (
          <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)} className="text-gray-400 hover:text-white text-xs h-7">
            <Eye className="w-3 h-3 mr-1" /> {expanded ? "Хураах" : "Бүгдийг харах"}
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={copyJson} className="text-gray-400 hover:text-white text-xs h-7">
          <Copy className="w-3 h-3 mr-1" /> Хуулах
        </Button>
        <Button variant="ghost" size="sm" onClick={downloadJson} className="text-gray-400 hover:text-white text-xs h-7">
          <Download className="w-3 h-3 mr-1" /> Татах
        </Button>
      </div>
    </div>
  );
}

// Payment Verification Card
function PaymentCard({ order, onAction }: { order: any; onAction: () => void }) {
  const [adminNotes, setAdminNotes] = useState("");
  const [pendingAction, setPendingAction] = useState<"approve" | "reject" | null>(null);
  const verifyPayment = trpc.orders.verifyPayment.useMutation({
    onSuccess: () => { toast.success("Амжилттай!"); setPendingAction(null); onAction(); },
    onError: (err) => { toast.error(err.message); setPendingAction(null); },
  });
  const deleteOrder = trpc.orders.deleteOrder.useMutation({
    onSuccess: () => { toast.success("Захиалга устгагдлаа!"); onAction(); },
    onError: (err) => toast.error(err.message),
  });

  const handleApprove = () => {
    if (pendingAction) return;
    setPendingAction("approve");
    verifyPayment.mutate({ orderId: order.id, approved: true, adminNotes: adminNotes || undefined });
  };

  const handleReject = () => {
    if (pendingAction) return;
    setPendingAction("reject");
    verifyPayment.mutate({ orderId: order.id, approved: false, adminNotes: adminNotes || undefined });
  };

  const handleDelete = () => {
    if (confirm(`"${order.referenceCode}" захиалгыг устгах уу?`)) {
      deleteOrder.mutate({ orderId: order.id });
    }
  };

  return (
    <div className="border border-dashed border-violet-500/30 rounded-xl bg-[#0d0d25] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono text-violet-400 font-bold">{order.referenceCode}</span>
          <StatusBadge status={order.status} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white">{order.totalPrice?.toLocaleString()}₮</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleteOrder.isPending}
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-7 w-7 p-0"
            title="Устгах"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <div><p className="text-xs text-gray-500">Хэрэглэгч</p><p className="text-white font-medium">{order.customerName || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Имэйл</p><p className="text-white">{order.customerEmail || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Утас</p><p className="text-white">{order.customerPhone || "-"}</p></div>
        <div><p className="text-xs text-gray-500">ChatGPT Email</p><p className="text-white">{order.accountEmail || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Бүтээгдэхүүн</p><p className="text-white">{order.product?.name || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Төлбөр огноо</p><p className="text-white">{order.paidAt ? new Date(order.paidAt).toLocaleString("mn-MN") : "-"}</p></div>
      </div>
      <div>
        <input
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          placeholder="Тэмдэглэл (заавал биш)..."
          className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-violet-500 outline-none"
        />
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleApprove(); }}
          disabled={pendingAction !== null}
          className="bg-violet-600 hover:bg-violet-700 text-white font-semibold"
        >
          {pendingAction === "approve" ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
          Баталгаажуулах
        </Button>
        <Button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleReject(); }}
          disabled={pendingAction !== null}
          variant="outline"
          className="border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          {pendingAction === "reject" ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
          Татгалзах
        </Button>
      </div>
    </div>
  );
}

// Form Review Card
function FormCard({ order, onAction }: { order: any; onAction: () => void }) {
  const [adminNotes, setAdminNotes] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const isChatGPT = order.product?.name?.toLowerCase().includes("chatgpt") ||
    order.product?.slug?.includes("chatgpt");

  const autoActivate = trpc.cdk.autoActivate.useMutation({
    onSuccess: (data) => {
      toast.success(`✅ Амжилттай идэвхжлээ! Токен: ${data.tokenUsed} | Үлдсэн: ${data.remainingTokens}`);
      setPendingAction(null);
      onAction();
    },
    onError: (err) => {
      toast.error(err.message);
      setPendingAction(null);
    },
  });

  const reviewForm = trpc.orders.reviewForm.useMutation({
    onSuccess: () => { toast.success("Захиалга шинэчлэгдлээ!"); setPendingAction(null); onAction(); },
    onError: (err) => { toast.error(err.message); setPendingAction(null); },
  });
  const toggleActivation = trpc.orders.toggleActivation.useMutation({
    onSuccess: () => { toast.success("Төлөв шинэчлэгдлээ!"); setPendingAction(null); onAction(); },
    onError: (err) => { toast.error(err.message); setPendingAction(null); },
  });
  const deleteOrder = trpc.orders.deleteOrder.useMutation({
    onSuccess: () => { toast.success("Захиалга устгагдлаа!"); onAction(); },
    onError: (err) => toast.error(err.message),
  });

  const handleAction = (action: string, requiresExpiry = false) => {
    if (pendingAction) return;
    if (requiresExpiry && !expiresAt) {
      toast.error("Дуусах огноо оруулна үү!");
      return;
    }
    setPendingAction(action);
    // Convert date string to ISO datetime string for proper DB storage
    const expiresAtISO = expiresAt ? new Date(expiresAt + "T23:59:59").toISOString() : undefined;
    reviewForm.mutate({
      orderId: order.id,
      action: action as any,
      adminNotes: adminNotes || undefined,
      expiresAt: expiresAtISO,
    });
  };

  const handleDelete = () => {
    if (confirm(`"${order.referenceCode}" захиалгыг устгах уу?`)) {
      deleteOrder.mutate({ orderId: order.id });
    }
  };

  const isCompleted = order.status === "completed";
  const isActive = isCompleted && (!order.expiresAt || new Date(order.expiresAt) > new Date());

  return (
    <div className={`border border-dashed rounded-xl bg-[#0d0d25] p-4 space-y-3 ${
      isCompleted ? "border-green-500/40" : "border-indigo-400/30"
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-mono text-violet-400 font-bold">{order.referenceCode}</span>
          <StatusBadge status={order.status} />
          {isCompleted && (
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              isActive ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
            }`}>
              {isActive ? "✅ Идэвхтэй" : "❌ Идэвхгүй"}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white">{order.totalPrice?.toLocaleString()}₮</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleteOrder.isPending}
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-7 w-7 p-0"
            title="Устгах"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <div><p className="text-xs text-gray-500">Хэрэглэгч</p><p className="text-white font-medium">{order.customerName || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Имэйл</p><p className="text-white">{order.customerEmail || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Утас</p><p className="text-white">{order.customerPhone || "-"}</p></div>
        <div><p className="text-xs text-gray-500">ChatGPT Email</p><p className="text-white">{order.accountEmail || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Бүтээгдэхүүн</p><p className="text-white">{order.product?.name || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Захиалгын дугаар</p><p className="text-violet-300 font-mono font-bold">{order.referenceCode}</p></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div><p className="text-xs text-gray-500">Төлбөр баталгаажсан</p><p className="text-white">{order.paymentVerifiedAt ? new Date(order.paymentVerifiedAt).toLocaleString("mn-MN") : "-"}</p></div>
        <div><p className="text-xs text-gray-500">Маягт илгээсэн</p><p className="text-white">{order.formSubmittedAt ? new Date(order.formSubmittedAt).toLocaleString("mn-MN") : "-"}</p></div>
        <div><p className="text-xs text-gray-500">Идэвхжүүлсэн</p><p className="text-white">{order.activatedAt ? new Date(order.activatedAt).toLocaleString("mn-MN") : "-"}</p></div>
        {isCompleted && order.expiresAt && (
          <div>
            <p className="text-xs text-gray-500">Дуусах огноо</p>
            <p className={`text-sm font-medium ${
              isActive ? "text-green-400" : "text-red-400"
            }`}>{new Date(order.expiresAt).toLocaleDateString("mn-MN")}</p>
          </div>
        )}
      </div>

      {order.sessionJson && (
        <div>
          <p className="text-xs text-gray-500 mb-2">Session JSON</p>
          <JsonPreview json={order.sessionJson} />
        </div>
      )}

      {/* Action area - only show if not completed, or show toggle if completed */}
      {isCompleted ? (
        <div className="flex gap-2 flex-wrap items-center border-t border-gray-800 pt-3">
          {isActive ? (
            <Button
              type="button"
              onClick={(e) => {
                e.preventDefault(); e.stopPropagation();
                if (pendingAction) return;
                setPendingAction("deactivate");
                toggleActivation.mutate({ orderId: order.id, activate: false });
              }}
              disabled={pendingAction !== null}
              className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10 bg-transparent border"
            >
              {pendingAction === "deactivate" ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
              ⛔ Идэвхгүй болгох
            </Button>
          ) : (
            <>
              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault(); e.stopPropagation();
                  if (pendingAction) return;
                  if (!expiresAt) { toast.error("Дуусах огноо оруулна үү!"); return; }
                  setPendingAction("activate");
                  toggleActivation.mutate({ orderId: order.id, activate: true, newExpiresAt: new Date(expiresAt + "T23:59:59").toISOString() });
                }}
                disabled={pendingAction !== null}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold"
              >
                {pendingAction === "activate" ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                ✅ Дахин идэвхжүүлэх
              </Button>
              <span className="text-xs text-gray-500">Дуусах огноо:</span>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
              />
            </>
          )}
        </div>
      ) : (
        <>
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <input
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Тэмдэглэл..."
                className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-violet-500 outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">Дуусах огноо *</label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
              />
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {isChatGPT && order.status === "form_submitted" && (
              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault(); e.stopPropagation();
                  if (pendingAction) return;
                  if (!confirm("autosubai.com руу автоматаар илгээх үү? CDK токен ашиглагдана.")) return;
                  setPendingAction("auto_activate");
                  autoActivate.mutate({ orderId: order.id });
                }}
                disabled={pendingAction !== null}
                className="text-white font-bold"
                style={{ background: "linear-gradient(135deg, #7c3aed, #E91E8C)" }}
              >
                {pendingAction === "auto_activate" ? (
                  <><Loader2 className="animate-spin w-4 h-4 mr-2" /> Идэвхжүүлж байна...</>
                ) : (
                  <><Zap className="w-4 h-4 mr-2" /> Автоматаар идэвхжүүлэх</>
                )}
              </Button>
            )}
            <Button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAction("processing"); }}
              disabled={pendingAction !== null}
              className="bg-violet-600 hover:bg-violet-700 text-white font-semibold"
            >
              {pendingAction === "processing" ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Package className="w-4 h-4 mr-2" />}
              Боловсруулах
            </Button>
            <Button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAction("completed", true); }}
              disabled={pendingAction !== null}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold"
            >
              {pendingAction === "completed" ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
              Зөвшөөрөх (Гараар)
            </Button>
            <Button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAction("need_correction"); }}
              disabled={pendingAction !== null}
              variant="outline"
              className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
            >
              {pendingAction === "need_correction" ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
              Засвар
            </Button>
            <Button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAction("reject"); }}
              disabled={pendingAction !== null}
              variant="outline"
              className="border-red-500/30 text-red-400 hover:bg-red-500/10"
            >
              {pendingAction === "reject" ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
              Татгалзах
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

// General Order Card
function OrderCard({ order, onStatusUpdate }: { order: any; onStatusUpdate: () => void }) {
  const [newStatus, setNewStatus] = useState(order.status);
  const [adminNotes, setAdminNotes] = useState(order.adminNotes || "");
  const [expiresAt, setExpiresAt] = useState("");
  const [showDetails, setShowDetails] = useState(false);

  const updateStatus = trpc.orders.updateStatus.useMutation({
    onSuccess: () => { toast.success("Захиалгын төлөв шинэчлэгдлээ!"); onStatusUpdate(); },
    onError: (err) => toast.error(err.message),
  });
  const deleteOrder = trpc.orders.deleteOrder.useMutation({
    onSuccess: () => { toast.success("Захиалга устгагдлаа!"); onStatusUpdate(); },
    onError: (err) => toast.error(err.message),
  });

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`"${order.referenceCode}" захиалгыг устгах уу?`)) {
      deleteOrder.mutate({ orderId: order.id });
    }
  };

  return (
    <div className="border border-dashed border-violet-900/40 rounded-xl bg-[#0d0d25] overflow-hidden">
      <div className="p-4 flex items-center justify-between border-b border-violet-900/20 cursor-pointer" onClick={() => setShowDetails(!showDetails)}>
        <div className="flex items-center gap-3">
          <span className="font-mono text-violet-400 font-bold">{order.referenceCode}</span>
          <StatusBadge status={order.status} />
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-bold text-white">{order.totalPrice?.toLocaleString()}₮</p>
            <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString("mn-MN")}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleteOrder.isPending}
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-7 w-7 p-0"
            title="Устгах"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {showDetails && (
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div><p className="text-xs text-gray-500">Хэрэглэгч</p><p className="text-sm text-white">{order.customerName || "-"}</p></div>
            <div><p className="text-xs text-gray-500">Имэйл</p><p className="text-sm text-white">{order.customerEmail || "-"}</p></div>
            <div><p className="text-xs text-gray-500">Бүтээгдэхүүн</p><p className="text-sm text-white">{order.product?.name || "-"}</p></div>
            <div><p className="text-xs text-gray-500">Account Email</p><p className="text-sm text-white">{order.accountEmail || "-"}</p></div>
            <div><p className="text-xs text-gray-500">Утас</p><p className="text-sm text-white">{order.customerPhone || "-"}</p></div>
            <div><p className="text-xs text-gray-500">Төлбөр огноо</p><p className="text-sm text-white">{order.paidAt ? new Date(order.paidAt).toLocaleString("mn-MN") : "-"}</p></div>
            <div><p className="text-xs text-gray-500">Төлбөр баталгаажсан</p><p className="text-sm text-white">{order.paymentVerifiedAt ? new Date(order.paymentVerifiedAt).toLocaleString("mn-MN") : "-"}</p></div>
            <div><p className="text-xs text-gray-500">Маягт илгээсэн</p><p className="text-sm text-white">{order.formSubmittedAt ? new Date(order.formSubmittedAt).toLocaleString("mn-MN") : "-"}</p></div>
            <div><p className="text-xs text-gray-500">Идэвхжүүлсэн</p><p className="text-sm text-white">{order.activatedAt ? new Date(order.activatedAt).toLocaleString("mn-MN") : "-"}</p></div>
            <div><p className="text-xs text-gray-500">Дуусах огноо</p><p className="text-sm text-white">{order.expiresAt ? new Date(order.expiresAt).toLocaleString("mn-MN") : "-"}</p></div>
          </div>

          {order.sessionJson && (
            <div>
              <p className="text-xs text-gray-500 mb-2">Session JSON</p>
              <JsonPreview json={order.sessionJson} />
            </div>
          )}

          {order.notes && (
            <div>
              <p className="text-xs text-gray-500 mb-1">Тэмдэглэл</p>
              <p className="text-sm text-gray-300 bg-[#0a0a1a] p-3 rounded-lg border border-violet-900/30">{order.notes}</p>
            </div>
          )}

          {order.adminNotes && (
            <div>
              <p className="text-xs text-gray-500 mb-1">Админ тэмдэглэл</p>
              <p className="text-sm text-gray-300 bg-[#0a0a1a] p-3 rounded-lg border border-violet-900/30">{order.adminNotes}</p>
            </div>
          )}

          <div className="border-t border-violet-900/20 pt-4 space-y-3">
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">Төлөв өөрчлөх</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
                >
                  <option value="pending">Хүлээгдэж буй</option>
                  <option value="payment_verifying">Төлбөр шалгаж буй</option>
                  <option value="payment_verified">Төлбөр баталгаажсан</option>
                  <option value="form_pending">Маягт хүлээгдэж буй</option>
                  <option value="form_submitted">Маягт илгээгдсэн</option>
                  <option value="processing">Боловсруулж буй</option>
                  <option value="completed">Дууссан</option>
                  <option value="rejected">Татгалзсан</option>
                  <option value="need_correction">Засвар шаардлагатай</option>
                  <option value="cancelled">Цуцлагдсан</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">Дуусах огноо</label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Админ тэмдэглэл</label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={2}
                className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
                placeholder="Тэмдэглэл..."
              />
            </div>
            <Button
              onClick={() => updateStatus.mutate({
                orderId: order.id,
                status: newStatus,
                adminNotes: adminNotes || undefined,
                expiresAt: expiresAt || undefined,
              })}
              disabled={updateStatus.isPending}
              className="bg-violet-600 hover:bg-violet-700 text-white font-semibold"
            >
              {updateStatus.isPending ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
              Хадгалах
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPanel() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"payments" | "forms" | "all" | "products" | "notifications" | "cdk" | "users">("payments");
  const [userSearch, setUserSearch] = useState("");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifMessage, setNotifMessage] = useState("");
  const [notifUserId, setNotifUserId] = useState<string>("");
  const { data: allUsers = [] } = trpc.admin.getUsers.useQuery();
  const sendCustomNotif = trpc.notifications.sendCustom.useMutation({
    onSuccess: () => {
      toast.success("Мэдэгдэл амжилттай илгээгдлээ!");
      setNotifTitle("");
      setNotifMessage("");
      setNotifUserId("");
    },
    onError: () => toast.error("Мэдэгдэл илгээхэд алдаа гарлаа"),
  });
  const { data: orders, isLoading, refetch } = trpc.orders.getAllOrders.useQuery();
  const { data: stats } = trpc.admin.getStats.useQuery();
  const { data: allProducts = [], refetch: refetchProducts } = trpc.products.list.useQuery();
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({ name: "", shortDescription: "", priceMnt: 0, originalPriceMnt: "", status: "active" as "active" | "inactive" | "coming_soon", featured: 0 });
  const updateProductDetails = trpc.orders.updateProductDetails.useMutation({
    onSuccess: () => { toast.success("Бүтээгдэхүүн шинэчлэгдлээ!"); setEditingProduct(null); refetchProducts(); },
    onError: (err) => toast.error(err.message),
  });
  const openEditProduct = (product: any) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name || "",
      shortDescription: product.shortDescription || "",
      priceMnt: product.priceMnt || 0,
      originalPriceMnt: product.originalPriceMnt ? String(product.originalPriceMnt) : "",
      status: product.status || "active",
      featured: product.featured || 0,
    });
  };
  const saveEditProduct = () => {
    if (!editingProduct) return;
    updateProductDetails.mutate({
      productId: editingProduct.id,
      name: editForm.name,
      shortDescription: editForm.shortDescription,
      priceMnt: Number(editForm.priceMnt),
      originalPriceMnt: editForm.originalPriceMnt ? Number(editForm.originalPriceMnt) : null,
      status: editForm.status,
      featured: editForm.featured,
    });
  };

  // Filter & sort state for "Бүх захиалга" tab
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<string>("all");
  const [filterSearch, setFilterSearch] = useState("");
  const [sortBy, setSortBy] = useState<"date_desc" | "date_asc" | "price_desc" | "price_asc">("date_desc");

  const filteredOrders = (orders || []).filter((o: any) => {
    if (filterStatus !== "all" && o.status !== filterStatus) return false;
    if (filterDate !== "all") {
      const created = new Date(o.createdAt).getTime();
      const now = Date.now();
      if (filterDate === "today" && now - created > 86400000) return false;
      if (filterDate === "week" && now - created > 7 * 86400000) return false;
      if (filterDate === "month" && now - created > 30 * 86400000) return false;
    }
    if (filterSearch) {
      const q = filterSearch.toLowerCase();
      if (
        !o.customerName?.toLowerCase().includes(q) &&
        !o.customerEmail?.toLowerCase().includes(q) &&
        !o.referenceCode?.toLowerCase().includes(q)
      ) return false;
    }
    return true;
  }).sort((a: any, b: any) => {
    if (sortBy === "date_desc") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === "date_asc") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortBy === "price_desc") return (b.totalPrice || 0) - (a.totalPrice || 0);
    if (sortBy === "price_asc") return (a.totalPrice || 0) - (b.totalPrice || 0);
    return 0;
  });

  const hasActiveFilters = filterStatus !== "all" || filterDate !== "all" || filterSearch !== "";
  const clearFilters = () => { setFilterStatus("all"); setFilterDate("all"); setFilterSearch(""); };
  const updateProductImage = trpc.orders.updateProductImage.useMutation({
    onSuccess: () => {
      toast.success("Зураг амжилттай шинэчлэгдлээ!");
      setUploadingId(null);
      refetchProducts();
    },
    onError: (err) => {
      toast.error(err.message);
      setUploadingId(null);
    },
  });

  const handleImageUpload = (productId: number, file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Зургийн хэмжээ 2MB-аас хэтэрч байна!");
      return;
    }
    setUploadingId(productId);
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = (e.target?.result as string).split(",")[1];
      // Sanitize filename: replace spaces and special chars with hyphens
      const sanitizedName = file.name
        .replace(/\s+/g, "-")
        .replace(/[^a-zA-Z0-9._-]/g, "")
        .toLowerCase();
      updateProductImage.mutate({
        productId,
        imageBase64: base64,
        mimeType: file.type,
        fileName: sanitizedName,
      });
    };
    reader.readAsDataURL(file);
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center text-white">
        <p>Зөвшөөрөлгүй хандалт</p>
      </div>
    );
  }

  const paymentOrders = orders?.filter((o: any) => o.status === "payment_verifying") || [];
  const formOrders = orders?.filter((o: any) => ["form_submitted", "processing"].includes(o.status)) || [];

  const downloadAllData = () => {
    if (!orders) return;
    const csv = [
      ["Reference", "Customer", "Email", "Phone", "Product", "Total", "Status", "Created", "Paid", "PaymentVerified", "FormSubmitted", "Activated", "Expires", "AccountEmail", "SessionJSON"].join(","),
      ...orders.map((o: any) => [
        o.referenceCode,
        `"${o.customerName || ""}"`,
        o.customerEmail || "",
        o.customerPhone || "",
        `"${o.product?.name || ""}"`,
        o.totalPrice,
        o.status,
        new Date(o.createdAt).toISOString(),
        o.paidAt ? new Date(o.paidAt).toISOString() : "",
        o.paymentVerifiedAt ? new Date(o.paymentVerifiedAt).toISOString() : "",
        o.formSubmittedAt ? new Date(o.formSubmittedAt).toISOString() : "",
        o.activatedAt ? new Date(o.activatedAt).toISOString() : "",
        o.expiresAt ? new Date(o.expiresAt).toISOString() : "",
        o.accountEmail || "",
        o.sessionJson ? `"${o.sessionJson.replace(/"/g, '""')}"` : "",
      ].join(","))
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "keyzone-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      <div className="border-b border-violet-900/30 bg-[#0d0d25]/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                <ArrowLeft className="w-4 h-4 mr-2" /> Нүүр
              </Button>
            </Link>
            <h1 className="text-lg font-bold">🔒 Админ панел</h1>
          </div>
          <Button onClick={downloadAllData} variant="outline" size="sm" className="border-violet-700/50 text-violet-300 hover:bg-violet-900/30">
            <Download className="w-4 h-4 mr-2" /> CSV татах
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="border border-dashed border-violet-900/40 rounded-xl p-4 bg-[#0d0d25] text-center">
              <ShoppingCart className="w-5 h-5 text-gray-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-white">{stats.totalOrders}</p>
              <p className="text-xs text-gray-500">Нийт захиалга</p>
            </div>
            <div className="border border-dashed border-yellow-500/30 rounded-xl p-4 bg-[#0d0d25] text-center">
              <Clock className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-yellow-400">{stats.pendingOrders}</p>
              <p className="text-xs text-gray-500">Хүлээгдэж буй</p>
            </div>
            <div className="border border-dashed border-cyan-500/30 rounded-xl p-4 bg-[#0d0d25] text-center">
              <ShieldCheck className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-cyan-400">{stats.verifiedOrders}</p>
              <p className="text-xs text-gray-500">Баталгаажсан</p>
            </div>
            <div className="border border-dashed border-violet-500/30 rounded-xl p-4 bg-[#0d0d25] text-center">
              <CheckCircle className="w-5 h-5 text-violet-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-violet-400">{stats.completedOrders}</p>
              <p className="text-xs text-gray-500">Дууссан</p>
            </div>
            <div className="border border-dashed border-purple-500/30 rounded-xl p-4 bg-[#0d0d25] text-center">
              <span className="text-2xl font-bold text-purple-400 mx-auto mb-1 block">₮</span>
              <p className="text-2xl font-bold text-purple-400">{stats.totalRevenue?.toLocaleString()}₮</p>
              <p className="text-xs text-gray-500">Нийт орлого</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 border-b border-violet-900/30 pb-3">
          <Button
            variant={activeTab === "payments" ? "default" : "outline"}
            onClick={() => setActiveTab("payments")}
            className={activeTab === "payments"
              ? "bg-violet-600 hover:bg-violet-700 text-white"
              : "border-violet-900/40 text-gray-400 hover:bg-violet-900/20 hover:text-white"
            }
          >
            <span className="text-base font-bold mr-2">₮</span> Төлбөр шалгах
            {paymentOrders.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{paymentOrders.length}</span>
            )}
          </Button>
          <Button
            variant={activeTab === "forms" ? "default" : "outline"}
            onClick={() => setActiveTab("forms")}
            className={activeTab === "forms"
              ? "bg-violet-600 hover:bg-violet-700 text-white"
              : "border-violet-900/40 text-gray-400 hover:bg-violet-900/20 hover:text-white"
            }
          >
            <FileText className="w-4 h-4 mr-2" /> Маягт шалгах
            {formOrders.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{formOrders.length}</span>
            )}
          </Button>
          <Button
            variant={activeTab === "all" ? "default" : "outline"}
            onClick={() => setActiveTab("all")}
            className={activeTab === "all"
              ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white"
              : "border-violet-900/40 text-gray-400 hover:bg-violet-900/20 hover:text-white"
            }
          >
            <ShoppingCart className="w-4 h-4 mr-2" /> Бүх захиалга
            {orders && <span className="ml-1 text-xs">({orders.length})</span>}
          </Button>
          <Button
            variant={activeTab === "products" ? "default" : "outline"}
            onClick={() => setActiveTab("products")}
            className={activeTab === "products"
              ? "bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white"
              : "border-violet-900/40 text-gray-400 hover:bg-violet-900/20 hover:text-white"
            }
          >
            <LayoutGrid className="w-4 h-4 mr-2" /> Бүтээгдэхүүн
          </Button>
          <Button
            variant={activeTab === "notifications" ? "default" : "outline"}
            onClick={() => setActiveTab("notifications")}
            className={activeTab === "notifications"
              ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white"
              : "border-violet-900/40 text-gray-400 hover:bg-violet-900/20 hover:text-white"
            }
          >
            <Bell className="w-4 h-4 mr-2" /> Мэдэгдэл
          </Button>
          <Button
            variant={activeTab === "cdk" ? "default" : "outline"}
            onClick={() => setActiveTab("cdk")}
            className={activeTab === "cdk"
              ? "bg-gradient-to-r from-violet-600 to-pink-600 text-white"
              : "border-violet-900/40 text-gray-400 hover:bg-violet-900/20 hover:text-white"
            }
          >
            <Key className="w-4 h-4 mr-2" /> CDK Токен
          </Button>
          <Button
            variant={activeTab === "users" ? "default" : "outline"}
            onClick={() => setActiveTab("users")}
            className={activeTab === "users"
              ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white"
              : "border-violet-900/40 text-gray-400 hover:bg-violet-900/20 hover:text-white"
            }
          >
            <Users className="w-4 h-4 mr-2" /> Хэрэглэгчид
            {allUsers.length > 0 && <span className="ml-1 text-xs">({allUsers.length})</span>}
          </Button>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin w-8 h-8 text-violet-500" />
          </div>
        ) : (
          <>
            {activeTab === "payments" && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <span className="text-lg font-bold text-violet-400">₮</span> Төлбөр баталгаажуулах
                </h2>
                {paymentOrders.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 border border-dashed border-violet-900/30 rounded-xl bg-[#0d0d25]">
                    Төлбөр шалгах захиалга байхгүй
                  </div>
                ) : (
                  paymentOrders.map((order: any) => (
                    <PaymentCard key={order.id} order={order} onAction={() => refetch()} />
                  ))
                )}
              </div>
            )}

            {activeTab === "forms" && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-violet-400" /> Маягт шалгах
                </h2>
                {formOrders.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 border border-dashed border-violet-900/30 rounded-xl bg-[#0d0d25]">
                    Маягт шалгах захиалга байхгүй
                  </div>
                ) : (
                  formOrders.map((order: any) => (
                    <FormCard key={order.id} order={order} onAction={() => refetch()} />
                  ))
                )}
              </div>
            )}

            {activeTab === "all" && (
              <div className="space-y-4">
                {/* Filter Bar */}
                <div className="bg-[#0d0d25] border border-violet-900/30 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 mb-1">
                    <SlidersHorizontal className="w-4 h-4 text-violet-400" />
                    <span className="text-sm font-semibold text-violet-300">Шүүлтүүр</span>
                    {hasActiveFilters && (
                      <button
                        onClick={clearFilters}
                        className="ml-auto flex items-center gap-1 text-xs text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-2 py-1 rounded-lg transition-colors"
                      >
                        <X className="w-3 h-3" /> Цэвох
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        value={filterSearch}
                        onChange={(e) => setFilterSearch(e.target.value)}
                        placeholder="Нэр, имэйл, дугаар хайх..."
                        className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-gray-600 focus:border-violet-500 outline-none"
                      />
                      {filterSearch && (
                        <button onClick={() => setFilterSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {/* Status filter */}
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
                    >
                      <option value="all">Бүх төлөв</option>
                      <option value="pending">Хүлээгдэж буй</option>
                      <option value="payment_verifying">Төлбөр шалгаж буй</option>
                      <option value="payment_verified">Төлбөр баталгаажсан</option>
                      <option value="form_pending">Маягт хүлээгдэж буй</option>
                      <option value="form_submitted">Маягт илгээгдсэн</option>
                      <option value="processing">Боловсруулж буй</option>
                      <option value="completed">Дууссан</option>
                      <option value="rejected">Татгалзсан</option>
                      <option value="need_correction">Засвар шаардлагатай</option>
                      <option value="cancelled">Цуцлагдсан</option>
                    </select>

                    {/* Date filter */}
                    <select
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className="bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
                    >
                      <option value="all">Бүх цаг</option>
                      <option value="today">Өнөөдөр</option>
                      <option value="week">Сүүлийн 7 хоног</option>
                      <option value="month">Сүүлийн 30 хоног</option>
                    </select>
                  </div>

                  {/* Sort controls */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-500">Ангилах:</span>
                    {([
                      { key: "date_desc", label: "Огноо шинэ", icon: ArrowDown },
                      { key: "date_asc", label: "Огноо хууч", icon: ArrowUp },
                      { key: "price_desc", label: "Үнэ их", icon: ArrowDown },
                      { key: "price_asc", label: "Үнэ баг", icon: ArrowUp },
                    ] as const).map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        onClick={() => setSortBy(key)}
                        className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                          sortBy === key
                            ? "bg-violet-600 border-violet-500 text-white"
                            : "bg-transparent border-violet-900/40 text-gray-400 hover:border-violet-500 hover:text-white"
                        }`}
                      >
                        <Icon className="w-3 h-3" /> {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Results count */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">
                    {hasActiveFilters ? (
                      <><span className="text-violet-300 font-semibold">{filteredOrders.length}</span> захиалга олдсон (<span className="text-gray-500">{orders?.length || 0}</span>-аас)</>
                    ) : (
                      <>Нийт <span className="text-violet-300 font-semibold">{orders?.length || 0}</span> захиалга</>
                    )}
                  </span>
                </div>

                {/* Orders list */}
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 border border-dashed border-violet-900/30 rounded-xl bg-[#0d0d25]">
                    {hasActiveFilters ? "Шүүлтүүрт таарах захиалга байхгүй" : "Захиалга байхгүй"}
                  </div>
                ) : (
                  filteredOrders.map((order: any) => (
                    <OrderCard key={order.id} order={order} onStatusUpdate={() => refetch()} />
                  ))
                )}
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="space-y-6">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Bell className="w-5 h-5 text-blue-400" /> Custom Мэдэгдэл Илгээх
                </h2>
                <div className="bg-[#0d0d25] border border-violet-900/30 rounded-xl p-6 space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">Хүлээн авагч</label>
                    <select
                      value={notifUserId}
                      onChange={e => setNotifUserId(e.target.value)}
                      className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
                    >
                      <option value="">🌐 Бүх хэрэглэгчид</option>
                      {(allUsers as any[]).map((u: any) => (
                        <option key={u.id} value={String(u.id)}>
                          {u.name || "Нэргүй"} — {u.email || u.openId}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">Гарчиг *</label>
                    <input
                      type="text"
                      value={notifTitle}
                      onChange={e => setNotifTitle(e.target.value)}
                      placeholder="Мэдэгдлийн гарчиг..."
                      className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">Мессеж *</label>
                    <textarea
                      value={notifMessage}
                      onChange={e => setNotifMessage(e.target.value)}
                      placeholder="Мэдэгдлийн мессеж..."
                      rows={4}
                      className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-violet-500 resize-none"
                    />
                  </div>
                  {(notifTitle || notifMessage) && (
                    <div className="bg-violet-500/5 border border-violet-500/20 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-2">Урьдчилан харах:</p>
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                          <Bell className="w-4 h-4 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{notifTitle || "Гарчиг..."}</p>
                          <p className="text-gray-400 text-xs mt-0.5">{notifMessage || "Мессеж..."}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  <Button
                    onClick={() => {
                      if (!notifTitle.trim() || !notifMessage.trim()) {
                        toast.error("Гарчиг болон мессежийг бөглөнө үү");
                        return;
                      }
                      sendCustomNotif.mutate({
                        title: notifTitle.trim(),
                        message: notifMessage.trim(),
                        userId: notifUserId ? Number(notifUserId) : undefined,
                      });
                    }}
                    disabled={sendCustomNotif.isPending}
                    className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-bold"
                  >
                    {sendCustomNotif.isPending ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Илгээж байна...</>
                    ) : (
                      <><Send className="w-4 h-4 mr-2" /> {notifUserId ? "Хэрэглэгчид илгээх" : "Бүгдэд илгээх"}</>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {activeTab === "cdk" && (
              <CdkManager />
            )}

            {activeTab === "users" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-400" />
                    Бүртгүүлсэн хэрэглэгчид
                    <span className="text-sm text-gray-400 font-normal">(нийт {allUsers.length})</span>
                  </h2>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Нэр, имэйл хайх..."
                      value={userSearch}
                      onChange={e => setUserSearch(e.target.value)}
                      className="pl-9 pr-4 py-2 bg-[#0a0a1a] border border-violet-900/40 rounded-lg text-white text-sm placeholder-gray-500 focus:border-violet-500 outline-none w-64"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto rounded-xl border border-violet-900/30">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#0d0d25] border-b border-violet-900/30">
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">#</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">Нэр</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">Имэйл</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">Нэвтрэх арга</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">Дүрэм</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">Бүртгүүлсэн</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">Сүүлийн нэвтрэлт</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(allUsers as any[])
                        .filter((u: any) => {
                          if (!userSearch.trim()) return true;
                          const q = userSearch.toLowerCase();
                          return (u.name ?? "").toLowerCase().includes(q) || (u.email ?? "").toLowerCase().includes(q);
                        })
                        .map((u: any, idx: number) => (
                          <tr key={u.id} className="border-b border-violet-900/20 hover:bg-violet-900/10 transition-colors">
                            <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-violet-600/30 flex items-center justify-center text-violet-300 font-bold text-xs flex-shrink-0">
                                  {(u.name ?? "?")[0].toUpperCase()}
                                </div>
                                <span className="text-white font-medium">{u.name ?? "-"}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-300">{u.email ?? "-"}</td>
                            <td className="px-4 py-3 text-gray-400 text-xs">{u.loginMethod ?? "-"}</td>
                            <td className="px-4 py-3">
                              {u.role === "admin" ? (
                                <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-300 border border-red-500/30">Админ</span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-xs bg-gray-700/50 text-gray-400 border border-gray-600/30">Хэрэглэгч</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString("mn-MN")}</td>
                            <td className="px-4 py-3 text-gray-400 text-xs">{new Date(u.lastSignedIn).toLocaleDateString("mn-MN")}</td>
                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                  {allUsers.length === 0 && (
                    <div className="text-center py-12 text-gray-500">Хэрэглэгч бүртгүүлээгүй байна</div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "products" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <LayoutGrid className="w-5 h-5 text-fuchsia-400" />
                    Бүтээгдэхүүнийн зураг удирдах
                  </h2>
                  <div className="text-xs text-gray-500 bg-[#0d0d25] border border-violet-900/30 rounded-lg px-3 py-2">
                    Зөвлөмж: <span className="text-violet-300 font-medium">512×512px</span> · PNG (ил тод арын өнгөтэй) эсвэл JPG · хэмжээ хамгийн <span className="text-violet-300 font-medium">2MB</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allProducts.map((product: any) => (
                    <div key={product.id} className="bg-[#0d0d25] border border-violet-900/30 rounded-xl overflow-hidden">
                      {/* Image preview */}
                      <div className="relative h-40 flex items-center justify-center bg-[#0a0a1a]">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-24 h-24 object-contain"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-gray-600">
                            <ImagePlus className="w-10 h-10" />
                            <span className="text-xs">Зураг байхгүй</span>
                          </div>
                        )}
                        {uploadingId === product.id && (
                          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                          </div>
                        )}
                      </div>
                      {/* Info + upload + edit */}
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-1">
                          <p className="font-bold text-white text-sm">{product.name}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full border ml-2 shrink-0 ${
                            product.status === "active" ? "text-green-400 bg-green-400/10 border-green-400/30" :
                            product.status === "coming_soon" ? "text-yellow-400 bg-yellow-400/10 border-yellow-400/30" :
                            "text-gray-400 bg-gray-400/10 border-gray-400/30"
                          }`}>
                            {product.status === "active" ? "Идэвхтэй" : product.status === "coming_soon" ? "Удахгүй" : "Идэвхгүй"}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mb-1 line-clamp-1">{product.shortDescription}</p>
                        <p className="text-sm font-bold text-violet-400 mb-3">{product.priceMnt?.toLocaleString()}₮</p>
                        <div className="flex gap-2">
                          <label className="cursor-pointer flex-1">
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              disabled={uploadingId === product.id}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleImageUpload(product.id, file);
                                e.target.value = "";
                              }}
                            />
                            <div className={`flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                              uploadingId === product.id
                                ? "bg-violet-900/20 border-violet-900/30 text-gray-500 cursor-not-allowed"
                                : "bg-violet-600/20 border-violet-500/40 text-violet-300 hover:bg-violet-600/40 hover:border-violet-400 hover:text-white"
                            }`}>
                              {uploadingId === product.id ? (
                                <><Loader2 className="w-3 h-3 animate-spin" /> Байруулж байна...</>
                              ) : (
                                <><Upload className="w-3 h-3" /> Зураг</>
                              )}
                            </div>
                          </label>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditProduct(product)}
                            className="border-fuchsia-500/40 text-fuchsia-300 hover:bg-fuchsia-500/10 text-xs px-3 py-2 h-auto"
                          >
                            <FileText className="w-3 h-3 mr-1" /> Засах                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </>
        )}
      </div>

      {/* Edit Product Modal - outside main content but inside page wrapper */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setEditingProduct(null)}>
          <div className="bg-[#0d0d25] border border-violet-500/30 rounded-2xl p-6 w-full max-w-md space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-lg">Бүтээгдэхүүн засах</h3>
              <Button variant="ghost" size="sm" onClick={() => setEditingProduct(null)} className="text-gray-400 hover:text-white h-8 w-8 p-0">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Нэр</label>
                <input value={editForm.name} onChange={e => setEditForm(f => ({...f, name: e.target.value}))} className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-violet-500 outline-none" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Богино тайлбар</label>
                <input value={editForm.shortDescription} onChange={e => setEditForm(f => ({...f, shortDescription: e.target.value}))} className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-violet-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Үнэ (₮)</label>
                  <input type="number" value={editForm.priceMnt} onChange={e => setEditForm(f => ({...f, priceMnt: Number(e.target.value)}))} className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-violet-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Анхны үнэ (₮)</label>
                  <input type="number" value={editForm.originalPriceMnt} onChange={e => setEditForm(f => ({...f, originalPriceMnt: e.target.value}))} placeholder="Хямдралын үнэ" className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-violet-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Статус</label>
                  <select value={editForm.status} onChange={e => setEditForm(f => ({...f, status: e.target.value as any}))} className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none">
                    <option value="active">Идэвхтэй</option>
                    <option value="inactive">Идэвхгүй</option>
                    <option value="coming_soon">Тун удахгүй</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Онцлох</label>
                  <select value={editForm.featured} onChange={e => setEditForm(f => ({...f, featured: Number(e.target.value)}))} className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none">
                    <option value={0}>Үгүй</option>
                    <option value={1}>Тийм</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={saveEditProduct} disabled={updateProductDetails.isPending} className="flex-1 bg-violet-600 hover:bg-violet-700 text-white">
                {updateProductDetails.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Хадгалж байна...</> : "Хадгалах"}
              </Button>
              <Button variant="outline" onClick={() => setEditingProduct(null)} className="border-gray-700 text-gray-400">
                Болих
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
