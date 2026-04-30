import { useState, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CheckCircle, AlertTriangle, ArrowLeft, Loader2, ExternalLink, ShieldCheck, Smartphone, Monitor, RefreshCw, Trash2, Download, Crown } from "lucide-react";
import { Link } from "wouter";

export default function ActivationForm() {
  const { reference } = useParams<{ reference: string }>();
  const [, navigate] = useLocation();
  const { data: order, isLoading } = trpc.orders.getByReference.useQuery(
    { referenceCode: reference || "" },
    { enabled: !!reference }
  );

  const [accountEmail, setAccountEmail] = useState("");
  const [sessionJson, setSessionJson] = useState("");
  // State machine: idle | activating | success | error | pending_admin
  const [screen, setScreen] = useState<"form" | "activating" | "success" | "error" | "pending_admin">("form");
  const [activationResult, setActivationResult] = useState<{ expiresAt?: Date; error?: string } | null>(null);

  const [check1, setCheck1] = useState(false);
  const [check2, setCheck2] = useState(false);
  const [check3, setCheck3] = useState(false);

  const submitSession = trpc.orders.submitSession.useMutation({
    onSuccess: (data) => {
      if (data.activated && data.expiresAt) {
        setActivationResult({ expiresAt: new Date(data.expiresAt) });
        setScreen("success");
      } else if (!data.activated && data.activationError) {
        setActivationResult({ error: data.activationError });
        setScreen("error");
      } else {
        // No token available — admin will activate manually
        setScreen("pending_admin");
      }
    },
    onError: (err) => {
      setActivationResult({ error: err.message });
      setScreen("error");
    },
    onMutate: () => {
      setScreen("activating");
    },
  });

  const jsonValidation = useMemo(() => {
    const raw = sessionJson.trim();
    if (!raw) return { valid: false, error: "", hint: "" };

    // Must start with '{'
    if (!raw.startsWith("{")) {
      return { valid: false, error: "Текст '{' тэмдэгтээр эхлэх ёстой. Зөвхөн JSON хэсгийг хуулна уу.", hint: "" };
    }

    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch (e: any) {
      const msg = e?.message ?? "";
      const posMatch = msg.match(/position (\d+)/);
      const pos = posMatch ? parseInt(posMatch[1]) : null;
      const snippet = pos !== null ? raw.substring(Math.max(0, pos - 15), pos + 15) : "";
      return {
        valid: false,
        error: "JSON формат буруу байна. Бүх текстийг хуулсан эсэхээ шалгана уу.",
        hint: snippet ? `Алдаа байрлал: ...${snippet}...` : "",
      };
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { valid: false, error: "JSON объект байх ёстой (массив биш)", hint: "" };
    }

    // Check accessToken — required by autosubai.com
    const accessToken = parsed.accessToken ?? parsed.access_token;
    if (!accessToken) {
      return {
        valid: false,
        error: "'accessToken' талбар олдсонгүй.",
        hint: "ChatGPT-ийн /api/auth/session хуудасны бүх текстийг хуулсан эсэхийг шалгана уу.",
      };
    }
    if (typeof accessToken !== "string" || !accessToken.startsWith("eyJ")) {
      return {
        valid: false,
        error: "'accessToken' буруу байна — 'eyJ'-ээр эхлэх JWT байх ёстой.",
        hint: "Зөв хуудаснаас хуулсан эсэхийг шалгана уу.",
      };
    }

    // Check user object
    if (!parsed.user || typeof parsed.user !== "object") {
      return {
        valid: false,
        error: "'user' талбар олдсонгүй.",
        hint: "Бүрэн session JSON хуулаагүй байж болно. Ctrl+A → Ctrl+C дахин хийнэ үү.",
      };
    }
    if (!parsed.user.email) {
      return {
        valid: false,
        error: "'user.email' талбар олдсонгүй.",
        hint: "Зөв ChatGPT session JSON байх ёстой.",
      };
    }

    // Check expires
    if (!parsed.expires) {
      return {
        valid: false,
        error: "'expires' талбар олдсонгүй — session мэдээлэл дутуу байна.",
        hint: "Бүх текстийг хуулсан эсэхийг шалгана уу.",
      };
    }

    // Check session is not expired
    const expiresDate = new Date(parsed.expires);
    if (!isNaN(expiresDate.getTime()) && expiresDate < new Date()) {
      return {
        valid: false,
        error: `Session хугацаа дууссан байна (${expiresDate.toLocaleString()}).`,
        hint: "ChatGPT-ээс дахин нэвтэрч шинэ session авна уу.",
      };
    }

    return {
      valid: true,
      error: "",
      hint: `✓ Email: ${parsed.user.email}`,
    };
  }, [sessionJson]);

  const isValidEmail = useMemo(() => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accountEmail);
  }, [accountEmail]);

  const allChecked = check1 && check2 && check3;
  const canSubmit = jsonValidation.valid && isValidEmail && allChecked && screen === "form";

  const handleSubmit = () => {
    if (!canSubmit || !reference) return;
    submitSession.mutate({ referenceCode: reference, sessionJson, accountEmail });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8 text-violet-500" />
      </div>
    );
  }

  // ── ACTIVATING screen ─────────────────────────────────────────────────────
  if (screen === "activating") {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white flex items-center justify-center">
        <div className="text-center max-w-lg px-4">
          <div className="w-24 h-24 rounded-full bg-violet-500/10 border-2 border-violet-500/30 flex items-center justify-center mx-auto mb-6 animate-pulse">
            <Loader2 className="animate-spin w-12 h-12 text-violet-400" />
          </div>
          <h1 className="text-2xl font-bold mb-3">ChatGPT Plus идэвхжүүлж байна...</h1>
          <p className="text-gray-300 mb-2">Таны аккаунтыг автоматаар идэвхжүүлж байна.</p>
          <div className="mt-4 p-4 bg-violet-500/10 border border-violet-500/20 rounded-xl">
            <p className="text-violet-300 font-semibold text-lg mb-1">Хамгийн их 3 минут хүлэнэ уу</p>
            <p className="text-gray-400 text-sm">Тухайн цагтаас хариу ирвэл шууд тэр хариун дээр үндэслэн дараагийн алхамыг шийднэ.</p>
          </div>
          <p className="text-yellow-400/80 text-sm mt-4 font-medium">⚠️ Хуудсыг хаахгүй байна уу — хариу иртэл шууд мэдэгдэнэ.</p>
          <div className="mt-6 flex gap-2 justify-center">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── ERROR screen ──────────────────────────────────────────────────────────
  if (screen === "error") {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white">
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-10 h-10 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold mb-3 text-red-300">Идэвхжүүлэлт амжилтгүй боллоо</h1>
          <p className="text-gray-400 mb-2">{activationResult?.error ?? "Тодорхойгүй алдаа гарлаа"}</p>
          <p className="text-gray-500 text-sm mb-6">Манай баг таны захиалгыг гарын аргаар идэвхжүүлэх болно. Та юу ч хийх шаардлагагүй.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/account">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white">Миний захиалга</Button>
            </Link>
            <a href="https://m.me/61573361608188" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800">Дэмжлэг авах</Button>
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ── PENDING ADMIN screen ──────────────────────────────────────────────────
  if (screen === "pending_admin") {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white">
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <div className="w-20 h-20 rounded-full bg-yellow-500/10 flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-10 h-10 text-yellow-400" />
          </div>
          <h1 className="text-2xl font-bold mb-3">Маягт амжилттай илгээгдлээ!</h1>
          <p className="text-gray-400 mb-2">Таны мэдээлэл хүлээн авлаа.</p>
          <p className="text-gray-400 mb-6">Манай баг <span className="text-yellow-400 font-semibold">5-15 минутад</span> идэвхжүүлэх болно. Та "Миний захиалга" хэсгээс төлвийг хянах боломжтой.</p>
          <div className="border border-dashed border-yellow-500/30 rounded-xl p-4 mb-6 bg-yellow-500/5 inline-block">
            <p className="text-sm text-gray-400 mb-1">Захиалгын дугаар</p>
            <p className="text-xl font-mono text-yellow-400">{reference}</p>
          </div>
          <div className="flex gap-3 justify-center">
            <Link href="/account">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white">Миний захиалга</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── SUCCESS screen ────────────────────────────────────────────────────────
  if (screen === "success") {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white">
        <div className="max-w-2xl mx-auto px-4 py-10">
          {/* Success header */}
          <div className="text-center mb-8">
            <div className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-12 h-12 text-green-400" />
            </div>
            <h1 className="text-3xl font-bold mb-3 text-green-300">ChatGPT Plus амжилттай идэвхжлээ! 🎉</h1>
            <p className="text-gray-300 mb-5">Таны аккаунт амжилттай идэвхжлээ. Доорх зааврыг даган апп дээрээ шалгаарай.</p>
            <div className="flex gap-4 justify-center mb-6">
              <div className="border border-dashed border-violet-500/30 rounded-xl p-4 bg-[#0d0d25]">
                <p className="text-sm text-gray-400 mb-1">Захиалгын дугаар</p>
                <p className="text-lg font-mono text-violet-400">{reference}</p>
              </div>
              {activationResult?.expiresAt && (
                <div className="border border-dashed border-green-500/30 rounded-xl p-4 bg-[#0d0d25]">
                  <p className="text-sm text-gray-400 mb-1">Дуусах огноо</p>
                  <p className="text-lg font-mono text-green-400">{activationResult.expiresAt.toLocaleDateString("mn-MN")}</p>
                </div>
              )}
            </div>
            <div className="flex gap-3 justify-center mb-10">
              <Link href="/account">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6">
                  Миний захиалга
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                  Нүүр хуудас
                </Button>
              </Link>
            </div>
          </div>

          {/* Verification guide */}
          <div className="border border-violet-500/20 rounded-2xl bg-[#0d0d25] overflow-hidden">
            <div className="bg-violet-900/30 px-5 py-4 border-b border-violet-500/20">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                <h2 className="font-bold text-white text-lg">ChatGPT Plus идэвхжсэнийг хэрхэн шалгах вэ?</h2>
              </div>
              <p className="text-gray-400 text-sm mt-1">Идэвхжүүлэлт дууссаны дараа доорх зааврыг дагана уу</p>
            </div>

            <div className="p-5 space-y-6">
              {/* iPhone App */}
              <div className="rounded-xl border border-gray-700/50 bg-[#0a0a1a] p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center">
                    <Smartphone className="w-4 h-4 text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-white">iPhone — ChatGPT апп</h3>
                </div>
                <ol className="space-y-2 text-sm text-gray-300">
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">1.</span>ChatGPT аппыг нээнэ үү</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">2.</span>Доод баруун буланд байгаа <span className="text-white font-medium mx-1">профайл дүрс</span> дарна уу</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">3.</span><span className="text-yellow-400 font-semibold">"ChatGPT Plus"</span> гэсэн алтан тэмдэглэгээ харагдвал амжилттай идэвхжсэн байна</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">4.</span>Чат эхлүүлэхэд <span className="text-white font-medium mx-1">GPT-4o</span> сонголт гарч ирнэ</li>
                </ol>
              </div>

              {/* iPhone reinstall */}
              <div className="rounded-xl border border-orange-700/30 bg-orange-950/20 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-900/40 flex items-center justify-center">
                    <RefreshCw className="w-4 h-4 text-orange-400" />
                  </div>
                  <h3 className="font-semibold text-white">iPhone — Апп устгаад дахин татах</h3>
                  <span className="text-xs bg-orange-900/50 text-orange-300 px-2 py-0.5 rounded-full">Хэрэв харагдахгүй бол</span>
                </div>
                <ol className="space-y-2 text-sm text-gray-300">
                  <li className="flex gap-2"><span className="text-orange-400 font-bold flex-shrink-0">1.</span>Утасны <span className="text-white font-medium mx-1">Settings → General → iPhone Storage</span> руу орно уу</li>
                  <li className="flex gap-2"><span className="text-orange-400 font-bold flex-shrink-0">2.</span><span className="text-white font-medium">ChatGPT</span>-ийг олоод <span className="text-white font-medium mx-1">"Delete App"</span> дарна уу</li>
                  <li className="flex gap-2"><span className="text-orange-400 font-bold flex-shrink-0">3.</span><span className="text-white font-medium">App Store</span>-оос ChatGPT-г дахин татаж авна уу</li>
                  <li className="flex gap-2"><span className="text-orange-400 font-bold flex-shrink-0">4.</span>Нэвтэрч орохдоо <span className="text-yellow-400 font-medium">ижил имэйл хаяг</span>-аар нэвтэрнэ үү</li>
                  <li className="flex gap-2"><span className="text-orange-400 font-bold flex-shrink-0">5.</span>Профайл хэсэгт <span className="text-yellow-400 font-semibold">Plus</span> тэмдэглэгээ харагдана</li>
                </ol>
              </div>

              {/* Android App */}
              <div className="rounded-xl border border-gray-700/50 bg-[#0a0a1a] p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center">
                    <Smartphone className="w-4 h-4 text-green-400" />
                  </div>
                  <h3 className="font-semibold text-white">Android — ChatGPT апп</h3>
                </div>
                <ol className="space-y-2 text-sm text-gray-300">
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">1.</span>ChatGPT аппыг нээнэ үү</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">2.</span>Зүүн дээд буланд байгаа <span className="text-white font-medium mx-1">☰ цэс</span> дарна уу</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">3.</span>Профайл нэрийн доор <span className="text-yellow-400 font-semibold">"Plus"</span> гэсэн тэмдэглэгээ харагдвал амжилттай</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">4.</span>Шинэ чат эхлүүлэхэд <span className="text-white font-medium mx-1">GPT-4o</span> сонголт гарна</li>
                </ol>
              </div>

              {/* PC / Browser */}
              <div className="rounded-xl border border-gray-700/50 bg-[#0a0a1a] p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center">
                    <Monitor className="w-4 h-4 text-purple-400" />
                  </div>
                  <h3 className="font-semibold text-white">PC / Компьютер — chatgpt.com</h3>
                </div>
                <ol className="space-y-2 text-sm text-gray-300">
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">1.</span><a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">chatgpt.com</a> руу орж нэвтэрнэ үү</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">2.</span>Зүүн доод буланд байгаа <span className="text-white font-medium mx-1">профайл нэр</span> дарна уу</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">3.</span>Нэрийн доор <span className="text-yellow-400 font-semibold">"ChatGPT Plus"</span> гэж харагдвал амжилттай</li>
                  <li className="flex gap-2"><span className="text-violet-400 font-bold flex-shrink-0">4.</span>Чат эхлүүлэхэд дээд талд <span className="text-white font-medium mx-1">GPT-4o / GPT-4</span> сонголт байна</li>
                </ol>
              </div>

              {/* Help */}
              <div className="rounded-xl border border-violet-500/20 bg-violet-950/20 p-4 text-center">
                <p className="text-gray-400 text-sm mb-3">Асуудал гарсан уу? Биднтэй холбогдоно уу</p>
                <a
                  href="https://m.me/61573361608188"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Facebook Messenger-ээр холбогдох
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      {/* Header */}
      <div className="border-b border-violet-900/30 bg-[#0d0d25]/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href={`/order/${reference}`}>
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" /> Буцах
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-bold">ChatGPT Plus идэвхжүүлэх</h1>
            <p className="text-sm text-gray-400">Захиалга: {reference}</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Welcome */}
        <div className="border border-dashed border-violet-500/30 rounded-xl p-6 bg-[#0d0d25]">
          <p className="text-lg mb-2">Сайн байна уу 👋</p>
          <p className="text-gray-400">
            Манай <span className="text-violet-400 font-semibold">KeyZone</span> нь ChatGPT болон бусад digital лицензийг
            найдвартай, баталгаатайгаар хүргэдэг үйлчилгээ юм.
          </p>
          <div className="mt-4 p-4 bg-violet-500/10 rounded-lg border border-violet-500/20">
            <p className="text-violet-300 font-bold text-lg">💎 {order?.product?.name} – {order?.totalPrice?.toLocaleString()}₮</p>
            <div className="mt-2 space-y-1 text-sm text-gray-300">
              <p>✔️ Таны өөрийн аккаунт дээр идэвхжүүлнэ</p>
              <p>✔️ Асуудал гарвал шийдвэрлэнэ</p>
              <p>✔️ 5-15 минутад идэвхжүүлнэ</p>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            📌 Доорх зааврыг дагана үү
          </h2>

          {/* Tutorial Video */}
          <div className="border border-dashed border-violet-500/30 rounded-xl overflow-hidden bg-[#0d0d25]">
            <div className="px-5 pt-4 pb-2">
              <p className="text-sm font-semibold text-violet-300 flex items-center gap-2">
                🎥 Заавар бичлэг үзэх
              </p>
            </div>
            <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
              <iframe
                src="https://www.youtube.com/embed/YzO9SHyEd1E"
                title="Заавар бичлэг"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
                style={{ border: "none" }}
              />
            </div>
          </div>

          <div className="border border-yellow-500/30 rounded-xl p-5 bg-yellow-500/5">
            <h3 className="font-bold text-yellow-400 mb-3">✅ Эхлэхийн өмнө</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>• Өөрийн ChatGPT аккаунтаар нэвтэрсэн байх</li>
              <li>• Процесс дунд logout хийж болохгүй</li>
              <li>• Chrome browser дээр ашиглахыг зөвлөж байна</li>
            </ul>
          </div>

          <div className="border border-dashed border-blue-500/30 rounded-xl p-5 bg-blue-500/5">
            <h3 className="font-bold text-blue-400 mb-3">🚀 Алхам 1 — ChatGPT-д нэвтрэх</h3>
            <p className="text-sm text-gray-300 mb-3">PLUS эрх идэвхжүүлэх аккаунтаараа нэвтэрнэ.</p>
            <Button
              onClick={() => window.open("https://chatgpt.com", "_blank")}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <ExternalLink className="w-4 h-4 mr-2" /> ChatGPT руу очих
            </Button>
          </div>

          <div className="border border-dashed border-violet-500/30 rounded-xl p-5 bg-violet-500/5">
            <h3 className="font-bold text-violet-400 mb-3">🔐 Алхам 2 — Их тэкст авах</h3>
            <p className="text-sm text-gray-300 mb-3">Нэвтэрсэн үедээ доорх товчийг дарна:</p>
            <Button
              onClick={() => window.open("https://chatgpt.com/api/auth/session", "_blank")}
              className="bg-violet-600 hover:bg-violet-700 text-white"
            >
              <ExternalLink className="w-4 h-4 mr-2" /> Их тэкст авах
            </Button>
            <div className="mt-3 bg-[#0a0a1a] rounded-lg p-3 text-sm text-gray-400 space-y-1">
              <p>📌 Их тэкст харагдана:</p>
              <p>• Бүх тэкстийг сонгоно (Ctrl + A)</p>
              <p>• Бүгдийг хуулна (Ctrl + C)</p>
              <p>• Доорх их тэкст бөлгөх хэсэгт paste хийнэ</p>
            </div>
          </div>

          <div className="border border-dashed border-orange-500/30 rounded-xl p-5 bg-orange-500/5">
            <h3 className="font-bold text-orange-400 mb-3">⏳ Алхам 3 — Баталгаажихыг хүлээх</h3>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>• Logout хийхгүй</li>
              <li>• ChatGPT tab-аа refresh хийхгүй</li>
              <li>• Идэвхжүүлэлт дуусах хүртэл хүлээнэ</li>
            </ul>
          </div>

          <div className="border border-red-500/30 rounded-xl p-5 bg-red-500/5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-red-400 mb-1">ЧУХАЛ АНХААРУУЛГА</h3>
                <p className="text-sm text-gray-300">
                  🔹 Идэвхжүүлэлт бүрэн дуусах хүртэл logout хийж болохгүй!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="border border-dashed border-violet-500/30 rounded-xl p-6 bg-[#0d0d25] space-y-5">
          <h2 className="text-xl font-bold">📝 Мэдээлэл бөглөх</h2>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              ChatGPT имэйл хаяг <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              value={accountEmail}
              onChange={(e) => setAccountEmail(e.target.value)}
              placeholder="example@gmail.com"
              className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 outline-none transition-all"
            />
            {accountEmail && !isValidEmail && (
              <p className="text-red-400 text-xs mt-1">Зөв имэйл хаяг оруулна уу</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Их тэкст <span className="text-red-400">*</span>
            </label>
            <textarea
              value={sessionJson}
              onChange={(e) => setSessionJson(e.target.value)}
              placeholder='Алхам 2 дээр авсан их тэкстийг энд оруулна (Ctrl+A, Ctrl+C)'
              rows={6}
              className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 outline-none transition-all font-mono text-sm"
            />
            <div className="flex flex-col gap-1 mt-1.5">
              {sessionJson.trim() && (
                jsonValidation.valid ? (
                  <span className="text-emerald-400 text-xs flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> {jsonValidation.hint || "Session JSON зөв байна"}
                  </span>
                ) : (
                  <>
                    <span className="text-red-400 text-xs flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> {jsonValidation.error}
                    </span>
                    {jsonValidation.hint && (
                      <span className="text-yellow-500/80 text-xs pl-4">→ {jsonValidation.hint}</span>
                    )}
                  </>
                )
              )}
            </div>
          </div>

          {/* 3 Confirmation Checkboxes */}
          <div className="border border-dashed border-violet-900/40 rounded-xl p-5 bg-[#0a0a1a] space-y-4">
            <h3 className="font-bold text-gray-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-violet-400" />
              Баталгаажуулалт
            </h3>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={check1}
                onChange={(e) => setCheck1(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-gray-600 accent-violet-500 bg-[#0a0a1a]"
              />
              <span className="text-sm text-gray-300 group-hover:text-white transition">
                Та CHATGPT аккаунтаараа нэвтэрсэн бөгөөд их тэкстийн мэдээллийг зөвө хуулсан.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={check2}
                onChange={(e) => setCheck2(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-gray-600 accent-violet-500 bg-[#0a0a1a]"
              />
              <span className="text-sm text-gray-300 group-hover:text-white transition">
                Идэвхжүүлэлт дуусах хүртэл logout хийхгүй, tab refresh хийхгүй гэдгийг ойлгосон.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={check3}
                onChange={(e) => setCheck3(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-gray-600 accent-violet-500 bg-[#0a0a1a]"
              />
              <span className="text-sm text-gray-300 group-hover:text-white transition">
                Миний оруулсан мэдээлэл зөв бөгөөд буруу мэдээлэл оруулсан тохиолдолд хариуцлага хүлээнэ.
              </span>
            </label>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`w-full py-4 text-lg font-bold rounded-xl transition-all ${
              canSubmit
                ? "bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-500/20"
                : "bg-gray-700 text-gray-400 cursor-not-allowed"
            }`}
          >
            {submitSession.isPending ? (
              <Loader2 className="animate-spin w-5 h-5 mr-2" />
            ) : null}
            {submitSession.isPending ? "Илгээж байна..." : "Илгээх"}
          </Button>

          {!canSubmit && (accountEmail || sessionJson) && (
            <div className="text-center text-xs text-gray-500 space-y-1">
              {!isValidEmail && accountEmail && <p>❌ Зөв имэйл хаяг оруулна уу</p>}
              {sessionJson.trim() && !jsonValidation.valid && <p>❌ {jsonValidation.error}</p>}
              {!allChecked && <p>❌ Бүх баталгаажуулалтыг зөвшөөрнө үү</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
