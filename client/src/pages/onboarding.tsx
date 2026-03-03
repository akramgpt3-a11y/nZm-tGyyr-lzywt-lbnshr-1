import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FaOilCan, FaUserCheck, FaBolt, FaFileInvoice, FaRobot, FaArrowLeft, FaArrowRight, FaStore, FaMapMarkerAlt } from "react-icons/fa";

const slides = [
  {
    title: "زبونك ما عاد بيضيع!",
    text: "زيت تك يضمن لك عودة الزبائن لمحلك مرة ثانية عبر تذكيرات الواتساب الآلية.",
    Icon: FaUserCheck,
    color: "#004A99",
    bgGrad: "linear-gradient(135deg, #004A9920, #2E86C120)",
  },
  {
    title: "سجل بياناتك في 10 ثواني",
    text: "صممنا الواجهة عشان تكون سريعة جداً وما تعطل شغلك.. ضغطات بسيطة والعملية تمت.",
    Icon: FaBolt,
    color: "#E67E22",
    bgGrad: "linear-gradient(135deg, #E67E2220, #D3540020)",
  },
  {
    title: "احترافية تبيض الوجه",
    text: "ارسل فواتير احترافية لزبائنك وراقب أداء عمالك ومبيعاتك بضغطة زر.",
    Icon: FaFileInvoice,
    color: "#2E86C1",
    bgGrad: "linear-gradient(135deg, #2E86C120, #004A9920)",
  },
  {
    title: "تذكير ذكي وتلقائي",
    text: "النظام يعرف متى ينتهي زيت كل سيارة ويقوم بالواجب.. أنت بس ركز في شغلك والباقي علينا.",
    Icon: FaRobot,
    color: "#D35400",
    bgGrad: "linear-gradient(135deg, #D3540020, #E67E2220)",
  },
];

export default function OnboardingPage() {
  const { completeOnboarding } = useAuth();
  const [step, setStep] = useState(0);
  const [showSetup, setShowSetup] = useState(false);
  const [shopName, setShopName] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const isLast = step === slides.length - 1;
  const slide = slides[step];

  async function handleFinish() {
    setLoading(true);
    try {
      await completeOnboarding({ shopName: shopName.trim(), shopAddress: shopAddress.trim() });
    } catch {
      setLoading(false);
    }
  }

  if (showSetup) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
        <Card className="w-full max-w-md animate-slideUp shadow-2xl">
          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
                <FaStore className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold" style={{ color: "#004A99" }}>بيانات محلك</h2>
              <p className="text-sm text-muted-foreground">أدخل اسم وعنوان محلك لإكمال الإعداد</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-base font-bold">
                  <FaStore className="w-4 h-4" style={{ color: "#004A99" }} />
                  اسم المحل
                </Label>
                <Input
                  value={shopName}
                  onChange={e => setShopName(e.target.value)}
                  placeholder="مثال: بنشر الأمانة"
                  className="h-14 text-lg"
                  data-testid="input-shop-name"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-base font-bold">
                  <FaMapMarkerAlt className="w-4 h-4" style={{ color: "#D35400" }} />
                  عنوان المحل
                </Label>
                <Input
                  value={shopAddress}
                  onChange={e => setShopAddress(e.target.value)}
                  placeholder="مثال: صنعاء - شارع حدة"
                  className="h-14 text-lg"
                  data-testid="input-shop-address"
                />
              </div>
            </div>

            <Button
              onClick={handleFinish}
              disabled={loading || !shopName.trim()}
              className="w-full h-14 text-white text-lg font-bold rounded-xl"
              style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}
              data-testid="button-complete-setup"
            >
              {loading ? "جاري الحفظ..." : "حفظ والانتقال للوحة التحكم"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4 animate-oil-drop" style={{ background: "rgba(255,255,255,0.15)" }}>
            <FaOilCan className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">زيت تك</h1>
          <p className="text-sm text-white/60">نظام إدارة البنشر الذكي</p>
        </div>

        <Card className="animate-slideUp shadow-2xl overflow-hidden">
          <CardContent className="p-6 sm:p-8 text-center space-y-6">
            <div
              className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center animate-pulse-glow transition-all duration-500"
              style={{ background: slide.bgGrad }}
            >
              <slide.Icon className="w-10 h-10 transition-all duration-500" style={{ color: slide.color }} />
            </div>

            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold" style={{ color: slide.color }}>{slide.title}</h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{slide.text}</p>
            </div>

            <div className="flex justify-center gap-2 py-2">
              {slides.map((_, i) => (
                <div
                  key={i}
                  className="h-2 rounded-full transition-all duration-300"
                  style={{
                    width: i === step ? "2rem" : "0.5rem",
                    background: i === step ? slide.color : "#e5e7eb",
                  }}
                />
              ))}
            </div>

            <div className="flex gap-3">
              {!isLast && (
                <Button
                  variant="ghost"
                  onClick={() => setShowSetup(true)}
                  className="flex-1 h-12 text-base text-muted-foreground"
                  data-testid="button-skip"
                >
                  تخطي
                </Button>
              )}
              {step > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="h-12 px-4"
                  data-testid="button-prev"
                >
                  <FaArrowRight className="w-4 h-4" />
                </Button>
              )}
              <Button
                onClick={() => isLast ? setShowSetup(true) : setStep(step + 1)}
                className="flex-1 h-12 text-white text-base font-bold rounded-xl"
                style={{ background: isLast ? "linear-gradient(135deg, #D35400, #E67E22)" : "linear-gradient(135deg, #004A99, #2E86C1)" }}
                data-testid={isLast ? "button-start" : "button-next"}
              >
                {isLast ? "ابدأ الآن" : "التالي"}
                {!isLast && <FaArrowLeft className="w-4 h-4 mr-2" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
