import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FaHeadset, FaWhatsapp, FaPaperPlane, FaCode, FaEnvelope } from "react-icons/fa";

export default function SupportPage() {
  const { toast } = useToast();
  const [type, setType] = useState("");
  const [message, setMessage] = useState("");

  const sendMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/support/message", data),
    onSuccess: () => {
      toast({ title: "تم الإرسال", description: "تم إرسال رسالتك بنجاح" });
      setType("");
      setMessage("");
    },
    onError: () => {
      toast({ title: "خطأ", description: "حدث خطأ في الإرسال", variant: "destructive" });
    },
  });

  function handleSubmit() {
    if (!type || !message.trim()) return;
    sendMutation.mutate({ type, message: message.trim() });
  }

  const supportPhone = "967770000000";

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn max-w-2xl mx-auto">
      <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
        <FaHeadset className="w-5 h-5" />
        الدعم الفني
      </h2>

      <Card>
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}>
            <FaCode className="w-4 h-4" />
            عن المطور
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-3">
          <p className="text-sm text-muted-foreground">
            نظام إدارة البنشر - منصة SaaS متكاملة لإدارة محلات تغيير الزيت والإطارات.
            تم تطويره بأحدث التقنيات لتوفير تجربة سلسة وسريعة.
          </p>
          <div className="flex gap-3">
            <Button asChild className="flex-1 text-white" style={{ background: "#25D366" }} data-testid="button-whatsapp-support">
              <a href={`https://wa.me/${supportPhone}?text=${encodeURIComponent("مرحباً، أحتاج مساعدة في نظام إدارة البنشر")}`} target="_blank" rel="noopener noreferrer">
                <FaWhatsapp className="w-4 h-4 ml-2" />
                واتساب الدعم
              </a>
            </Button>
            <Button asChild variant="outline" className="flex-1" data-testid="button-email-support">
              <a href="mailto:support@benshr.com">
                <FaEnvelope className="w-4 h-4 ml-2" style={{ color: "#004A99" }} />
                البريد الإلكتروني
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#D35400" }}>
            <FaPaperPlane className="w-4 h-4" />
            إرسال رسالة سريعة
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div className="space-y-2">
            <Label>نوع الرسالة</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger data-testid="select-support-type"><SelectValue placeholder="اختر نوع المشكلة / المقترح" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="bug">مشكلة تقنية (Bug)</SelectItem>
                <SelectItem value="feature">مقترح / ميزة جديدة</SelectItem>
                <SelectItem value="billing">استفسار عن الاشتراك</SelectItem>
                <SelectItem value="other">أخرى</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>نص الرسالة</Label>
            <Textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="اكتب رسالتك هنا..." rows={4} data-testid="textarea-support-message" />
          </div>
          <Button onClick={handleSubmit} disabled={!type || !message.trim() || sendMutation.isPending} className="w-full text-white" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-send-support">
            <FaPaperPlane className="w-3 h-3 ml-2" />
            إرسال
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
