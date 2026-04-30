import { Button } from "@/components/ui/button";
import { Home, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
      <div className="text-center p-8 border border-dashed border-gray-700 rounded-2xl bg-[#0d1235] max-w-md mx-4">
        <div className="w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-yellow-400" />
        </div>
        <h1 className="text-5xl font-black text-white mb-2">404</h1>
        <h2 className="text-lg font-bold text-gray-300 mb-3">Хуудас олдсонгүй</h2>
        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
          Уучлаарай, таны хайж буй хуудас олдсонгүй.
          <br />
          Устгагдсан эсвэл шилжүүлэгдсэн байж магадгүй.
        </p>
        <Button
          onClick={() => setLocation("/")}
          className="bg-[#7cff01] text-black hover:bg-[#6be000] font-bold w-full"
        >
          <Home className="w-4 h-4 mr-2" />
          Нүүр хуудас руу буцах
        </Button>
      </div>
    </div>
  );
}
