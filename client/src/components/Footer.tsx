import { Link } from "wouter";
import { KeyZoneBrackets } from "@/components/KeyZoneLogo";
import { Mail, Phone, MessageCircle, Facebook, Instagram, ExternalLink } from "lucide-react";

// Simple SVG icons for social platforms not in Lucide
function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function MessengerIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.936 1.46 5.56 3.748 7.27V22l3.405-1.869c.91.252 1.874.388 2.847.388 5.523 0 10-4.145 10-9.276C22 6.145 17.523 2 12 2zm1.008 12.5l-2.548-2.72-4.97 2.72 5.467-5.803 2.61 2.72 4.908-2.72-5.467 5.803z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#060918] border-t border-violet-900/30 mt-auto">
      {/* Main footer content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <KeyZoneBrackets height={32} />
              <span className="text-xl font-bold text-white">Key<span style={{
                background: "linear-gradient(135deg, #7B1FA2 0%, #E91E8C 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>Zone</span></span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mb-5">
              Хурдан. Найдвартай. Баталгаатай. — Дижитал бүтээгдэхүүнийг хямд үнээр.
            </p>
            {/* Social icons */}
            <div className="flex items-center gap-3">
              <a
                href="https://www.facebook.com/profile.php?id=61573361608188"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-violet-900/30 border border-violet-700/30 flex items-center justify-center text-gray-400 hover:text-white hover:bg-violet-700/50 hover:border-violet-500/50 transition-all duration-200"
                title="Facebook"
              >
                <FacebookIcon size={16} />
              </a>
              <a
                href="https://www.instagram.com/keyzone.mn"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-violet-900/30 border border-violet-700/30 flex items-center justify-center text-gray-400 hover:text-white hover:bg-pink-700/50 hover:border-pink-500/50 transition-all duration-200"
                title="Instagram"
              >
                <InstagramIcon size={16} />
              </a>
              <a
                href="https://m.me/61573361608188"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-violet-900/30 border border-violet-700/30 flex items-center justify-center text-gray-400 hover:text-white hover:bg-blue-700/50 hover:border-blue-500/50 transition-all duration-200"
                title="Messenger"
              >
                <MessengerIcon size={16} />
              </a>
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Бүтээгдэхүүн</h4>
            <div className="space-y-2.5">
              <a href="/#products" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">Бүх бүтээгдэхүүн</a>
              <a href="/?category=ai" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">AI хэрэгсэл</a>
              <a href="/?category=streaming" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">Стриминг</a>
              <a href="/?category=design" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">Дизайн</a>
              <a href="/?category=office" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">Оффис</a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Холбоосууд</h4>
            <div className="space-y-2.5">
              <Link href="/faq" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">Тусламж / FAQ</Link>
              <Link href="/contact" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">Холбоо барих</Link>
              <Link href="/privacy" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">Нууцлалын бодлого</Link>
              <Link href="/account" className="block text-gray-400 hover:text-violet-400 text-sm transition-colors">Миний захиалгууд</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Холбоо барих</h4>
            <div className="space-y-3">
              <a
                href="mailto:info@keyzone.mn"
                className="flex items-center gap-3 text-gray-400 hover:text-violet-400 text-sm transition-colors group"
              >
                <span className="w-8 h-8 rounded-lg bg-violet-900/30 border border-violet-700/30 flex items-center justify-center group-hover:bg-violet-700/40 transition-colors flex-shrink-0">
                  <Mail size={14} />
                </span>
                <span>info@keyzone.mn</span>
              </a>
              <a
                href="tel:+97672129113"
                className="flex items-center gap-3 text-gray-400 hover:text-violet-400 text-sm transition-colors group"
              >
                <span className="w-8 h-8 rounded-lg bg-violet-900/30 border border-violet-700/30 flex items-center justify-center group-hover:bg-violet-700/40 transition-colors flex-shrink-0">
                  <Phone size={14} />
                </span>
                <span>+976 7212-9113</span>
              </a>
              <a
                href="https://m.me/61573361608188"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-gray-400 hover:text-violet-400 text-sm transition-colors group"
              >
                <span className="w-8 h-8 rounded-lg bg-violet-900/30 border border-violet-700/30 flex items-center justify-center group-hover:bg-violet-700/40 transition-colors flex-shrink-0">
                  <MessageCircle size={14} />
                </span>
                <span className="flex items-center gap-1">Facebook Messenger <ExternalLink size={11} className="opacity-50" /></span>
              </a>
              <div className="mt-3 pt-3 border-t border-violet-900/20">
                <p className="text-xs text-gray-500 font-medium mb-1">Ажлын цаг</p>
                <p className="text-xs text-gray-400">Даваа — Баасан: 09:00 – 00:00</p>
                <p className="text-xs text-gray-400">Амралтын өдөр: 09:00 – 23:00</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-violet-900/20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-600 text-xs">&copy; {new Date().getFullYear()} KeyZone. Бүх эрх хуулиар хамгаалагдсан.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="text-gray-600 hover:text-gray-400 text-xs transition-colors">Нууцлал</Link>
            <Link href="/faq" className="text-gray-600 hover:text-gray-400 text-xs transition-colors">FAQ</Link>
            <Link href="/contact" className="text-gray-600 hover:text-gray-400 text-xs transition-colors">Холбоо барих</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
