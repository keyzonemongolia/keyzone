import { Link } from "wouter";
import { ArrowLeft, Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Contact() {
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
            <MessageCircle className="w-5 h-5 text-[#7cff01]" />
            <h1 className="text-lg font-bold">Холбоо барих</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Contact Info */}
          <div className="border border-dashed border-[#7cff01]/30 rounded-xl p-8 bg-[#0d1235] space-y-6">
            <h2 className="text-2xl font-bold text-[#7cff01]">Бидэнтэй холбогдох</h2>
            <p className="text-gray-400">Асуулт, санал хүсэлтээ бидэнд илгээнэ үү. Бид аль болох хурдан хариулах болно.</p>

            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-[#0a0e27] rounded-lg border border-gray-800">
                <div className="w-10 h-10 rounded-full bg-[#7cff01]/20 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-[#7cff01]" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Имэйл</p>
                  <p className="font-medium">info@keyzone.mn</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-[#0a0e27] rounded-lg border border-gray-800">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Утас</p>
                  <p className="font-medium">+976 7212-9113</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-[#0a0e27] rounded-lg border border-gray-800">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Хаяг</p>
                  <p className="font-medium">Улаанбаатар, Монгол</p>
                </div>
              </div>
            </div>
          </div>

          {/* Social & Support */}
          <div className="space-y-6">
            <div className="border border-dashed border-blue-500/30 rounded-xl p-8 bg-[#0d1235]">
              <h3 className="text-lg font-bold mb-4">💬 Шууд чатлах</h3>
              <p className="text-gray-400 text-sm mb-4">Бидэнтэй шууд холбогдож асуултаа асуугаарай.</p>
              <a href="https://m.me/544644335405808" target="_blank" rel="noopener noreferrer">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  <MessageCircle className="w-4 h-4 mr-2" /> Facebook Messenger
                </Button>
              </a>
            </div>

            <div className="border border-dashed border-gray-600/30 rounded-xl p-8 bg-[#0d1235]">
              <h3 className="text-lg font-bold mb-4">⏰ Ажлын цаг</h3>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex justify-between">
                  <span>Даваа - Баасан</span>
                  <span className="text-white">09:00 - 21:00</span>
                </div>
                <div className="flex justify-between">
                  <span>Бямба - Ням</span>
                  <span className="text-white">10:00 - 18:00</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
