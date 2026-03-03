import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FaCar, FaOilCan, FaWrench, FaCalendarAlt, FaUsers, FaBell, FaFire, FaChartLine, FaExclamationTriangle, FaPhone, FaCopy, FaSms, FaWhatsapp, FaEdit, FaUser, FaTimes } from "react-icons/fa";
import { Phone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import type { Customer, Visit, Service, CarType, CustomerCar } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { data: customers, isLoading: loadingC } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });
  const { data: visits, isLoading: loadingV } = useQuery<Visit[]>({ queryKey: ["/api/visits"] });
  const { data: services } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: carTypes } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: allCars } = useQuery<CustomerCar[]>({ queryKey: ["/api/customer-cars"] });
  const { data: trialStart } = useQuery<{ value: string | null }>({ queryKey: ["/api/settings", "trial_start_date"] });
  const { data: trialDays } = useQuery<{ value: string | null }>({ queryKey: ["/api/settings", "trial_days"] });

  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);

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

  function copyPhone(phone: string) {
    navigator.clipboard.writeText(phone);
    toast({ title: "تم النسخ", description: `تم نسخ الرقم: ${phone}` });
  }

  function openWhatsApp(phone: string, name: string) {
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    const msg = encodeURIComponent(`مرحباً ${name}، نتشرف بخدمتك!`);
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank");
  }

  const selectedCust = selectedVisit ? customers?.find(c => c.id === selectedVisit.customerId) : null;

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
          <Button className="flex items-center gap-2 px-5 py-3 rounded-xl text-white text-base font-bold animate-pulse-glow" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-quick-add">
            <FaWrench className="w-4 h-4" />
            زيارة جديدة
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div onClick={() => navigate("/customers")} className="cursor-pointer">
          <StatCard icon={<FaUsers className="w-5 h-5" />} label="إجمالي العملاء" value={isLoading ? null : customers?.length || 0} color="#004A99" testId="stat-customers" />
        </div>
        <div onClick={() => navigate("/customers")} className="cursor-pointer">
          <StatCard icon={<FaOilCan className="w-5 h-5 animate-oil-drop" />} label="إجمالي الزيارات" value={isLoading ? null : visits?.length || 0} color="#2E86C1" testId="stat-visits" />
        </div>
        <div onClick={() => navigate("/customers?filter=today")} className="cursor-pointer">
          <StatCard icon={<FaCalendarAlt className="w-5 h-5" />} label="زيارات اليوم" value={isLoading ? null : todayVisits.length} color="#D35400" testId="stat-today" />
        </div>
        <div onClick={() => navigate("/customers?filter=due")} className="cursor-pointer">
          <StatCard icon={<FaBell className="w-5 h-5 animate-flicker" />} label="تذكيرات مستحقة" value={isLoading ? null : dueVisits.length} color="#E67E22" testId="stat-due" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => navigate("/customers?filter=returned")} data-testid="card-roi">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A9920, #2E86C120)" }}>
              <FaChartLine className="w-6 h-6" style={{ color: "#004A99" }} />
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "#004A99" }}>{roiPercent}%</p>
              <p className="text-sm text-muted-foreground">عملاء عادوا بفضل التطبيق ({returnedCustomers.length})</p>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => navigate("/customers?filter=lost")} data-testid="card-lost">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={{ background: "#D3540015" }}>
              <FaExclamationTriangle className="w-6 h-6 animate-flicker" style={{ color: "#D35400" }} />
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "#D35400" }}>{lostCustomers.length}</p>
              <p className="text-sm text-muted-foreground">عملاء متسربون (تجاوزوا 30 يوم)</p>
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
                <div key={visit.id} className="flex items-center justify-between p-2 rounded-lg bg-orange-50 dark:bg-orange-950/20 cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedVisit(visit)} data-testid={`due-visit-${visit.id}`}>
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
                  <div key={visit.id} className="flex items-center justify-between p-3 rounded-xl border bg-card hover:shadow-md transition-all duration-200 cursor-pointer" onClick={() => setSelectedVisit(visit)} data-testid={`visit-row-${visit.id}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A9920, #2E86C120)" }}>
                        <FaCar className="w-4 h-4" style={{ color: "#004A99" }} />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{cust?.name || "—"}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{getCarTypeName(visit.carId)}</span>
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

      <Dialog open={!!selectedVisit} onOpenChange={(open) => !open && setSelectedVisit(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base" style={{ color: "#004A99" }}>
              <FaWrench className="w-4 h-4" />
              تفاصيل الزيارة
            </DialogTitle>
          </DialogHeader>
          {selectedVisit && selectedCust && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl border space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FaUser className="w-4 h-4" style={{ color: "#004A99" }} />
                    <span className="font-bold">{selectedCust.name}</span>
                  </div>
                  <Badge className="text-xs" style={{ background: "#2E86C1" }}>{getServiceName(selectedVisit.serviceId)}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <span><FaPhone className="w-3 h-3 inline ml-1" />{selectedCust.phone}</span>
                  <span><FaCalendarAlt className="w-3 h-3 inline ml-1" />{selectedVisit.serviceDate}</span>
                  <span><FaCar className="w-3 h-3 inline ml-1" />{getCarTypeName(selectedVisit.carId)} - {getCarPlate(selectedVisit.carId)}</span>
                  {selectedVisit.mileageAtVisit && <span>الممشى: {selectedVisit.mileageAtVisit.toLocaleString()} كم</span>}
                  {selectedVisit.price && <span>السعر: {selectedVisit.price} ر.ي</span>}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <Button variant="outline" onClick={() => copyPhone(selectedCust.phone)} className="h-14 flex flex-col items-center gap-1.5 text-xs font-bold rounded-xl" data-testid="modal-copy">
                  <FaCopy className="w-5 h-5" style={{ color: "#004A99" }} />نسخ
                </Button>
                <Button variant="outline" asChild className="h-14 flex flex-col items-center gap-1.5 text-xs font-bold rounded-xl" data-testid="modal-call">
                  <a href={`tel:+${selectedCust.phone}`}><Phone className="w-5 h-5" style={{ color: "#2E86C1" }} />اتصال</a>
                </Button>
                <Button variant="outline" asChild className="h-14 flex flex-col items-center gap-1.5 text-xs font-bold rounded-xl" data-testid="modal-sms">
                  <a href={`sms:+${selectedCust.phone}`}><FaSms className="w-5 h-5" style={{ color: "#D35400" }} />رسالة</a>
                </Button>
                <Button variant="outline" onClick={() => openWhatsApp(selectedCust.phone, selectedCust.name)} className="h-14 flex flex-col items-center gap-1.5 text-xs font-bold rounded-xl" data-testid="modal-whatsapp">
                  <FaWhatsapp className="w-5 h-5" style={{ color: "#25D366" }} />واتساب
                </Button>
              </div>

              <div className="flex gap-2">
                <Button onClick={() => { setSelectedVisit(null); navigate(`/customers/${selectedCust.id}`); }} className="flex-1 h-12 text-white text-base font-bold rounded-xl" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }} data-testid="modal-profile">
                  <FaUser className="w-4 h-4 ml-2" />
                  الملف الشخصي للعميل
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ icon, label, value, color, testId }: { icon: React.ReactNode; label: string; value: number | null; color: string; testId: string }) {
  return (
    <Card className="hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5" data-testid={testId}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
            <span style={{ color }}>{icon}</span>
          </div>
          <div>
            {value === null ? (
              <Skeleton className="h-7 w-10 mb-1" />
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
