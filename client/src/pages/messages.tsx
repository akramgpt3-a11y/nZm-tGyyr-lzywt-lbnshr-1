import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FaEnvelope, FaPlus, FaTrash, FaStar, FaSave, FaTimes, FaArrowRight } from "react-icons/fa";
import { Link } from "wouter";
import type { MessageTemplate } from "@shared/schema";

export default function MessagesPage() {
  const { toast } = useToast();
  const { data: templates, isLoading } = useQuery<MessageTemplate[]>({ queryKey: ["/api/message-templates"] });

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [template, setTemplate] = useState("");

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/message-templates", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/message-templates"] });
      toast({ title: "تم", description: "تم إنشاء القالب" });
      setShowForm(false);
      setName("");
      setTemplate("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/message-templates/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/message-templates"] });
      toast({ title: "تم الحذف" });
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: (id: string) => apiRequest("PATCH", `/api/message-templates/${id}`, { isDefault: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/message-templates"] });
      toast({ title: "تم", description: "تم تعيين القالب الافتراضي" });
    },
  });

  const vars = ["[اسم_العميل]", "[نوع_السيارة]", "[رقم_اللوحة]", "[الممشى]", "[اسم_الخدمة]"];

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/settings">
            <Button variant="ghost" size="icon" className="h-10 w-10" data-testid="button-back">
              <FaArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
            <FaEnvelope className="w-5 h-5" />
            قوالب الرسائل
          </h2>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="text-white flex items-center gap-2"
            style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-add-template">
            <FaPlus className="w-3 h-3" />
            قالب جديد
          </Button>
        )}
      </div>

      <Card className="animate-slideUp">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-bold text-muted-foreground">
            المتغيرات المتاحة
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <div className="flex flex-wrap gap-2">
            {vars.map(v => (
              <Badge key={v} variant="outline" className="text-xs cursor-pointer hover:bg-muted transition-colors" style={{ borderColor: "#2E86C1", color: "#2E86C1" }}
                onClick={() => { if (showForm) setTemplate(t => t + " " + v); }}>
                {v}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {showForm && (
        <Card className="animate-slideUp border-2" style={{ borderColor: "#004A99" }}>
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm font-bold" style={{ color: "#004A99" }}>قالب جديد</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            <div className="space-y-2">
              <Label>اسم القالب</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="مثال: رسالة التذكير الأساسية" data-testid="input-template-name" />
            </div>
            <div className="space-y-2">
              <Label>نص الرسالة</Label>
              <Textarea value={template} onChange={e => setTemplate(e.target.value)} placeholder="مرحباً [اسم_العميل]، حان موعد صيانة سيارتك..." rows={4} data-testid="input-template-text" />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => createMutation.mutate({ name, template })} disabled={!name.trim() || !template.trim() || createMutation.isPending} className="text-white"
                style={{ background: "#004A99" }} data-testid="button-save-template">
                <FaSave className="w-3 h-3 ml-2" />
                حفظ
              </Button>
              <Button variant="outline" onClick={() => { setShowForm(false); setName(""); setTemplate(""); }} data-testid="button-cancel-template">
                <FaTimes className="w-3 h-3 ml-2" />
                إلغاء
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : !templates?.length ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground text-sm">لا توجد قوالب بعد</CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {templates.map(t => (
            <Card key={t.id} className="hover:shadow-md transition-all duration-200" data-testid={`template-card-${t.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{t.name}</span>
                    {t.isDefault && (
                      <Badge className="text-xs" style={{ background: "#D35400" }}>
                        <FaStar className="w-2.5 h-2.5 ml-1" />
                        افتراضي
                      </Badge>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {!t.isDefault && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDefaultMutation.mutate(t.id)} data-testid={`button-default-${t.id}`}>
                        <FaStar className="w-3 h-3" style={{ color: "#E67E22" }} />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteMutation.mutate(t.id)} data-testid={`button-delete-template-${t.id}`}>
                      <FaTrash className="w-3 h-3" style={{ color: "#D35400" }} />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg" dir="rtl">{t.template}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
