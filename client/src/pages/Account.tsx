import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { toast } from "sonner";
import {
  ArrowLeft, Loader2, User, LogOut, Clock, CheckCircle,
  DollarSign, Package, AlertTriangle, ShoppingCart
} from "lucide-react";

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "Хүлээгдэж буй", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30", icon: Clock },
  paid: { label: "Төлбөр илгээсэн", color: "text-blue-400 bg-blue-400/10 border-blue-400/30", icon: DollarSign },
  processing: { label: "Боловсруулж буй", color: "text-purple-400 bg-purple-400/10 border-purple-400/30", icon: Package },
  completed: { label: "Амжилттай", color: "text-[#7cff01] bg-[#7cff01]/10 border-[#7cff01]/30", icon: CheckCircle },
  failed: { label: "Амжилтгүй", color: "text-red-400 bg-red-400/10 border-red-400/30", icon: AlertTriangle },
  cancelled: { label: "Цуцлагдсан", color: "text-gray-400 bg-gray-400/10 border-gray-400/30", icon: AlertTriangle },
};

export default function Account() {
  const { user, logout } = useAuth();
  const { data: orders, isLoading } = trpc.orders.getUserOrders.useQuery();

  const handleLogout = async () => {
    await logout();
    toast.success("Амжилттай гарлаа");
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-[#0a0e27] text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#0d1235]/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/"><Button variant="ghost" size="sm" className="text-gray-400 hover:text-white"><ArrowLeft className="w-4 h-4 mr-2" /> Нүүр</Button></Link>
            <h1 className="text-lg font-bold">Миний бүртгэл</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-400 hover:text-red-300 hover:bg-red-400/10">
            <LogOut className="w-4 h-4 mr-2" /> Гарах
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Profile Card */}
        <div className="border border-dashed border-[#7cff01]/30 rounded-xl p-6 bg-[#0d1235]">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#7cff01]/20 flex items-center justify-center">
              <User className="w-8 h-8 text-[#7cff01]" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{user?.name || "Хэрэглэгч"}</h2>
              <p className="text-gray-400 text-sm">{user?.email || ""}</p>
              {user?.role === "admin" && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-xs font-bold bg-[#7cff01] text-black">
                  ADMIN
                </span>
              )}
            </div>
          </div>
          {user?.role === "admin" && (
            <Link href="/admin">
              <Button className="mt-4 bg-[#7cff01] text-black hover:bg-[#6be000] font-bold">
                🔒 Админ панел
              </Button>
            </Link>
          )}
        </div>

        {/* Orders */}
        <div className="border border-dashed border-gray-700 rounded-xl p-6 bg-[#0d1235]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-[#7cff01]" /> Миний захиалгууд
            </h3>
            <span className="text-sm text-gray-500">{orders?.length || 0} захиалга</span>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin w-8 h-8 text-[#7cff01]" />
            </div>
          ) : !orders || orders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="w-12 h-12 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Захиалга байхгүй байна</p>
              <Link href="/">
                <Button className="bg-[#7cff01] text-black hover:bg-[#6be000]">Бүтээгдэхүүн үзэх</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order: any) => {
                const st = STATUS_MAP[order.status] || STATUS_MAP.pending;
                const StIcon = st.icon;
                return (
                  <Link key={order.id} href={`/order/${order.referenceCode}`}>
                    <div className="border border-dashed border-gray-700 rounded-xl p-4 bg-[#0a0e27] hover:border-[#7cff01]/50 transition cursor-pointer group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[#7cff01] font-bold group-hover:text-[#7cff01]">{order.referenceCode}</span>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${st.color}`}>
                            <StIcon className="w-3 h-3" /> {st.label}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-white">{order.totalPrice?.toLocaleString()}₮</p>
                          <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString("mn-MN")}</p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-sm text-gray-400">{order.product?.name || "-"}</p>
                        <span className="text-xs text-gray-500 group-hover:text-[#7cff01] transition">Дэлгэрэнгүй →</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
