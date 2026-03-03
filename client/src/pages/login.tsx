import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FaOilCan, FaUser, FaLock, FaSignInAlt } from "react-icons/fa";

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message?.includes("401") ? "اسم المستخدم أو كلمة المرور غير صحيحة" : "حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
      <Card className="w-full max-w-sm animate-slideUp shadow-2xl">
        <CardContent className="p-6 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center animate-oil-drop" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
              <FaOilCan className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-xl font-bold" style={{ color: "#004A99" }} data-testid="text-login-title">نظام إدارة البنشر</h1>
            <p className="text-xs text-muted-foreground">تسجيل الدخول للمتابعة</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5 text-sm">
                <FaUser className="w-3 h-3" style={{ color: "#2E86C1" }} />
                اسم المستخدم
              </Label>
              <Input
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                className="h-11"
                data-testid="input-username"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5 text-sm">
                <FaLock className="w-3 h-3" style={{ color: "#2E86C1" }} />
                كلمة المرور
              </Label>
              <Input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="h-11"
                data-testid="input-password"
              />
            </div>

            {error && (
              <div className="text-sm text-center p-2 rounded-lg bg-red-50 dark:bg-red-950/20" style={{ color: "#D35400" }} data-testid="text-login-error">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !username || !password}
              className="w-full h-12 text-white text-base font-bold rounded-xl"
              style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }}
              data-testid="button-login"
            >
              <FaSignInAlt className="w-4 h-4 ml-2" />
              {loading ? "جاري الدخول..." : "تسجيل الدخول"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
