import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Smartphone, Wifi, WifiOff, RefreshCw, QrCode, Send } from "lucide-react";

interface WhatsAppState {
  qrCode: string | null;
  isReady: boolean;
  isConnecting: boolean;
  phoneNumber: string | null;
}

export default function WhatsAppPage() {
  const { toast } = useToast();

  const { data: status, isLoading } = useQuery<WhatsAppState>({
    queryKey: ["/api/whatsapp/status"],
    refetchInterval: 3000,
  });

  const connectMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/whatsapp/connect");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whatsapp/status"] });
      toast({ title: "جاري الاتصال", description: "يرجى مسح رمز QR من تطبيق الواتساب" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في الاتصال", description: error.message, variant: "destructive" });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/whatsapp/disconnect");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whatsapp/status"] });
      toast({ title: "تم قطع الاتصال" });
    },
  });

  const checkRemindersMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/reminders/check-now");
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "تم فحص التذكيرات",
        description: `تم إرسال ${data.sent} من أصل ${data.total} تذكير`,
      });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-lg mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 rounded-md" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold mb-1" style={{ color: "#004A99" }} data-testid="text-whatsapp-title">
          ربط الواتساب
        </h2>
        <p className="text-sm text-muted-foreground">اربط رقم الواتساب لإرسال التذكيرات تلقائياً</p>
      </div>

      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="flex items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5" style={{ color: "#004A99" }} />
              <h3 className="font-bold" style={{ color: "#004A99" }}>حالة الاتصال</h3>
            </div>
            {status?.isReady ? (
              <Badge className="gap-1 text-white" style={{ backgroundColor: "#27ae60" }}>
                <Wifi className="w-3 h-3" />
                متصل
              </Badge>
            ) : status?.isConnecting ? (
              <Badge className="gap-1" style={{ backgroundColor: "#E67E22", color: "white" }}>
                <RefreshCw className="w-3 h-3 animate-spin" />
                جاري الاتصال
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1">
                <WifiOff className="w-3 h-3" />
                غير متصل
              </Badge>
            )}
          </div>

          {status?.isReady && status.phoneNumber && (
            <div className="p-4 rounded-md mb-4" style={{ backgroundColor: "#27ae6010", borderRight: "3px solid #27ae60" }}>
              <p className="text-sm font-semibold" style={{ color: "#27ae60" }}>متصل بالرقم:</p>
              <p className="text-lg font-bold mt-1" dir="ltr">{status.phoneNumber}</p>
            </div>
          )}

          {status?.qrCode && !status.isReady && (
            <div className="text-center mb-6">
              <div className="p-4 rounded-md bg-white inline-block mb-3">
                <img
                  src={status.qrCode}
                  alt="WhatsApp QR Code"
                  className="w-64 h-64 mx-auto"
                  data-testid="img-whatsapp-qr"
                />
              </div>
              <div className="flex items-center gap-2 justify-center text-sm text-muted-foreground">
                <QrCode className="w-4 h-4" />
                <p>{"افتح تطبيق الواتساب > الأجهزة المرتبطة > ربط جهاز"}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {!status?.isReady && !status?.isConnecting && (
              <Button
                onClick={() => connectMutation.mutate()}
                disabled={connectMutation.isPending}
                className="w-full text-white"
                style={{ backgroundColor: "#004A99" }}
                data-testid="button-connect-whatsapp"
              >
                <Smartphone className="w-4 h-4 ml-2" />
                {connectMutation.isPending ? "جاري الاتصال..." : "بدء الاتصال"}
              </Button>
            )}

            {status?.isReady && (
              <>
                <Button
                  onClick={() => checkRemindersMutation.mutate()}
                  disabled={checkRemindersMutation.isPending}
                  className="w-full text-white"
                  style={{ backgroundColor: "#D35400" }}
                  data-testid="button-check-reminders"
                >
                  <Send className="w-4 h-4 ml-2" />
                  {checkRemindersMutation.isPending ? "جاري الإرسال..." : "إرسال التذكيرات المستحقة الآن"}
                </Button>

                <Button
                  onClick={() => disconnectMutation.mutate()}
                  variant="outline"
                  className="w-full"
                  data-testid="button-disconnect-whatsapp"
                >
                  <WifiOff className="w-4 h-4 ml-2" />
                  قطع الاتصال
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 md:p-6">
          <h3 className="font-bold mb-3" style={{ color: "#004A99" }}>كيف يعمل النظام؟</h3>
          <div className="space-y-3">
            {[
              { step: "1", text: "اربط رقم واتساب المحل بمسح رمز QR", color: "#004A99" },
              { step: "2", text: "سجل بيانات العملاء ونوع سياراتهم وزيوتهم", color: "#2E86C1" },
              { step: "3", text: "النظام يحسب موعد التذكير تلقائياً", color: "#E67E22" },
              { step: "4", text: "يرسل رسالة واتساب تلقائية عند حلول الموعد", color: "#D35400" },
            ].map(({ step, text, color }) => (
              <div key={step} className="flex items-start gap-3">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: color }}
                >
                  {step}
                </div>
                <p className="text-sm pt-1">{text}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
