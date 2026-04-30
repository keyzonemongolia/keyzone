import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KeyZoneFullLogo } from "@/components/KeyZoneLogo";
import { Loader2 } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = isLogin ? "/api/auth/login" : "/api/auth/register";
      const body = isLogin
        ? { email, password }
        : { email, password, name };

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Алдаа гарлаа");
        return;
      }

      const returnPath = localStorage.getItem("keyzone_return_path");
      if (returnPath) {
        localStorage.removeItem("keyzone_return_path");
        setLocation(returnPath);
      } else {
        window.location.href = "/";
      }
    } catch {
      setError("Сүлжээний алдаа гарлаа. Дахин оролдоно уу.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-[#0d1235] border-violet-500/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <KeyZoneFullLogo height={48} />
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            {isLogin ? "Нэвтрэх" : "Бүртгүүлэх"}
          </CardTitle>
          <CardDescription className="text-gray-400">
            {isLogin
              ? "Имэйл, нууц үгээ оруулна уу"
              : "Шинэ хаяг үүсгэнэ үү"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-300">Нэр</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Таны нэр"
                  required={!isLogin}
                  className="bg-[#0a0e27] border-violet-500/30 text-white"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300">Имэйл</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
                className="bg-[#0a0e27] border-violet-500/30 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300">Нууц үг</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="******"
                required
                minLength={6}
                className="bg-[#0a0e27] border-violet-500/30 text-white"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm">{error}</p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold"
            >
              {loading ? (
                <Loader2 className="animate-spin w-4 h-4 mr-2" />
              ) : null}
              {isLogin ? "Нэвтрэх" : "Бүртгүүлэх"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
              className="text-violet-400 hover:text-violet-300 text-sm underline"
            >
              {isLogin
                ? "Бүртгэлгүй юу? Бүртгүүлэх"
                : "Бүртгэлтэй юу? Нэвтрэх"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
