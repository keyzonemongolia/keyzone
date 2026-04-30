import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

const faqs = [
  {
    q: "KeyZone гэж юу вэ?",
    a: "KeyZone нь ChatGPT Plus, Netflix, Spotify, Adobe зэрэг дижитал бүтээгдэхүүний лиценз эрхийг хурдан, хямдаар хүргэдэг Монголын үйлчилгээ юм."
  },
  {
    q: "Яаж авах вэ?",
    a: "1. Бүтээгдэхүүнээ сонгоно → 2. Захиалах товч дарна → 3. Мэдээллээ бөглөнө → 4. Банкны шилжүүлгээр төлбөр төлнө → 5. Төлбөр илгээсэн товч дарна → 6. Бид шалгаад 5-15 минутад идэвхжүүлнэ."
  },
  {
    q: "Хэр хугацаанд идэвхжих вэ?",
    a: "Төлбөр баталгаажсаны дараа ихэвчлэн 5-15 минутад идэвхжүүлнэ. Хэрэв 30 минут хүлээсэн ч болоогүй бол бидэнтэй холбогдоно уу."
  },
  {
    q: "Өөрийн аккаунт дээр идэвхжих үү?",
    a: "Тийм, өөрийн аккаунт дээр идэвхжүүлнэ. Таны нууц үгийг авахгүй — зөвхөн session token ашиглан идэвхжүүлнэ. Процесс дууссаны дараа token автоматаар хүчингүй болно."
  },
  {
    q: "Баталгаа байгаа юу?",
    a: "Тийм. Идэвхжүүлэлт амжилтгүй болвол бид дахин оролдох эсвэл бүрэн буцаан олголт хийнэ. Асуудал гарвал Facebook Messenger (m.me/544644335405808) эсвэл утас 72129113 руу холбогдоно уу."
  },
  {
    q: "Төлбөр хэрхэн хийх вэ?",
    a: "Төрийн банкны дансруу шилжүүлэг хийнэ. Дансны дугаар: MN780034180000447223, Данс эзэмшигч: З.Өсөхбаяр. Гүйлгээний утга дээр захиалгын дугаараа (KZ-XXXXXX) заавал бичнэ үү."
  },
  {
    q: "ChatGPT Plus-ыг яаж идэвхжүүлдэг вэ?",
    a: "Төлбөр баталгаажсаны дараа та ChatGPT-д нэвтрээд session token-оо бидэнд илгээнэ. Бид таны аккаунт дээр шууд Plus эрх идэвхжүүлнэ. Процесс дунд logout хийж болохгүй."
  },
  {
    q: "Нэг удаагийн эрх үү, сар бүрийн эрх үү?",
    a: "Сар бүрийн эрх. Жишээ нь ChatGPT Plus 1 сарын эрх 29,900₮. Сар дуусахад дахин захиалга өгч болно."
  },
  {
    q: "Аюулгүй юу?",
    a: "Бид таны аккаунтын нууц үгийг авдаггүй, зөвхөн session token ашигладаг. Идэвхжүүлэлт дууссаны дараа token хүчингүй болно."
  },
  {
    q: "Бусад бүтээгдэхүүнүүд хэзээ нээгдэх вэ?",
    a: "Netflix, Spotify, Adobe, Canva зэрэг бүтээгдэхүүнүүд тун удахгүй нээгдэнэ. Шинэ бүтээгдэхүүн нэмэгдэх бүрт мэдэгдэл өгнө."
  },
];

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      {/* Header */}
      <div className="border-b border-violet-900/30 bg-[#0d0d25]/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" /> Нүүр
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-violet-400" />
            <h1 className="text-lg font-bold">Түгээмэл асуултууд</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">
            Түгээмэл асуулт{" "}
            <span style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #E91E8C 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>&amp; Хариулт</span>
          </h2>
          <p className="text-gray-400">Хэрэглэгчдийн байнга асуудаг асуултууд</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className={`border border-dashed rounded-xl overflow-hidden transition-all ${
                openIdx === idx ? "border-violet-500/50 bg-[#0d0d25]" : "border-violet-900/30 bg-[#0d0d25]/50"
              }`}
            >
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="font-medium pr-4">{faq.q}</span>
                {openIdx === idx ? (
                  <ChevronUp className="w-5 h-5 text-violet-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                )}
              </button>
              {openIdx === idx && (
                <div className="px-5 pb-5 border-t border-violet-900/20">
                  <p className="text-gray-400 mt-3 leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-10 text-center border border-dashed border-violet-500/30 rounded-xl p-8 bg-[#0d0d25]">
          <h3 className="text-xl font-bold mb-3">Асуултаа олсонгүй юу?</h3>
          <p className="text-gray-400 mb-6">Бидэнтэй шууд холбогдоно уу</p>
          <div className="flex justify-center gap-3">
            <Link href="/contact">
              <Button className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold">
                Холбоо барих
              </Button>
            </Link>
            <a href="https://m.me/544644335405808" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="border-dashed border-violet-700/50 text-gray-300 hover:border-violet-500 hover:text-violet-300">
                Чатлах
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
