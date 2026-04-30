import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Star, Loader2, MessageSquare, CheckCircle2 } from "lucide-react";

interface ReviewFormProps {
  orderId: number;
  productId: number;
  productName?: string;
}

export default function ReviewForm({ orderId, productId, productName }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Check if already reviewed
  const { data: existing, isLoading } = trpc.reviews.getByOrder.useQuery(
    { orderId },
    { retry: false }
  );

  const createReview = trpc.reviews.create.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Үнэлгээ амжилттай илгээгдлээ! Баярлалаа 🙏");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  if (isLoading) return null;

  // Already reviewed — show the submitted review
  if (existing || submitted) {
    const r = existing;
    return (
      <div className="rounded-2xl border border-violet-500/20 bg-[#0d0d25] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-violet-400" />
          <p className="font-bold text-white">Таны үнэлгээ</p>
        </div>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={`w-5 h-5 ${s <= (r?.rating ?? rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-600"}`}
            />
          ))}
        </div>
        {r?.comment && (
          <p className="text-sm text-gray-300 bg-[#0a0a1a] rounded-lg p-3 border border-violet-900/30">
            {r.comment}
          </p>
        )}
        {!r?.comment && submitted && comment && (
          <p className="text-sm text-gray-300 bg-[#0a0a1a] rounded-lg p-3 border border-violet-900/30">
            {comment}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-violet-500/20 bg-[#0d0d25] p-5 space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-violet-400" />
        <p className="font-bold text-white">
          {productName ? `${productName} үнэлэх` : "Үнэлгээ өгөх"}
        </p>
      </div>

      {/* Star selector */}
      <div>
        <p className="text-xs text-gray-500 mb-2">Таны үнэлгээ</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setRating(s)}
              onMouseEnter={() => setHovered(s)}
              onMouseLeave={() => setHovered(0)}
              className="transition-transform hover:scale-110 focus:outline-none"
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  s <= (hovered || rating)
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-gray-600 hover:text-yellow-300"
                }`}
              />
            </button>
          ))}
        </div>
        {rating > 0 && (
          <p className="text-xs text-gray-400 mt-1">
            {rating === 1 ? "Маш муу" : rating === 2 ? "Муу" : rating === 3 ? "Дунд" : rating === 4 ? "Сайн" : "Маш сайн"}
          </p>
        )}
      </div>

      {/* Comment */}
      <div>
        <p className="text-xs text-gray-500 mb-2">Сэтгэгдэл (заавал биш)</p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Таны туршлага, санал хүсэлт..."
          className="w-full bg-[#0a0a1a] border border-violet-900/40 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-violet-500 outline-none resize-none"
        />
        <p className="text-xs text-gray-600 text-right mt-1">{comment.length}/500</p>
      </div>

      <Button
        onClick={() => {
          if (rating === 0) { toast.error("Одоо үнэлгээ сонгоно уу!"); return; }
          createReview.mutate({ orderId, rating, comment: comment || undefined });
        }}
        disabled={createReview.isPending || rating === 0}
        className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold py-3"
      >
        {createReview.isPending ? (
          <><Loader2 className="animate-spin w-4 h-4 mr-2" /> Илгээж байна...</>
        ) : (
          <><Star className="w-4 h-4 mr-2" /> Үнэлгээ илгээх</>
        )}
      </Button>
    </div>
  );
}
