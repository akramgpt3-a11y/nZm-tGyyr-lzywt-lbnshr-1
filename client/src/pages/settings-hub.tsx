import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { FaCogs, FaWhatsapp, FaEnvelope, FaTrash, FaCrown, FaUsersCog, FaTrophy, FaKey, FaPlus, FaSave, FaEdit, FaArrowLeft, FaWrench } from "react-icons/fa";
import type { User } from "@shared/schema";

const settingsCards = [
  { title: "صانع الخدمات", desc: "إدارة الخدمات وحقولها", icon: FaWrench, color: "#004A99", url: "/settings/services" },
  { title: "ربط الواتساب", desc: "توصيل رقم الواتساب", icon: FaWhatsapp, color: "#25D366", url: "/settings/whatsapp" },
  { title: "قوالب الرسائل", desc: "تعديل رسائل التذكير", icon: FaEnvelope, color: "#2E86C1", url: "/settings/messages" },
  { title: "سلة المحذوفات", desc: "استعادة العناصر المحذوفة", icon: FaTrash, color: "#D35400", url: "/settings/trash" },
  { title: "الاشتراكات", desc: "إدارة الباقة والفترة التجريبية", icon: FaCrown, color: "#E67E22", url: "/settings/billing" },
];

export default function SettingsHub() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const { data: usersList, isLoading: loadingUsers } = useQuery<User[]>({ queryKey: ["/api/users"] });

  const [showNewUser, setShowNewUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [userUsername, setUserUsername] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");

  const createUserMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "تم", description: "تم إضافة العامل بنجاح" });
      setShowNewUser(false); setUserName(""); setUserUsername(""); setUserPassword("");
    },
    onError: (err: any) => { toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" }); },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/users/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "تم التحديث" });
      setEditingUserId(null); setUserName(""); setShowResetPassword(null); setResetPassword("");
    },
    onError: (err: any) => { toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" }); },
  });

  const toggleUserActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => apiRequest("PATCH", `/api/users/${id}`, { isActive }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/users"] }); },
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn">
      <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
        <FaCogs className="w-5 h-5" />
        الإعدادات
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {settingsCards.map(card => (
          <Link key={card.url} href={card.url}>
            <Card className="h-full cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200" data-testid={`settings-card-${card.url.split("/").pop()}`}>
              <CardContent className="p-4 sm:p-5 flex flex-col items-center text-center gap-3">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center" style={{ background: `${card.color}15` }}>
                  <card.icon className="w-7 h-7 sm:w-8 sm:h-8" style={{ color: card.color }} />
                </div>
                <div>
                  <p className="text-sm sm:text-base font-bold">{card.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{card.desc}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="animate-slideUp">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaUsersCog className="w-5 h-5" style={{ color: "#004A99" }} />
              <h3 className="text-base font-bold" style={{ color: "#004A99" }}>إدارة المستخدمين</h3>
            </div>
            {!showNewUser && !editingUserId && (
              <Button size="sm" onClick={() => { setShowNewUser(true); setUserName(""); setUserUsername(""); setUserPassword(""); }} className="h-10 text-sm text-white gap-1 rounded-xl" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-add-user">
                <FaPlus className="w-3 h-3" />
                إضافة عامل
              </Button>
            )}
          </div>

          {showNewUser && (
            <div className="p-4 rounded-xl border-2 space-y-4 animate-slideUp" style={{ borderColor: "#D35400" }}>
              <p className="text-sm font-bold" style={{ color: "#D35400" }}>إضافة عامل جديد</p>
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-sm font-bold">الاسم</Label>
                  <Input value={userName} onChange={e => setUserName(e.target.value)} placeholder="اسم العامل" className="h-12 text-base" data-testid="input-user-name" />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-bold">اسم المستخدم</Label>
                  <Input value={userUsername} onChange={e => setUserUsername(e.target.value)} placeholder="اسم الدخول" className="h-12 text-base" data-testid="input-user-username" />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-bold">كلمة المرور</Label>
                  <Input type="password" value={userPassword} onChange={e => setUserPassword(e.target.value)} placeholder="كلمة المرور" className="h-12 text-base" data-testid="input-user-password" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => createUserMutation.mutate({ username: userUsername.trim(), password: userPassword, name: userName.trim(), role: "worker" })} disabled={!userName.trim() || !userUsername.trim() || !userPassword || createUserMutation.isPending} className="h-12 text-base text-white rounded-xl flex-1" style={{ background: "#004A99" }} data-testid="button-save-user">
                  <FaSave className="w-4 h-4 ml-2" />حفظ
                </Button>
                <Button variant="outline" onClick={() => { setShowNewUser(false); setUserName(""); setUserUsername(""); setUserPassword(""); }} className="h-12 text-base rounded-xl" data-testid="button-cancel-user">إلغاء</Button>
              </div>
            </div>
          )}

          {loadingUsers ? <Skeleton className="h-20 w-full" /> : (
            <div className="space-y-2">
              {usersList?.map(u => (
                <div key={u.id} className={`flex items-center justify-between p-3 sm:p-4 rounded-xl border transition-all ${!u.isActive ? "opacity-50 bg-muted/30" : "bg-card"}`} data-testid={`user-row-${u.id}`}>
                  {editingUserId === u.id ? (
                    <div className="flex-1 space-y-3">
                      <div className="flex gap-2 items-end">
                        <div className="space-y-1 flex-1">
                          <Label className="text-sm font-bold">الاسم</Label>
                          <Input value={userName} onChange={e => setUserName(e.target.value)} className="h-12 text-base" data-testid="input-edit-user-name" />
                        </div>
                        <Button onClick={() => updateUserMutation.mutate({ id: u.id, data: { name: userName.trim() } })} disabled={!userName.trim() || updateUserMutation.isPending} className="h-12 text-white rounded-xl" style={{ background: "#004A99" }} data-testid="button-update-user">
                          <FaSave className="w-4 h-4 ml-1" />حفظ
                        </Button>
                        <Button variant="outline" onClick={() => { setEditingUserId(null); setUserName(""); }} className="h-12 rounded-xl">إلغاء</Button>
                      </div>
                      {showResetPassword === u.id ? (
                        <div className="flex gap-2 items-end animate-slideUp">
                          <div className="space-y-1 flex-1">
                            <Label className="text-sm font-bold">كلمة المرور الجديدة</Label>
                            <Input type="password" value={resetPassword} onChange={e => setResetPassword(e.target.value)} placeholder="كلمة المرور الجديدة" className="h-12 text-base" data-testid="input-reset-password" />
                          </div>
                          <Button onClick={() => updateUserMutation.mutate({ id: u.id, data: { name: userName.trim(), password: resetPassword } })} disabled={!resetPassword || updateUserMutation.isPending} className="h-12 text-white rounded-xl" style={{ background: "#D35400" }} data-testid="button-save-password">
                            <FaKey className="w-4 h-4 ml-1" />تغيير
                          </Button>
                        </div>
                      ) : (
                        <Button variant="ghost" className="h-10 text-sm gap-1" style={{ color: "#D35400" }} onClick={() => { setShowResetPassword(u.id); setResetPassword(""); }} data-testid="button-show-reset-password">
                          <FaKey className="w-3 h-3" />تغيير كلمة المرور
                        </Button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: u.role === "admin" ? "linear-gradient(135deg, #D35400, #E67E22)" : "linear-gradient(135deg, #004A99, #2E86C1)" }}>
                          <FaUsersCog className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold">{u.name}</p>
                            <Badge className="text-xs" style={{ background: u.role === "admin" ? "#D35400" : "#2E86C1" }}>{u.role === "admin" ? "مدير" : "عامل"}</Badge>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>@{u.username}</span>
                            {u.role === "worker" && <span className="flex items-center gap-1"><FaTrophy className="w-3 h-3" style={{ color: "#E67E22" }} />{u.points} نقطة</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch checked={u.isActive} onCheckedChange={(checked) => toggleUserActiveMutation.mutate({ id: u.id, isActive: checked })} disabled={u.id === currentUser?.id} data-testid={`switch-user-${u.id}`} />
                        <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => { setEditingUserId(u.id); setUserName(u.name); setShowResetPassword(null); setResetPassword(""); }} data-testid={`button-edit-user-${u.id}`}>
                          <FaEdit className="w-4 h-4" style={{ color: "#2E86C1" }} />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
