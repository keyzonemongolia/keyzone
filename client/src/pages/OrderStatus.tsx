import { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  ArrowLeft, Loader2, Clock, CheckCircle, Package,
  AlertTriangle, DollarSign, Copy, Check, ShieldCheck,
  FileText, RefreshCw, XCircle
} from "lucide-react";
import ActivationGuide from "@/components/ActivationGuide";
import ReviewForm from "@/components/ReviewForm";

const STATUS_CONFIG: Record<string, { label: string; desc: string; color: string; bg: string; icon: any }> = {
  pending: {
    label: "Хүлээгдэж буй",
    desc: "Таны захиалга хүлээн авагдлаа. Төлбөрөө шилжүүлсний дараа 'Төлбөр илгээсэн' товч дарна уу.",
    color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30", icon: Clock
  },
  payment_verifying: {
    label: "Төлбөр шалгаж байна",
    desc: "Таны төлбөрийг шалгахаар илгээлээ. Админ баталгаажуулсны дараа дараагийн алхам руу шилжинэ.",
    color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/30", icon: DollarSign
  },
  payment_verified: {
    label: "Төлбөр баталгаажсан",
    desc: "Таны төлбөр баталгаажлаа! Одоо session мэдээлэл илгээх шаардлагатай.",
    color: "text-cyan-400", bg: "bg-cyan-400/10 border-cyan-400/30", icon: ShieldCheck
  },
  form_pending: {
    label: "Маягт хүлээгдэж буй",
    desc: "Session мэдээлэл илгээх шаардлагатай.",
    color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/30", icon: FileText
  },
  form_submitted: {
    label: "Маягт илгээгдсэн",
    desc: "Таны session мэдээлэл амжилттай илгээгдлээ. Админ шалгаж байна.",
    color: "text-indigo-400", bg: "bg-indigo-400/10 border-indigo-400/30", icon: FileText
  },
  processing: {
    label: "Боловсруулж буй",
    desc: "Таны захиалга боловсруулагдаж байна. Идэвхжүүлэлт удахгүй дуусна.",
    color: "text-purple-400", bg: "bg-purple-400/10 border-purple-400/30", icon: Package
  },
  completed: {
    label: "Амжилттай",
    desc: "Таны захиалга амжилттай идэвхжүүлэгдлээ! Баярлалаа.",
    color: "text-[#7cff01]", bg: "bg-[#7cff01]/10 border-[#7cff01]/30", icon: CheckCircle
  },
  rejected: {
    label: "Татгалзсан",
    desc: "Таны захиалга татгалзагдлаа. Дэлгэрэнгүй мэдээлэл доор харна уу.",
    color: "text-red-400", bg: "bg-red-400/10 border-red-400/30", icon: XCircle
  },
  need_correction: {
    label: "Засвар шаардлагатай",
    desc: "Таны session мэдээлэлд алдаа байна. Дахин илгээнэ үү.",
    color: "text-amber-400", bg: "bg-amber-400/10 border-amber-400/30", icon: RefreshCw
  },
  cancelled: {
    label: "Цуцлагдсан",
    desc: "Захиалга цуцлагдсан.",
    color: "text-gray-400", bg: "bg-gray-400/10 border-gray-400/30", icon: AlertTriangle
  },
};

