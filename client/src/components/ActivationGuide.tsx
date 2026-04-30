import { useState } from "react";
import {
  Smartphone, Monitor, Globe, CheckCircle2, ChevronDown, ChevronUp,
  ExternalLink, Sparkles, ShieldCheck, Clock
} from "lucide-react";

interface ActivationGuideProps {
  expiresAt?: Date | string | null;
  productName?: string;
}

const TABS = [
  { id: "phone", label: "Утас", icon: Smartphone },
  { id: "pc", label: "PC / Mac", icon: Monitor },
  { id: "browser", label: "Вэб хөтөч", icon: Globe },
] as const;

type TabId = typeof TABS[number]["id"];

const STEPS: Record<TabId, { title: string; desc: string; tip?: string }[]> = {
  phone: [
    {
      title: "ChatGPT апп нээх",
      desc: "App Store эсвэл Google Play-ээс ChatGPT аппыг татаж суулгана уу. Аль хэдийн суулгасан бол нээнэ үү.",
    },
    {
      title: "Аккаунтаа нэвтрэх",
      desc: "Маягтдаа оруулсан имэйл хаяг болон нууц үгээрээ нэвтрэнэ үү.",
    },
    {
      title: "Plus тэмдэглэгээ шалгах",
      desc: "Нэвтэрсний дараа дэлгэцийн доод хэсэгт эсвэл профайл дотроо \"ChatGPT Plus\" гэсэн алтан тэмдэглэгээ харагдах ёстой.",
      tip: "Хэрэв харагдахгүй бол апп-аа хаагаад дахин нээнэ үү.",
    },
    {
      title: "GPT-4 ашиглах",
      desc: "Шинэ чат эхлүүлэхдээ дээд хэсэгт \"GPT-4\" эсвэл \"GPT-4o\" сонгоно уу. Энэ нь Plus эрх идэвхтэй байгааг нотолно.",
    },
  ],
  pc: [
    {
      title: "ChatGPT вэбсайт нээх",
      desc: "Компьютерийнхаа хөтөч дээр chatgpt.com хаяг руу орно уу.",
    },
    {
      title: "Аккаунтаа нэвтрэх",
      desc: "Маягтдаа оруулсан имэйл хаяг болон нууц үгээрээ нэвтрэнэ үү.",
    },
    {
      title: "Plus тэмдэглэгээ шалгах",
      desc: "Зүүн доод буланд байрлах профайл нэрийн хажууд \"Plus\" гэсэн алтан тэмдэглэгээ харагдах ёстой.",
      tip: "Хуудсыг F5 дарж шинэчилнэ үү.",
    },
    {
      title: "GPT-4 ашиглах",
      desc: "Чат эхлүүлэхдээ дээд хэсэгт байрлах загвар сонгогчоос \"GPT-4\" эсвэл \"GPT-4o\" сонгоно уу.",
    },
  ],
  browser: [
    {
      title: "Хөтөч дээр нэвтрэх",
      desc: "chatgpt.com руу орж, маягтдаа оруулсан имэйл болон нууц үгээрээ нэвтрэнэ үү.",
    },
    {
      title: "Subscription шалгах",
      desc: "Профайл дүрс дээр дарж → \"My Plan\" эсвэл \"Subscription\" хэсэгт орно уу. \"ChatGPT Plus\" идэвхтэй харагдах ёстой.",
      tip: "Хэрэв харагдахгүй бол 5-10 минут хүлээгээд дахин шалгана уу.",
    },
    {
      title: "Дуусах огноо шалгах",
      desc: "\"Manage subscription\" дотроо дараагийн төлбөрийн огноог харж болно. Энэ нь таны эрхийн хугацааг харуулна.",
    },
    {
      title: "GPT-4 туршиж үзэх",
      desc: "Шинэ чат эхлүүлж GPT-4o загвар сонгоод асуулт тавина уу. Хариулт ирвэл Plus эрх амжилттай идэвхжсэн байна.",
    },
  ],
};

export default function ActivationGuide({ expiresAt, productName = "ChatGPT Plus" }: ActivationGuideProps) {
  const [activeTab, setActiveTab] = useState<TabId>("phone");
  const [expanded, setExpanded] = useState(true);

  const expDate = expiresAt ? new Date(expiresAt) : null;
  const isActive = expDate ? expDate > new Date() : false;

  return (
    <div className="rounded-2xl overflow-hidden border border-emerald-500/30 bg-gradient-to-br from-emerald-950/60 to-[#0d1235]">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-left">
            <p className="font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              {productName} амжилттай идэвхжлээ!
            </p>
            {expDate && (
              <p className={`text-sm mt-0.5 flex items-center gap-1 ${isActive ? "text-emerald-400" : "text-red-400"}`}>
                <Clock className="w-3.5 h-3.5" />
                {isActive ? "Идэвхтэй" : "Дууссан"} · {expDate.toLocaleDateString("mn-MN")} хүртэл
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 hidden sm:block">Хэрхэн шалгах заавар</span>
          {expanded
            ? <ChevronUp className="w-5 h-5 text-gray-400" />
            : <ChevronDown className="w-5 h-5 text-gray-400" />
          }
        </div>
      </button>

      {expanded && (
        <div className="border-t border-emerald-500/20 p-5 space-y-5">
          {/* Tab selector */}
          <div className="flex gap-2">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === id
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "text-gray-400 hover:text-white hover:bg-white/[0.05] border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Steps */}
          <div className="space-y-3">
            {STEPS[activeTab].map((step, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                  <span className="text-xs font-bold text-emerald-400">{i + 1}</span>
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="font-semibold text-white text-sm">{step.title}</p>
                  <p className="text-sm text-gray-400 mt-0.5">{step.desc}</p>
                  {step.tip && (
                    <p className="text-xs text-amber-400/80 mt-1 flex items-center gap-1">
                      💡 {step.tip}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick link */}
          <a
            href="https://chatgpt.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold text-sm hover:bg-emerald-500/20 transition"
          >
            <ExternalLink className="w-4 h-4" />
            ChatGPT нээх
          </a>

          <p className="text-xs text-gray-500 text-center">
            Асуудал гарвал манай дэмжлэгтэй холбогдоно уу.
          </p>
        </div>
      )}
    </div>
  );
}
