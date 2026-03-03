import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FaOilCan, FaUser, FaLock, FaSignInAlt, FaEnvelope, FaPhone, FaUserPlus } from "react-icons/fa";

export default function LoginPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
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

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !password) { setError("جميع الحقول مطلوبة"); return; }
    if (!email.trim() && !phone.trim()) { setError("يجب إدخال البريد الإلكتروني أو رقم الجوال"); return; }
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
    } catch (err: any) {
      setError(err.message || "حدث خطأ في التسجيل");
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
            <p className="text-xs text-muted-foreground">{mode === "login" ? "تسجيل الدخول للمتابعة" : "إنشاء حساب مدير جديد"}</p>
          </div>

          <div className="flex rounded-xl overflow-hidden border">
            <button onClick={() => { setMode("login"); setError(""); }} className={`flex-1 py-3 text-sm font-bold transition-all ${mode === "login" ? "text-white" : "text-muted-foreground bg-muted/30"}`} style={mode === "login" ? { background: "linear-gradient(135deg, #004A99, #2E86C1)" } : undefined} data-testid="tab-login">
              تسجيل دخول
            </button>
            <button onClick={() => { setMode("register"); setError(""); }} className={`flex-1 py-3 text-sm font-bold transition-all ${mode === "register" ? "text-white" : "text-muted-foreground bg-muted/30"}`} style={mode === "register" ? { background: "linear-gradient(135deg, #D35400, #E67E22)" } : undefined} data-testid="tab-register">
              حساب جديد
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-sm font-bold">
                  <FaUser className="w-3 h-3" style={{ color: "#2E86C1" }} />
                  اسم المستخدم
                </Label>
                <Input value={username} onChange={e => setUsername(e.target.value)} placeholder="admin" autoComplete="username" className="h-12 text-base" data-testid="input-username" />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-sm font-bold">
                  <FaLock className="w-3 h-3" style={{ color: "#2E86C1" }} />
                  كلمة المرور
                </Label>
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" className="h-12 text-base" data-testid="input-password" />
              </div>
              {error && <div className="text-sm text-center p-2 rounded-lg bg-red-50 dark:bg-red-950/20" style={{ color: "#D35400" }} data-testid="text-login-error">{error}</div>}
              <Button type="submit" disabled={loading || !username || !password} className="w-full h-14 text-white text-lg font-bold rounded-xl" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-login">
                <FaSignInAlt className="w-5 h-5 ml-2" />
                {loading ? "جاري الدخول..." : "تسجيل الدخول"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-sm font-bold">
                  <FaUser className="w-3 h-3" style={{ color: "#D35400" }} />
                  الاسم الكامل
                </Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="اسم صاحب المحل" className="h-12 text-base" data-testid="input-reg-name" />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-sm font-bold">
                  <FaEnvelope className="w-3 h-3" style={{ color: "#D35400" }} />
                  البريد الإلكتروني
                </Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="example@email.com" className="h-12 text-base" data-testid="input-reg-email" />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-sm font-bold">
                  <FaPhone className="w-3 h-3" style={{ color: "#D35400" }} />
                  رقم الجوال
                </Label>
                <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="967XXXXXXXXX" className="h-12 text-base" data-testid="input-reg-phone" />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-sm font-bold">
                  <FaLock className="w-3 h-3" style={{ color: "#D35400" }} />
                  كلمة المرور
                </Label>
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)} className="h-12 text-base" data-testid="input-reg-password" />
              </div>
              {error && <div className="text-sm text-center p-2 rounded-lg bg-red-50 dark:bg-red-950/20" style={{ color: "#D35400" }} data-testid="text-register-error">{error}</div>}
              <Button type="submit" disabled={loading} className="w-full h-14 text-white text-lg font-bold rounded-xl" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-register">
                <FaUserPlus className="w-5 h-5 ml-2" />
                {loading ? "جاري التسجيل..." : "إنشاء حساب"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
