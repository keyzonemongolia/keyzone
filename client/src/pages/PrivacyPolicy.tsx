import { Link } from "wouter";
import { ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#0a0e27] text-white">
      <div className="border-b border-gray-800 bg-[#0d1235]/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" /> Нүүр
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#7cff01]" />
            <h1 className="text-lg font-bold">Нууцлалын бодлого</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="border border-dashed border-[#7cff01]/30 rounded-xl p-8 bg-[#0d1235] space-y-6">
          <h2 className="text-2xl font-bold text-[#7cff01]">Нууцлалын бодлого</h2>
          <p className="text-sm text-gray-400">Сүүлд шинэчилсэн: 2025 оны 4-р сар</p>

          <div className="space-y-6 text-gray-300 text-sm leading-relaxed">
            <section>
              <h3 className="text-lg font-semibold text-white mb-2">1. Ерөнхий мэдээлэл</h3>
              <p>KeyZone нь хэрэглэгчдийн хувийн мэдээллийг хамгаалахад онцгой анхаарал хандуулдаг. Энэхүү нууцлалын бодлого нь бидний цуглуулж, ашиглаж, хамгаалж буй мэдээллийн талаар тайлбарлана.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-white mb-2">2. Цуглуулах мэдээлэл</h3>
              <p>Бид дараах мэдээллийг цуглуулна:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>Нэр, имэйл хаяг, утасны дугаар</li>
                <li>Захиалгын мэдээлэл болон төлбөрийн баримт</li>
                <li>Үйлчилгээ идэвхжүүлэхэд шаардлагатай session мэдээлэл</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-white mb-2">3. Мэдээллийн ашиглалт</h3>
              <p>Цуглуулсан мэдээллийг зөвхөн дараах зорилгоор ашиглана:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>Захиалга боловсруулах, үйлчилгээ идэвхжүүлэх</li>
                <li>Хэрэглэгчтэй холбоо барих</li>
                <li>Үйлчилгээний чанарыг сайжруулах</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-white mb-2">4. Мэдээллийн хамгаалалт</h3>
              <p>Бид хэрэглэгчдийн мэдээллийг SSL шифрлэлт, аюулгүй серверийн орчинд хадгалж, зөвхөн зөвшөөрөгдсөн ажилтнууд хандах боломжтой байдлаар хамгаална.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-white mb-2">5. Гуравдагч талд мэдээлэл дамжуулах</h3>
              <p>Бид хэрэглэгчдийн хувийн мэдээллийг гуравдагч талд зарж, түрээслэж, солилцохгүй. Зөвхөн хуулиар шаардсан тохиолдолд мэдээлэл дамжуулна.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-white mb-2">6. Холбоо барих</h3>
              <p>Нууцлалын бодлоготой холбоотой асуулт байвал бидэнтэй холбогдоно уу:</p>
              <p className="mt-2 text-[#7cff01]">📧 info@keyzone.mn</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
