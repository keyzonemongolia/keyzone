import { useState, useMemo } from "react";
import { useParams, useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";
import { ArrowLeft, Copy, Check, Loader2, ShieldCheck, Clock, CheckCircle2, Package, Landmark, AlertTriangle, MessageCircle, ListChecks, SendHorizonal } from "lucide-react";

const DURATION_DISCOUNTS: Record<number, number> = {
  1: 0,
  3: 10,
  6: 20,
  12: 30,
};

export default function Checkout() {
  const { slug } = useParams<{ slug: string }>();
  const [location, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const { data: product, isLoading } = trpc.products.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );

  // Read months from URL query param
  const searchParams = new URLSearchParams(location.split("?")[1] || "");
  const rawMonths = parseInt(searchParams.get("months") || "1", 10);
  const selectedMonths = [1, 3, 6, 12].includes(rawMonths) ? rawMonths : 1;

  // Step: "form" | "payment" | "done"
  const [step, setStep] = useState<"form" | "payment" | "done">("form");
  const [referenceCode, setReferenceCode] = useState<string>("");
  const [copiedFields, setCopiedFields] = useState<string[]>([]);

  const submitPaymentMut = trpc.orders.submitPayment.useMutation({
    onSuccess: () => {
      toast.success("Төлбөр мэдэгдэл илгээгдлээ!");
      navigate(`/order/${referenceCode}`);
    },
    onError: (err) => toast.error(err.message || "Алдаа гарлаа"),
  });

  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      setReferenceCode(data.referenceCode);
      setStep("payment");
      toast.success("Захиалга үүслээ! Одоо төлбөр хийнэ үү.");
    },
    onError: (err) => {
      toast.error(err.message || "Алдаа гарлаа");
    },
  });

  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    phone: "",
    accountEmail: "",
    notes: "",
  });

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFields(prev => [...prev, field]);
    toast.success("Хуулагдлаа!");
    setTimeout(() => {
      setCopiedFields(prev => prev.filter(f => f !== field));
    }, 2000);
  };

  const isFormValid = useMemo(() => {
    return formData.fullName.trim() !== "" &&
      formData.phone.trim() !== "" &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.accountEmail);
  }, [formData]);

  // Price calculation
  const basePrice = product?.priceMnt || 0;
  const discount = DURATION_DISCOUNTS[selectedMonths] ?? 0;
  const discountedMonthlyPrice = Math.round(basePrice * (1 - discount / 100));
  const totalPrice = discountedMonthlyPrice * selectedMonths;
  const originalTotal = basePrice * selectedMonths;
  const savedAmount = originalTotal - totalPrice;

  const handleCreateOrder = () => {
    if (!product || !isFormValid || !user) return;
    createOrder.mutate({
      productId: product.id,
      quantity: selectedMonths,
      customerName: formData.fullName,
      customerEmail: formData.accountEmail,
      customerPhone: formData.phone,
      accountEmail: formData.accountEmail || undefined,
      notes: formData.notes
        ? `${selectedMonths} сар | ${formData.notes}`
        : `${selectedMonths} сар`,
    });
  };

  const handleSubmitPayment = () => {
    if (!referenceCode) return;
    submitPaymentMut.mutate({ referenceCode });
  };

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8 text-violet-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center text-white p-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold mb-4">Нэвтрэх шаардлагатай</h2>
          <p className="text-gray-400 mb-6">Захиалга хийхийн тулд нэвтэрнэ үү.</p>
          <a href={getLoginUrl()}>
            <Button className="bg-violet-600 text-white hover:bg-violet-500 font-bold px-8 py-3">
              Нэвтрэх
            </Button>
          </a>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center text-white">
        <p>Бүтээгдэхүүн олдсонгүй</p>
      </div>
    );
  }

  const durationLabel = selectedMonths === 1 ? "1 сар" : `${selectedMonths} сар`;

  return (
    <div className="min-h-screen bg-[#0a0e27] text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#0d1235]/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          {step === "form" ? (
            <Link href={`/product/${slug}`}>
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                <ArrowLeft className="w-4 h-4 mr-2" /> Буцах
              </Button>
            </Link>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white"
              onClick={() => setStep("form")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Буцах
            </Button>
          )}
          <h1 className="text-lg font-bold">Захиалга хийх</h1>

          {/* Step indicator */}
          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className={`flex items-center gap-1 ${step === "form" ? "text-violet-400 font-semibold" : "text-green-400"}`}>
              {step !== "form" ? <CheckCircle2 className="w-4 h-4" /> : <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center font-bold">1</span>}
              Мэдээлэл
            </span>
            <span className="text-gray-600">→</span>
            <span className={`flex items-center gap-1 ${step === "payment" ? "text-violet-400 font-semibold" : step === "done" ? "text-green-400" : "text-gray-600"}`}>
              {step === "done" ? <CheckCircle2 className="w-4 h-4" /> : <span className={`w-5 h-5 rounded-full text-white text-xs flex items-center justify-center font-bold ${step === "payment" ? "bg-violet-600" : "bg-gray-700"}`}>2</span>}
              Төлбөр
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* ─── STEP 1: FORM ─── */}
        {step === "form" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Customer Info */}
            <div className="lg:col-span-2 space-y-6">
              <div className="border border-dashed border-violet-500/30 rounded-xl p-6 bg-[#0d1235]">
                <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full text-white flex items-center justify-center text-sm font-bold"
                    style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}
                  >1</span>
                  Хэрэглэгчийн мэдээлэл
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Нэр <span className="text-red-400">*</span></label>
                    <input
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="Таны нэр"
                      className="w-full bg-[#0a0e27] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Утас <span className="text-red-400">*</span></label>
                    <input
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+976 9XXXXXXX"
                      className="w-full bg-[#0a0e27] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">ChatGPT аккаунтын имэйл <span className="text-red-400">*</span></label>
                    <input
                      type="email"
                      value={formData.accountEmail}
                      onChange={(e) => setFormData({ ...formData, accountEmail: e.target.value })}
                      placeholder="Идэвхжүүлэх ChatGPT аккаунтын имэйл"
                      className="w-full bg-[#0a0e27] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Нэмэлт тэмдэглэл</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Нэмэлт хүсэлт..."
                      rows={2}
                      className="w-full bg-[#0a0e27] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Order Summary + Захиалах */}
            <div className="lg:col-span-1 space-y-6 h-fit lg:sticky lg:top-24">
              <div className="border border-dashed border-violet-500/30 rounded-xl p-6 bg-[#0d1235]">
                <h3 className="font-bold text-white mb-4 flex items-center gap-2"><Package className="w-4 h-4 text-violet-400" /> Захиалгын мэдээлэл</h3>
                <div className="space-y-3 border-b border-gray-800 pb-4 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Бүтээгдэхүүн:</span>
                    <span className="font-medium text-white">{product.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Хугацаа:</span>
                    <span className="font-medium text-violet-300">{durationLabel}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Хөнгөлөлт:</span>
                      <span className="font-medium text-emerald-400">-{discount}%</span>
                    </div>
                  )}
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Хэмнэлт:</span>
                      <span className="font-medium text-emerald-400">{savedAmount.toLocaleString()}₮</span>
                    </div>
                  )}
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-white">Нийт:</span>
                  <div className="flex items-baseline gap-2">
                    {discount > 0 && (
                      <span className="text-sm text-gray-500 line-through">{originalTotal.toLocaleString()}₮</span>
                    )}
                    <span className="text-2xl font-bold text-violet-400">{totalPrice.toLocaleString()}₮</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-violet-500/10 border border-violet-500/30 rounded-lg p-2 text-xs text-violet-400 mb-4">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Асуудал гарвал шийдвэрлэнэ</span>
                </div>

                {/* Захиалах button */}
                <Button
                  onClick={handleCreateOrder}
                  disabled={!isFormValid || createOrder.isPending}
                  className={`w-full py-4 text-lg font-bold rounded-xl transition-all ${
                    isFormValid && !createOrder.isPending
                      ? "text-white shadow-lg shadow-violet-500/20"
                      : "bg-gray-700 text-gray-400 cursor-not-allowed"
                  }`}
                  style={isFormValid && !createOrder.isPending ? {
                    background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)",
                  } : {}}
                >
                  {createOrder.isPending ? (
                    <><Loader2 className="animate-spin w-5 h-5 mr-2" /> Үүсгэж байна...</>
                  ) : (
                    "Захиалах →"
                  )}
                </Button>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4 text-violet-400" />
                <span>Баталгаажсаны дараа 5-15 минутанд идэвхжүүлнэ</span>
              </div>
            </div>
          </div>
        )}

        {/* ─── STEP 2: PAYMENT ─── */}
        {step === "payment" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Reference Code Banner */}
              <div className="border border-amber-500/50 rounded-xl p-5 bg-amber-500/10">
                  <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <h3 className="font-bold text-amber-300 text-base">Гүйлгээний утга — ЗААВАЛ бичнэ үү!</h3>
                </div>
                <p className="text-sm text-amber-200/80 mb-3">
                  Банкаар шилжүүлэхдээ гүйлгээний утга хэсэгт доорх захиалгын дугаарыг яг ийм байдлаар бичнэ үү. Энэ дугаараар таны төлбөрийг таньж баталгаажуулна.
                </p>
                <div className="flex items-center gap-3 bg-[#0a0e27] border border-amber-500/40 rounded-lg px-4 py-3">
                  <span className="text-2xl font-mono font-bold text-amber-300 tracking-widest flex-1">{referenceCode}</span>
                  <button
                    onClick={() => handleCopy(referenceCode, "ref")}
                    className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-3 py-1.5 rounded-lg text-sm font-medium transition"
                  >
                    {copiedFields.includes("ref") ? (
                      <><Check className="w-4 h-4" /> Хуулагдлаа</>
                    ) : (
                      <><Copy className="w-4 h-4" /> Хуулах</>
                    )}
                  </button>
                </div>
              </div>

              {/* QR + Steps */}
              <div className="border border-dashed border-violet-500/30 rounded-xl p-6 bg-[#0d1235]">
                <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full text-white flex items-center justify-center text-sm font-bold"
                    style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}
                  >2</span>
                  Төлбөр төлөх
                </h2>

                {/* QR Code with actual image */}
                <div className="bg-[#0a0e27] border border-dashed border-violet-500/50 rounded-xl p-6 text-center mb-6">
                  <p className="text-gray-400 mb-4 text-sm">Банкны аппаар QR кодыг уншуулна уу</p>
                  <div className="inline-block bg-white p-3 rounded-xl mb-4">
                    <img
                      src="/manus-storage/chatgpt-activation-qr_365c56e6.jpg"
                      alt="Төлбөрийн QR код"
                      className="w-48 h-48 object-contain"
                    />
                  </div>
                  <p className="font-bold text-2xl"
                    style={{
                      background: "linear-gradient(135deg, #a855f7 0%, #E91E8C 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    {totalPrice.toLocaleString()}₮
                  </p>
                </div>

                {/* Steps */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-300 flex items-center gap-2"><ListChecks className="w-4 h-4 text-violet-400" /> Төлбөр төлөх заавар:</h3>
                  {[
                    "Банкны аппаа нээнэ үү",
                    "QR код уншуулах хэсгийг сонгоно",
                    "Дээрх QR кодыг уншуулна",
                    "Дүнг шалгаад баталгаажуулна",
                    `Гүйлгээний утга хэсэгт "${referenceCode}" гэж бичнэ`,
                    "Доорх \"Төлбөр илгээсэн\" товчийг дарна",
                  ].map((s, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${i === 4 ? "bg-amber-500/30 text-amber-400" : "bg-violet-500/20 text-violet-400"}`}>
                        {i + 1}
                      </span>
                      <span className={`text-sm ${i === 4 ? "text-amber-300 font-semibold" : "text-gray-400"}`}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warning */}
              <div className="border border-orange-500/30 rounded-xl p-5 bg-orange-500/5">
                <h3 className="font-bold text-orange-400 mb-2 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Анхаарулга</h3>
                <ul className="space-y-1 text-sm text-gray-400">
                  <li>• Гүйлгээний дүнг өөрчлөхгүй байна уу</li>
                  <li>• Гүйлгээний утга дээр <span className="text-amber-300 font-semibold">{referenceCode}</span>-г яг бичнэ үү</li>
                  <li>• Төлбөр баталгаажсаны дараа 5-15 минутанд идэвхжүүлнэ</li>
                  <li>• Асуудал гарвал бидэнтэй холбогдоно уу</li>
                </ul>
              </div>
            </div>

            {/* Right: Bank Info + Submit */}
            <div className="lg:col-span-1 space-y-6 h-fit lg:sticky lg:top-24">
              {/* Order Summary */}
              <div className="border border-dashed border-violet-500/30 rounded-xl p-5 bg-[#0d1235]">
                <h3 className="font-bold text-white mb-3 text-sm flex items-center gap-2"><Package className="w-4 h-4 text-violet-400" /> Захиалгын мэдээлэл</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Захиалгын дугаар:</span>
                    <span className="font-mono font-bold text-violet-300">{referenceCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Бүтээгдэхүүн:</span>
                    <span className="font-medium text-white">{product.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Хугацаа:</span>
                    <span className="font-medium text-violet-300">{durationLabel}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Хэмнэлт:</span>
                      <span className="font-medium text-emerald-400">-{savedAmount.toLocaleString()}₮</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-gray-800 pt-2 mt-1">
                    <span className="text-gray-400">Нийт:</span>
                    <span className="font-bold text-violet-400">{totalPrice.toLocaleString()}₮</span>
                  </div>
                </div>
              </div>

              {/* Bank Details */}
              <div className="border border-dashed border-blue-500/30 rounded-xl p-6 bg-[#0d1235]">
                <h3 className="font-bold text-white mb-4 flex items-center gap-2"><Landmark className="w-4 h-4 text-blue-400" /> Дансны мэдээлэл</h3>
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
                          onClick={() => handleCopy(item.value, item.key)}
                          className="p-1 hover:bg-gray-700 rounded transition"
                        >
                          {copiedFields.includes(item.key) ? (
                            <Check className="w-4 h-4 text-violet-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="border-t border-gray-800 pt-3">
                    <label className="text-xs text-gray-500 font-medium">Шилжүүлэх дүн</label>
                    <div className="flex items-center justify-between bg-violet-500/10 p-2.5 rounded-lg mt-1 border border-dashed border-violet-500/50">
                      <span className="text-sm font-bold text-violet-400">{totalPrice.toLocaleString()}₮</span>
                      <button
                        onClick={() => handleCopy(totalPrice.toString(), "amount")}
                        className="p-1 hover:bg-violet-500/20 rounded transition"
                      >
                        {copiedFields.includes("amount") ? (
                          <Check className="w-4 h-4 text-violet-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-violet-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Reference code copy in bank info */}
                  <div className="border-t border-gray-800 pt-3">
                    <label className="text-xs text-amber-400 font-semibold flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Гүйлгээний утга (ЗААВАЛ)</label>
                    <div className="flex items-center justify-between bg-amber-500/10 p-2.5 rounded-lg mt-1 border border-amber-500/40">
                      <span className="text-sm font-bold text-amber-300 font-mono">{referenceCode}</span>
                      <button
                        onClick={() => handleCopy(referenceCode, "ref2")}
                        className="p-1 hover:bg-amber-500/20 rounded transition"
                      >
                        {copiedFields.includes("ref2") ? (
                          <Check className="w-4 h-4 text-amber-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-amber-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4 text-violet-400" />
                <span>Баталгаажсаны дараа 5-15 минутанд идэвхжүүлнэ</span>
              </div>

              {/* Submit Payment Button */}
              <Button
                onClick={handleSubmitPayment}
                disabled={submitPaymentMut.isPending}
                className="w-full py-4 text-lg font-bold rounded-xl text-white shadow-lg shadow-violet-500/20 transition-all"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)" }}
              >
                {submitPaymentMut.isPending ? (
                  <><Loader2 className="animate-spin w-5 h-5 mr-2" /> Илгээж байна...</>
                ) : (
                  <><SendHorizonal className="w-4 h-4 mr-2" /> Төлбөр илгээсэн</>
                )}
              </Button>

              <a href="https://m.me/544644335405808" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full border-dashed border-gray-600 text-gray-400 hover:border-violet-500 hover:text-violet-400">
                  <><MessageCircle className="w-4 h-4 mr-2" /> Чатлах</>
                </Button>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
