import { useQuery } from "@tanstack/react-query";
import { FaCar, FaOilCan, FaWrench, FaCalendarAlt, FaUsers, FaBell, FaFire, FaChartLine, FaExclamationTriangle } from "react-icons/fa";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import type { Customer, Visit, Service, CarType, CustomerCar } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: customers, isLoading: loadingC } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });
  const { data: visits, isLoading: loadingV } = useQuery<Visit[]>({ queryKey: ["/api/visits"] });
  const { data: services } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: carTypes } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: allCars } = useQuery<CustomerCar[]>({ queryKey: ["/api/customer-cars"] });
  const { data: trialStart } = useQuery<{ value: string | null }>({ queryKey: ["/api/settings", "trial_start_date"] });
  const { data: trialDays } = useQuery<{ value: string | null }>({ queryKey: ["/api/settings", "trial_days"] });

  const isLoading = loadingC || loadingV;

  const today = new Date().toISOString().split("T")[0];
  const todayDate = new Date();
  const dueVisits = visits?.filter(v => v.nextReminderDate <= today && !v.reminded) || [];
  const todayVisits = visits?.filter(v => v.serviceDate === today) || [];

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];

  const lostCustomers = customers?.filter(c => {
    const custVisits = visits?.filter(v => v.customerId === c.id) || [];
    if (custVisits.length === 0) return false;
    const lastVisit = custVisits.sort((a, b) => (b.serviceDate > a.serviceDate ? 1 : -1))[0];
    return lastVisit.nextReminderDate < thirtyDaysAgoStr && !lastVisit.reminded;
  }) || [];

  const returnedCustomers = customers?.filter(c => {
    const custVisits = visits?.filter(v => v.customerId === c.id) || [];
    return custVisits.length > 1;
  }) || [];
  const roiPercent = customers?.length ? Math.round((returnedCustomers.length / customers.length) * 100) : 0;

  let trialDaysLeft = 0;
  if (trialStart?.value && trialDays?.value) {
    const start = new Date(trialStart.value);
    const totalDays = parseInt(trialDays.value);
    const elapsed = Math.floor((todayDate.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    trialDaysLeft = Math.max(0, totalDays - elapsed);
  }

  const getCarTypeName = (carId: string) => {
    const car = allCars?.find(c => c.id === carId);
    return car ? carTypes?.find(ct => ct.id === car.carTypeId)?.name || "" : "";
  };
  const getCarPlate = (carId: string) => allCars?.find(c => c.id === carId)?.plateNumber || "";
  const getServiceName = (id: string) => services?.find(s => s.id === id)?.name || "";

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn">
      {user?.role === "admin" && trialDaysLeft > 0 && (
        <div className="p-3 rounded-xl text-white text-sm font-bold text-center animate-pulse-glow" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="trial-banner">
          متبقي {trialDaysLeft} يوماً في الفترة التجريبية المجانية
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FaFire className="w-5 h-5 animate-flicker" style={{ color: "#D35400" }} />
          <h2 className="text-xl font-bold" style={{ color: "#004A99" }} data-testid="text-page-title">لوحة التحكم</h2>
        </div>
        <Link href="/add-visit">
          <Button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold animate-pulse-glow"
            style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }}
            data-testid="button-quick-add"
          >
            <FaWrench className="w-4 h-4" />
            زيارة جديدة
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div onClick={() => navigate("/customers")} className="cursor-pointer">
          <StatCard icon={<FaUsers className="w-5 h-5" />} label="إجمالي العملاء" value={isLoading ? null : customers?.length || 0} color="#004A99" testId="stat-customers" />
        </div>
        <StatCard icon={<FaOilCan className="w-5 h-5 animate-oil-drop" />} label="إجمالي الزيارات" value={isLoading ? null : visits?.length || 0} color="#2E86C1" testId="stat-visits" />
        <StatCard icon={<FaCalendarAlt className="w-5 h-5" />} label="زيارات اليوم" value={isLoading ? null : todayVisits.length} color="#D35400" testId="stat-today" />
        <StatCard icon={<FaBell className="w-5 h-5 animate-flicker" />} label="تذكيرات مستحقة" value={isLoading ? null : dueVisits.length} color="#E67E22" testId="stat-due" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => navigate("/customers")} data-testid="card-roi">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A9920, #2E86C120)" }}>
              <FaChartLine className="w-5 h-5" style={{ color: "#004A99" }} />
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "#004A99" }}>{roiPercent}%</p>
              <p className="text-xs text-muted-foreground">عملاء عادوا بفضل التطبيق ({returnedCustomers.length})</p>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => navigate("/customers")} data-testid="card-lost">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "#D3540015" }}>
              <FaExclamationTriangle className="w-5 h-5 animate-flicker" style={{ color: "#D35400" }} />
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "#D35400" }}>{lostCustomers.length}</p>
              <p className="text-xs text-muted-foreground">عملاء متسربون (تجاوزوا 30 يوم)</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {dueVisits.length > 0 && (
        <Card className="border-r-4 animate-slideUp" style={{ borderRightColor: "#D35400" }}>
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#D35400" }}>
              <FaBell className="w-4 h-4 animate-flicker" />
              تذكيرات مستحقة ({dueVisits.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 space-y-2">
            {dueVisits.slice(0, 5).map(visit => {
              const cust = customers?.find(c => c.id === visit.customerId);
              return cust ? (
                <div key={visit.id} className="flex items-center justify-between p-2 rounded-lg bg-orange-50 dark:bg-orange-950/20" data-testid={`due-visit-${visit.id}`}>
                  <div className="flex items-center gap-2">
                    <FaCar className="w-3.5 h-3.5" style={{ color: "#D35400" }} />
                    <span className="text-sm font-medium">{cust.name}</span>
                    <span className="text-xs text-muted-foreground">- {getServiceName(visit.serviceId)}</span>
                  </div>
                  <Badge variant="outline" className="text-xs" style={{ borderColor: "#D35400", color: "#D35400" }}>
                    {visit.nextReminderDate}
                  </Badge>
                </div>
              ) : null;
            })}
          </CardContent>
        </Card>
      )}

      <Card className="animate-slideUp">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}>
            <FaCalendarAlt className="w-4 h-4" />
            آخر الزيارات
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
            </div>
          ) : !visits?.length ? (
            <p className="text-center py-8 text-muted-foreground text-sm">لا توجد زيارات بعد</p>
          ) : (
            <div className="space-y-2">
              {visits.sort((a, b) => (b.serviceDate > a.serviceDate ? 1 : -1)).slice(0, 10).map(visit => {
                const cust = customers?.find(c => c.id === visit.customerId);
                return (
                  <div key={visit.id} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:shadow-md transition-shadow duration-200" data-testid={`visit-row-${visit.id}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A9920, #2E86C120)" }}>
                        <FaCar className="w-4 h-4" style={{ color: "#004A99" }} />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{cust?.name || "—"}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{getCarTypeName(visit.carId)}</span>
                          <span>•</span>
                          <span>{getCarPlate(visit.carId)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-left">
                      <Badge className="text-xs mb-1" style={{ background: "#2E86C1" }}>{getServiceName(visit.serviceId)}</Badge>
                      <p className="text-xs text-muted-foreground">{visit.serviceDate}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon, label, value, color, testId }: { icon: React.ReactNode; label: string; value: number | null; color: string; testId: string }) {
  return (
    <Card className="hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5" data-testid={testId}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
            <span style={{ color }}>{icon}</span>
          </div>
          <div>
            {value === null ? (
              <Skeleton className="h-6 w-10 mb-1" />
            ) : (
              <p className="text-2xl font-bold" style={{ color }}>{value}</p>
            )}
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
