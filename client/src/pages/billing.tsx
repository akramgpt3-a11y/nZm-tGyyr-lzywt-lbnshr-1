import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FaCrown, FaCheck, FaStar, FaRocket, FaArrowRight } from "react-icons/fa";
import { Link } from "wouter";

export default function BillingPage() {
  const { data: trialStart } = useQuery<{ value: string | null }>({ queryKey: ["/api/settings", "trial_start_date"] });
  const { data: trialDays } = useQuery<{ value: string | null }>({ queryKey: ["/api/settings", "trial_days"] });

  let daysLeft = 0;
  let totalDays = 60;
  if (trialStart?.value && trialDays?.value) {
    totalDays = parseInt(trialDays.value);
    const elapsed = Math.floor((new Date().getTime() - new Date(trialStart.value).getTime()) / (1000 * 60 * 60 * 24));
    daysLeft = Math.max(0, totalDays - elapsed);
  }

  const progress = totalDays > 0 ? ((totalDays - daysLeft) / totalDays) * 100 : 0;

  const plans = [
    { name: "مجاني", price: "0", period: "تجريبي", features: ["60 يوم مجاناً", "جميع الخدمات الأساسية", "حتى 50 عميل", "تذكيرات واتساب"], color: "#2E86C1", icon: FaStar, current: true },
    { name: "أساسي", price: "99", period: "شهرياً", features: ["عملاء غير محدود", "جميع الخدمات", "تذكيرات تلقائية", "نسخ احتياطي يومي", "دعم فني"], color: "#004A99", icon: FaRocket, current: false },
    { name: "احترافي", price: "199", period: "شهرياً", features: ["كل مميزات الأساسي", "تعدد المستخدمين", "تقارير متقدمة", "واتساب متعدد الأرقام", "أولوية الدعم"], color: "#D35400", icon: FaCrown, current: false },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3">
        <Link href="/settings">
          <Button variant="ghost" size="icon" className="h-10 w-10" data-testid="button-back">
            <FaArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
          <FaCrown className="w-5 h-5" style={{ color: "#E67E22" }} />
          الاشتراكات والباقات
        </h2>
      </div>

      <Card className="border-2" style={{ borderColor: "#E67E22" }}>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-sm" style={{ color: "#004A99" }}>الفترة التجريبية المجانية</p>
              <p className="text-xs text-muted-foreground">رصيد ترويجي {totalDays} يوم</p>
            </div>
            <Badge className="text-sm px-3 py-1" style={{ background: daysLeft > 10 ? "#2E86C1" : "#D35400" }}>
              متبقي {daysLeft} يوم
            </Badge>
          </div>
          <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: "linear-gradient(90deg, #004A99, #2E86C1)" }} />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {plans.map(plan => (
          <Card key={plan.name} className={`relative overflow-hidden transition-all hover:shadow-lg ${plan.current ? "border-2" : ""}`} style={plan.current ? { borderColor: plan.color } : undefined} data-testid={`plan-${plan.name}`}>
            {plan.current && <div className="absolute top-0 left-0 right-0 h-1" style={{ background: plan.color }} />}
            <CardContent className="p-4 space-y-4">
              <div className="text-center space-y-2">
                <plan.icon className="w-8 h-8 mx-auto" style={{ color: plan.color }} />
                <h3 className="font-bold text-lg">{plan.name}</h3>
                <div><span className="text-3xl font-bold" style={{ color: plan.color }}>{plan.price}</span><span className="text-xs text-muted-foreground mr-1">ر.ي / {plan.period}</span></div>
              </div>
              <ul className="space-y-2">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-xs">
                    <FaCheck className="w-3 h-3 flex-shrink-0" style={{ color: plan.color }} />
                    {f}
                  </li>
                ))}
              </ul>
              <Button className="w-full text-white" style={{ background: plan.current ? "#ccc" : plan.color }} disabled={plan.current} data-testid={`button-plan-${plan.name}`}>
                {plan.current ? "الباقة الحالية" : "اشترك الآن"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