export default function OrderStatus() {
  const { reference } = useParams<{ reference: string }>();
  const [copiedRef, setCopiedRef] = useState(false);

  const [prevStatus, setPrevStatus] = useState<string | null>(null);

  const { data: order, isLoading } = trpc.orders.getByReference.useQuery(
    { referenceCode: reference || "" },
    {
      enabled: !!reference,
      // Poll faster when actively processing (waiting for autosubai result)
      refetchInterval: (data) => {
        const status = (data as any)?.status;
        if (status === "processing") return 2000;  // 2s — activation in progress
        if (status === "payment_verifying") return 4000; // 4s — waiting admin
        if (["completed", "rejected", "cancelled"].includes(status)) return false; // stop
        return 5000;
      },
    }
  );

  // Show toast when status transitions to completed
  useEffect(() => {
    if (!order) return;
    if (prevStatus && prevStatus !== order.status && order.status === "completed") {
      toast.success("ChatGPT Plus амжилттай идэвхжлээ! 🎉");
    }
    if (prevStatus !== order.status) setPrevStatus(order.status);
  }, [order?.status]);

  const [, navigate] = useLocation();

  const submitPayment = trpc.orders.submitPayment.useMutation({
    onSuccess: () => toast.success("Төлбөр илгээсэн гэж мэдэгдлээ!"),
    onError: (err) => toast.error(err.message),
  });

  // Auto-redirect to activation form when payment is verified
  useEffect(() => {
    if (order && ["payment_verified", "form_pending", "need_correction"].includes(order.status)) {
      const timer = setTimeout(() => navigate(`/activate/${reference}`), 1500);
      return () => clearTimeout(timer);
    }
  }, [order?.status, reference, navigate]);

  const copyRef = () => {
    if (!reference) return;
    navigator.clipboard.writeText(reference);
    setCopiedRef(true);
    toast.success("Хуулагдлаа!");
    setTimeout(() => setCopiedRef(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8 text-[#7cff01]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Захиалга олдсонгүй</h2>
          <p className="text-gray-400 mb-6">Захиалгын дугаараа шалгана уу.</p>
          <Link href="/"><Button className="bg-[#7cff01] text-black hover:bg-[#6be000]">Нүүр хуудас</Button></Link>
        </div>
      </div>
    );
  }

  const st = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const Icon = st.icon;

  // Progress steps for new flow
  const progressSteps = [
    { key: "ordered", label: "Захиалга хүлээн авсан", done: true },
    { key: "payment", label: "Төлбөр баталгаажсан", done: ["payment_verified", "form_pending", "form_submitted", "processing", "completed"].includes(order.status) },
    { key: "form", label: "Session илгээсэн", done: ["form_submitted", "processing", "completed"].includes(order.status) },
    { key: "processing", label: "Идэвхжүүлж байна", done: ["processing", "completed"].includes(order.status) },
    { key: "completed", label: "Амжилттай", done: order.status === "completed" },
  ];

  // Show form link for payment_verified, form_pending, or need_correction (all products)
  const showFormLink = ["payment_verified", "form_pending", "need_correction"].includes(order.status);

  return (
    <div className="min-h-screen bg-[#0a0e27] text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#0d1235]/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/"><Button variant="ghost" size="sm" className="text-gray-400 hover:text-white"><ArrowLeft className="w-4 h-4 mr-2" /> Нүүр</Button></Link>
          <h1 className="text-lg font-bold">Захиалгын төлөв</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Reference */}
        <div className="border border-dashed border-[#7cff01]/30 rounded-xl p-6 bg-[#0d1235] text-center">
          <p className="text-sm text-gray-400 mb-2">Захиалгын дугаар</p>
          <div className="flex items-center justify-center gap-3">
            <span className="text-3xl font-mono font-bold text-[#7cff01]">{reference}</span>
            <button onClick={copyRef} className="p-2 hover:bg-gray-800 rounded-lg transition">
              {copiedRef ? <Check className="w-5 h-5 text-[#7cff01]" /> : <Copy className="w-5 h-5 text-gray-500" />}
            </button>
          </div>
          <div className="flex items-center justify-center gap-2 mt-2">
            <div className="w-2 h-2 rounded-full bg-[#7cff01] animate-pulse" />
            <p className="text-xs text-gray-500">Автоматаар 5 секунд тутамд шинэчлэгдэнэ</p>
          </div>
        </div>

        {/* Status */}
        <div className={`border border-dashed rounded-xl p-6 ${st.bg}`}>
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full ${st.bg} flex items-center justify-center`}>
              <Icon className={`w-8 h-8 ${st.color}`} />
            </div>
            <div>
              <h2 className={`text-2xl font-bold ${st.color}`}>{st.label}</h2>
              <p className="text-gray-400 mt-1">{st.desc}</p>
            </div>
          </div>
        </div>

        {/* Bank info + reference code - shown for pending and payment_verifying */}
        {["pending", "payment_verifying"].includes(order.status) && (
          <div className="border border-dashed border-blue-500/30 rounded-xl p-6 bg-[#0d1235]">
            <h3 className="font-bold text-white mb-4">🏦 Дансны мэдээлэл</h3>
            {/* QR Code */}
            <div className="flex justify-center mb-4">
              <div className="bg-white rounded-xl p-2 inline-block">
                <img
                  src="/manus-storage/chatgpt-activation-qr_365c56e6.jpg"
                  alt="Төлбөрийн QR код"
                  className="w-40 h-40 object-contain"
                />
              </div>
            </div>
            <p className="text-center text-xs text-gray-400 mb-4">QR кодыг уншуулж эсвэл дансны мэдээллийг хуулж шилжүүлэг хийнэ үү</p>
            <div className="space-y-3">
              {[
                { label: "Банк", value: "Төрийн банк", key: "bank" },
                { label: "Данс эзэмшигч", value: "З.Өсөхбаяр", key: "holder" },
                { label: "Дансны дугаар (IBAN)", value: "MN780034180000447223", key: "account" },
              ].map((item) => (
                <div key={item.key}>
                  <label className="text-xs text-gray-500 font-medium">{item.label}</label>
                  <div className="flex items-center justify-between bg-[#0a0e27] p-2.5 rounded-lg mt-1 border border-gray-800">
                    <span className="text-sm font-medium text-white">{item.value}</span>
                    <button
                      onClick={() => { navigator.clipboard.writeText(item.value); toast.success("Хуулагдлаа!"); }}
                      className="p-1 hover:bg-gray-700 rounded transition"
                    >
                      <Copy className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="border-t border-gray-800 pt-3">
                <label className="text-xs text-gray-500 font-medium">Шилжүүлэх дүн</label>
                <div className="flex items-center justify-between bg-violet-500/10 p-2.5 rounded-lg mt-1 border border-dashed border-violet-500/50">
                  <span className="text-sm font-bold text-violet-400">{order.totalPrice?.toLocaleString()}₮</span>
                  <button
                    onClick={() => { navigator.clipboard.writeText(order.totalPrice?.toString() || ""); toast.success("Хуулагдлаа!"); }}
                    className="p-1 hover:bg-violet-500/20 rounded transition"
                  >
                    <Copy className="w-4 h-4 text-violet-400" />
                  </button>
                </div>
              </div>
              <div className="border-t border-gray-800 pt-3">
                <label className="text-xs text-gray-500 font-medium">📌 Гүйлгээний утга (Захиалгын код)</label>
                <div className="flex items-center justify-between bg-amber-500/10 p-2.5 rounded-lg mt-1 border border-dashed border-amber-500/40">
                  <span className="text-sm font-bold text-amber-300 font-mono">{reference}</span>
                  <button
                    onClick={copyRef}
                    className="p-1.5 hover:bg-amber-500/20 rounded-lg transition"
                    title="Хуулах"
                  >
                    {copiedRef ? <Check className="w-4 h-4 text-amber-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
                  </button>
                </div>
                <p className="text-xs text-gray-600 mt-1">Төлбөр шилжүүлэхдээ гүйлгээний утганд энэ кодыг бичнэ үү.</p>
              </div>
            </div>
          </div>
        )}

        {/* Waiting animation for payment_verifying */}
        {order.status === "payment_verifying" && (
          <div className="border border-dashed border-blue-400/30 rounded-xl p-8 bg-blue-400/5 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full border-4 border-blue-400/20 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-blue-400 mb-2">Төлбөр шалгагдаж байна...</h3>
            <p className="text-gray-400 text-sm">Админ таны төлбөрийг баталгаажуулах хүртэл хүлээнэ үү. Та юу ч хийх шаардлагагүй.</p>
            <p className="text-gray-500 text-xs mt-2">Төлбөр баталгаажсаны дараа автоматаар маягт бөлгөх хуудас руу шилжинэ.</p>
          </div>
        )}

        {/* Processing screen — auto-activation running */}
        {order.status === "processing" && (
          <div className="border border-dashed border-violet-500/30 rounded-xl p-8 bg-violet-500/5 text-center">
            <div className="flex justify-center mb-5">
              <div className="w-24 h-24 rounded-full bg-violet-500/10 border-2 border-violet-500/30 flex items-center justify-center animate-pulse">
                <Loader2 className="w-12 h-12 text-violet-400 animate-spin" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-violet-300 mb-2">ChatGPT Plus идэвхжүүлж байна...</h3>
            <p className="text-gray-400 text-sm mb-4">Таны аккаунтыг амжилттай идэвхжүүлж байна. Хуудсыг хаахгүй байна уу.</p>
            <div className="flex gap-2 justify-center">
              {[0,1,2].map(i => (
                <div key={i} className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
            <p className="text-gray-600 text-xs mt-4">Энэ хуудас 2 секунд тутамд автоматаар шинэчлэгдэнэ.</p>
          </div>
        )}

        {/* Completed — full success screen */}
        {order.status === "completed" && (
          <div className="border border-dashed border-green-500/30 rounded-xl p-8 bg-green-500/5 text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-green-300 mb-2">ChatGPT Plus амжилттай идэвхжлээ! 🎉</h3>
            <p className="text-gray-300 text-sm mb-4">Таны аккаунт амжилттай идэвхжлээ. Доорх зааврыг даган апп дээрээ шалгаарай.</p>
            {order.expiresAt && (
              <div className="inline-block border border-dashed border-green-500/30 rounded-xl px-6 py-3 bg-[#0d1235] mb-2">
                <p className="text-xs text-gray-400 mb-1">Дуусах огноо</p>
                <p className="text-xl font-mono font-bold text-green-400">{new Date(order.expiresAt).toLocaleDateString("mn-MN")}</p>
              </div>
            )}
          </div>
        )}

        {/* Admin notes if rejected or need_correction */}
        {(order.status === "rejected" || order.status === "need_correction") && order.adminNotes && (
          <div className={`border border-dashed rounded-xl p-6 ${order.status === "rejected" ? "border-red-400/30 bg-red-400/5" : "border-amber-400/30 bg-amber-400/5"}`}>
            <h3 className="font-bold mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Админ тэмдэглэл
            </h3>
            <p className="text-gray-300 text-sm">{order.adminNotes}</p>
          </div>
        )}

        {/* Progress */}
        <div className="border border-dashed border-gray-700 rounded-xl p-6 bg-[#0d1235]">
          <h3 className="font-bold mb-4">📋 Захиалгын явц</h3>
          <div className="space-y-4">
            {progressSteps.map((step, idx) => (
              <div key={step.key} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${step.done ? "bg-[#7cff01] text-black" : "bg-gray-800 text-gray-500"}`}>
                  {step.done ? <CheckCircle className="w-4 h-4" /> : <span className="text-sm">{idx + 1}</span>}
                </div>
                <span className={step.done ? "text-white font-medium" : "text-gray-500"}>{step.label}</span>
                {idx < progressSteps.length - 1 && <div className={`flex-1 h-px ${step.done ? "bg-[#7cff01]/30" : "bg-gray-800"}`} />}
              </div>
            ))}
          </div>
        </div>

        {/* Order Details */}
        <div className="border border-dashed border-gray-700 rounded-xl p-6 bg-[#0d1235]">
          <h3 className="font-bold mb-4">📦 Захиалгын дэлгэрэнгүй</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-xs text-gray-500">Бүтээгдэхүүн</p><p className="text-sm font-medium">{order.product?.name || "-"}</p></div>
            <div><p className="text-xs text-gray-500">Нийт дүн</p><p className="text-sm font-medium text-[#7cff01]">{order.totalPrice?.toLocaleString()}₮</p></div>
            <div><p className="text-xs text-gray-500">Огноо</p><p className="text-sm font-medium">{new Date(order.createdAt).toLocaleString("mn-MN")}</p></div>
            <div><p className="text-xs text-gray-500">Хэрэглэгч</p><p className="text-sm font-medium">{order.customerName || "-"}</p></div>
            {order.paymentVerifiedAt && (
              <div><p className="text-xs text-gray-500">Төлбөр баталгаажсан</p><p className="text-sm font-medium">{new Date(order.paymentVerifiedAt).toLocaleString("mn-MN")}</p></div>
            )}
            {order.formSubmittedAt && (
              <div><p className="text-xs text-gray-500">Маягт илгээсэн</p><p className="text-sm font-medium">{new Date(order.formSubmittedAt).toLocaleString("mn-MN")}</p></div>
            )}
            {order.activatedAt && (
              <div><p className="text-xs text-gray-500">Идэвхжүүлсэн</p><p className="text-sm font-medium">{new Date(order.activatedAt).toLocaleString("mn-MN")}</p></div>
            )}
            {order.expiresAt && (
              <div><p className="text-xs text-gray-500">Дуусах хугацаа</p><p className="text-sm font-medium text-amber-400">{new Date(order.expiresAt).toLocaleString("mn-MN")}</p></div>
            )}
          </div>
        </div>

        {/* Activation Guide for completed ChatGPT Plus orders */}
        {order.status === "completed" && (
          (order.product?.name?.toLowerCase().includes("chatgpt") ||
           order.product?.slug?.includes("chatgpt")) && (
            <ActivationGuide
              expiresAt={order.expiresAt}
              productName={order.product?.name}
            />
          )
        )}

        {/* Review section for completed orders */}
        {order.status === "completed" && (
          <ReviewForm
            orderId={order.id}
            productId={order.productId}
            productName={order.product?.name}
          />
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {order.status === "pending" && (
            <Button
              onClick={() => submitPayment.mutate({ referenceCode: reference || "" })}
              disabled={submitPayment.isPending}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3"
            >
              {submitPayment.isPending ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
              💳 Төлбөр илгээсэн
            </Button>
          )}
          {showFormLink && (
            <Link href={`/activate/${reference}`} className="flex-1">
              <Button className="w-full bg-[#7cff01] text-black hover:bg-[#6be000] font-bold py-3">
                🔑 Session илгээх
              </Button>
            </Link>
          )}
          {order.status === "form_submitted" && (
            <div className="flex-1 border border-dashed border-indigo-400/30 rounded-xl p-4 bg-indigo-400/5 text-center">
              <p className="text-indigo-400 font-medium">✅ Захиалга амжилттай илгээгдлээ</p>
              <p className="text-gray-500 text-xs mt-1">Админ шалгаж байна. Энэ хуудас автоматаар шинэчлэгдэнэ.</p>
            </div>
          )}
          <Link href="/account" className="flex-1">
            <Button variant="outline" className="w-full border-dashed border-gray-600 text-gray-300 hover:bg-gray-800 py-3">
              Миний захиалга
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
