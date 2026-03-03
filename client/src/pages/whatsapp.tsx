import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FaWhatsapp, FaQrcode, FaPlug, FaPowerOff, FaBell, FaArrowRight } from "react-icons/fa";
import { Loader2 } from "lucide-react";
import { Link } from "wouter";

export default function WhatsAppPage() {
  const { toast } = useToast();
  const { data: status, isLoading } = useQuery<{ isConnected: boolean; qrCode?: string }>({
    queryKey: ["/api/whatsapp/status"],
    refetchInterval: 5000,
  });

  const connectMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/whatsapp/connect"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whatsapp/status"] });
      toast({ title: "جاري الاتصال", description: "يرجى مسح رمز QR" });
    },
    onError: () => toast({ title: "خطأ", description: "فشل الاتصال", variant: "destructive" }),
  });

  const disconnectMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/whatsapp/disconnect"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whatsapp/status"] });
      toast({ title: "تم", description: "تم قطع الاتصال" });
    },
  });

  const checkNowMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/reminders/check-now").then(r => r.json()),
    onSuccess: (data: any) => {
      toast({ title: "تم", description: `تم إرسال ${data.sent} من ${data.total} تذكير` });
    },
    onError: () => toast({ title: "خطأ", variant: "destructive" }),
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/settings">
          <Button variant="ghost" size="icon" className="h-10 w-10" data-testid="button-back">
            <FaArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
          <FaWhatsapp className="w-5 h-5" style={{ color: "#25D366" }} />
          ربط الواتساب
        </h2>
      </div>

      <Card className="animate-slideUp">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            حالة الاتصال
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          {isLoading ? (
            <Skeleton className="h-20 w-full rounded-lg" />
          ) : (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${status?.isConnected ? "bg-green-100" : "bg-gray-100"}`}>
                <FaWhatsapp className="w-8 h-8" style={{ color: status?.isConnected ? "#25D366" : "#999" }} />
              </div>
              <Badge className={`text-sm px-4 py-1 ${status?.isConnected ? "bg-green-500" : "bg-gray-400"}`}>
                {status?.isConnected ? "متصل" : "غير متصل"}
              </Badge>

              {status?.qrCode && !status.isConnected && (
                <div className="p-4 bg-white rounded-xl shadow-md">
                  <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                    <FaQrcode className="w-3.5 h-3.5" />
                    امسح هذا الرمز بتطبيق الواتساب
                  </div>
                  <img src={status.qrCode} alt="QR Code" className="w-48 h-48" data-testid="img-qr-code" />
                </div>
              )}

              <div className="flex gap-3">
                {!status?.isConnected ? (
                  <Button onClick={() => connectMutation.mutate()} disabled={connectMutation.isPending} className="text-white flex items-center gap-2"
                    style={{ background: "#25D366" }} data-testid="button-connect">
                    {connectMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FaPlug className="w-4 h-4" />}
                    اتصال
                  </Button>
                ) : (
                  <Button onClick={() => disconnectMutation.mutate()} variant="outline" className="flex items-center gap-2 border-red-300 text-red-600" data-testid="button-disconnect">
                    <FaPowerOff className="w-4 h-4" />
                    قطع الاتصال
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="animate-slideUp">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#D35400" }}>
            <FaBell className="w-4 h-4" />
            التذكيرات اليدوية
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <p className="text-sm text-muted-foreground mb-4">
            يتم إرسال التذكيرات تلقائياً كل يوم الساعة 9 صباحاً. يمكنك أيضاً فحص وإرسال التذكيرات المستحقة الآن.
          </p>
          <Button onClick={() => checkNowMutation.mutate()} disabled={checkNowMutation.isPending} className="text-white flex items-center gap-2"
            style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-check-now">
            {checkNowMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FaBell className="w-4 h-4" />}
            فحص وإرسال الآن
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
