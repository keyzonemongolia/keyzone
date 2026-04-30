import { useState, useRef, useEffect } from "react";
import { Bell, Check, CheckCheck, X, Package, AlertCircle, Wrench, Loader2, Info } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";

function getNotificationIcon(type: string) {
  switch (type) {
    case "order_confirmed": return <Check className="w-4 h-4 text-green-400" />;
    case "order_rejected": return <X className="w-4 h-4 text-red-400" />;
    case "order_activated": return <Package className="w-4 h-4 text-violet-400" />;
    case "order_need_correction": return <Wrench className="w-4 h-4 text-yellow-400" />;
    case "order_processing": return <Loader2 className="w-4 h-4 text-blue-400" />;
    default: return <Info className="w-4 h-4 text-gray-400" />;
  }
}

function timeAgo(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return `${diff}с өмнө`;
  if (diff < 3600) return `${Math.floor(diff / 60)}м өмнө`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}ц өмнө`;
  return `${Math.floor(diff / 86400)}өдөр өмнө`;
}

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const utils = trpc.useUtils();
  const { data: countData } = trpc.notifications.unreadCount.useQuery(undefined, {
    enabled: !!user,
    refetchInterval: 30000, // poll every 30s
  });
  const { data: notifications = [], isLoading } = trpc.notifications.list.useQuery(undefined, {
    enabled: !!user && open,
  });

  const markRead = trpc.notifications.markRead.useMutation({
    onSuccess: () => {
      utils.notifications.unreadCount.invalidate();
      utils.notifications.list.invalidate();
    },
  });
  const markAllRead = trpc.notifications.markAllRead.useMutation({
    onSuccess: () => {
      utils.notifications.unreadCount.invalidate();
      utils.notifications.list.invalidate();
    },
  });

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  if (!user) return null;

  const unread = countData?.count ?? 0;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="relative flex items-center justify-center w-9 h-9 rounded-lg border border-violet-500/30 hover:border-violet-400/60 bg-violet-500/5 hover:bg-violet-500/10 transition"
        aria-label="Мэдэгдлүүд"
      >
        <Bell className="w-4 h-4 text-gray-300" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-[#0d1235] border border-violet-500/20 rounded-xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-violet-500/10">
            <span className="text-white font-semibold text-sm">Мэдэгдлүүд</span>
            {unread > 0 && (
              <button
                onClick={() => markAllRead.mutate()}
                className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 transition"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Бүгдийг уншсан
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                <Bell className="w-8 h-8 mb-2 opacity-30" />
                <span className="text-sm">Мэдэгдэл байхгүй</span>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex gap-3 px-4 py-3 border-b border-violet-500/5 hover:bg-violet-500/5 transition cursor-pointer ${n.isRead === 0 ? "bg-violet-500/5" : ""}`}
                  onClick={() => {
                    if (n.isRead === 0) markRead.mutate({ notificationId: n.id });
                  }}
                >
                  <div className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    n.type === "order_confirmed" ? "bg-green-500/10" :
                    n.type === "order_rejected" ? "bg-red-500/10" :
                    n.type === "order_activated" ? "bg-violet-500/10" :
                    n.type === "order_need_correction" ? "bg-yellow-500/10" :
                    n.type === "order_processing" ? "bg-blue-500/10" :
                    "bg-gray-500/10"
                  }`}>
                    {getNotificationIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-semibold leading-tight ${n.isRead === 0 ? "text-white" : "text-gray-300"}`}>
                        {n.title}
                      </p>
                      {n.isRead === 0 && (
                        <span className="w-2 h-2 rounded-full bg-violet-400 flex-shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 leading-relaxed line-clamp-2">{n.message}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-gray-600">{timeAgo(n.createdAt)}</span>
                      {n.referenceCode && (
                        <Link href={`/order/${n.referenceCode}`}>
                          <span className="text-[10px] text-violet-400 hover:text-violet-300 transition">
                            {n.referenceCode} →
                          </span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="px-4 py-2 border-t border-violet-500/10">
              <Link href="/account">
                <span className="text-xs text-violet-400 hover:text-violet-300 transition cursor-pointer">
                  Бүх мэдэгдэл харах →
                </span>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
