import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Plus, Trash2, Star, Tag } from "lucide-react";
import type { MessageTemplate } from "@shared/schema";

const availableVars = [
  { key: "اسم_العميل", label: "اسم العميل" },
  { key: "نوع_السيارة", label: "نوع السيارة" },
  { key: "نوع_الزيت", label: "نوع الزيت" },
  { key: "رقم_اللوحة", label: "رقم اللوحة" },
  { key: "الممشى", label: "الممشى" },
];

export default function MessagesPage() {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [template, setTemplate] = useState("");

  const { data: templates = [], isLoading } = useQuery<MessageTemplate[]>({
    queryKey: ["/api/message-templates"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!name.trim() || !template.trim()) return;
      await apiRequest("POST", "/api/message-templates", {
        name: name.trim(),
        template: template.trim(),
        isDefault: templates.length === 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/message-templates"] });
      setName("");
      setTemplate("");
      toast({ title: "تمت الإضافة", description: "تم حفظ قالب الرسالة" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/message-templates/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/message-templates"] }); },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/message-templates/${id}`, { isDefault: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/message-templates"] });
      toast({ title: "تم التحديث", description: "تم تعيين القالب كافتراضي" });
    },
  });

  const insertVar = (varKey: string) => {
    setTemplate((prev) => prev + `[${varKey}]`);
  };

  const previewText = template
    .replace(/\[اسم_العميل\]/g, "أحمد محمد")
    .replace(/\[نوع_السيارة\]/g, "تويوتا كامري")
    .replace(/\[نوع_الزيت\]/g, "موبيل 1")
    .replace(/\[رقم_اللوحة\]/g, "أ ب ج 1234")
    .replace(/\[الممشى\]/g, "50,000");

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 rounded-md" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold mb-1" style={{ color: "#004A99" }} data-testid="text-messages-title">
          تخصيص الرسالة
        </h2>
        <p className="text-sm text-muted-foreground">أنشئ قوالب رسائل التذكير مع المتغيرات</p>
      </div>

      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5" style={{ color: "#004A99" }} />
            <h3 className="font-bold" style={{ color: "#004A99" }}>قالب جديد</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">اسم القالب</label>
              <Input
                placeholder="مثال: رسالة التذكير الأساسية"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="input-template-name"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">نص الرسالة</label>
              <Textarea
                placeholder="اكتب نص الرسالة واستخدم المتغيرات أدناه..."
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="min-h-[100px]"
                data-testid="input-template-text"
              />
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-2 block flex items-center gap-1">
                <Tag className="w-3 h-3" />
                المتغيرات المتاحة (اضغط لإدراج)
              </label>
              <div className="flex flex-wrap gap-2">
                {availableVars.map((v) => (
                  <Button
                    key={v.key}
                    variant="outline"
                    size="sm"
                    onClick={() => insertVar(v.key)}
                    data-testid={`button-var-${v.key}`}
                  >
                    [{v.key}]
                  </Button>
                ))}
              </div>
            </div>

            {template && (
              <div className="p-3 rounded-md" style={{ backgroundColor: "#2E86C110", borderRight: "3px solid #2E86C1" }}>
                <p className="text-xs font-semibold mb-1" style={{ color: "#2E86C1" }}>معاينة الرسالة:</p>
                <p className="text-sm whitespace-pre-wrap" data-testid="text-template-preview">{previewText}</p>
              </div>
            )}

            <Button
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending || !name.trim() || !template.trim()}
              className="w-full text-white"
              style={{ backgroundColor: "#004A99" }}
              data-testid="button-save-template"
            >
              <Plus className="w-4 h-4 ml-2" />
              حفظ القالب
            </Button>
          </div>
        </CardContent>
      </Card>

      {templates.length > 0 && (
        <Card>
          <CardContent className="p-4 md:p-6">
            <h3 className="font-bold mb-4" style={{ color: "#004A99" }}>القوالب المحفوظة</h3>
            <div className="space-y-3">
              {templates.map((t) => (
                <div key={t.id} className="p-3 rounded-md bg-muted/50" data-testid={`template-${t.id}`}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm">{t.name}</p>
                      {t.isDefault && (
                        <Badge className="text-xs gap-1 text-white" style={{ backgroundColor: "#E67E22" }}>
                          <Star className="w-3 h-3" />
                          افتراضي
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {!t.isDefault && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDefaultMutation.mutate(t.id)}
                          title="تعيين كافتراضي"
                          data-testid={`button-set-default-${t.id}`}
                        >
                          <Star className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteMutation.mutate(t.id)}
                        data-testid={`button-delete-template-${t.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{t.template}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
