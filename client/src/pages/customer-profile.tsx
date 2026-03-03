import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { FaCar, FaUser, FaPhone, FaTachometerAlt, FaCopy, FaSms, FaWhatsapp, FaArrowRight, FaCalendarAlt, FaWrench, FaBrain, FaBell, FaChartLine, FaHistory } from "react-icons/fa";
import { Phone } from "lucide-react";
import type { Customer, CarType, Visit, Service, CustomerCar } from "@shared/schema";

export default function CustomerProfile() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [match, params] = useRoute("/customers/:id");
  const customerId = params?.id;

  const { data: customers } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });
  const { data: allCars } = useQuery<CustomerCar[]>({ queryKey: ["/api/customer-cars"] });
  const { data: visits } = useQuery<Visit[]>({ queryKey: ["/api/visits"] });
  const { data: services } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: carTypes } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });

  const customer = customers?.find(c => c.id === customerId);
  const customerCars = allCars?.filter(c => c.customerId === customerId) || [];
  const customerVisits = visits?.filter(v => v.customerId === customerId)?.sort((a, b) => (b.serviceDate > a.serviceDate ? 1 : -1)) || [];

  const getCarTypeName = (id: string) => carTypes?.find(c => c.id === id)?.name || "";
  const getServiceName = (id: string) => services?.find(s => s.id === id)?.name || "";
  const getCarInfo = (carId: string) => {
    const car = allCars?.find(c => c.id === carId);
    if (!car) return { type: "", plate: "" };
    return { type: getCarTypeName(car.carTypeId), plate: car.plateNumber };
  };

  const insights = useMemo(() => {
    if (!customerVisits.length || !services?.length) return [];
    const result: string[] = [];
    const serviceGroups: Record<string, Visit[]> = {};
    for (const v of customerVisits) {
      if (!serviceGroups[v.serviceId]) serviceGroups[v.serviceId] = [];
      serviceGroups[v.serviceId].push(v);
    }
    for (const [svcId, svcs] of Object.entries(serviceGroups)) {
      const svcName = getServiceName(svcId);
      if (svcs.length >= 2) {
        const sorted = [...svcs].sort((a, b) => (a.serviceDate > b.serviceDate ? 1 : -1));
        let totalDays = 0;
        for (let i = 1; i < sorted.length; i++) {
          const d1 = new Date(sorted[i - 1].serviceDate);
          const d2 = new Date(sorted[i].serviceDate);
          totalDays += Math.abs(d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24);
        }
        const avgDays = Math.round(totalDays / (sorted.length - 1));
        if (avgDays > 0) {
          result.push(`هذا العميل يقوم بـ ${svcName} كل ${avgDays} يوم تقريباً`);
        }
      }
      result.push(`عدد مرات ${svcName}: ${svcs.length} مرة`);
    }
    if (customerVisits.length > 0) {
      result.push(`إجمالي الزيارات: ${customerVisits.length} زيارة`);
      result.push(`آخر زيارة: ${customerVisits[0].serviceDate}`);
    }
    return result;
  }, [customerVisits, services]);

  const suggestions = useMemo(() => {
    if (!customerCars.length || !services?.length || !customerVisits.length) return [];
    const result: { text: string; urgency: "high" | "medium" | "low" }[] = [];
    const today = new Date();

    for (const car of customerCars) {
      const carVisits = customerVisits.filter(v => v.carId === car.id);
      if (carVisits.length === 0) continue;
      const carName = `${getCarTypeName(car.carTypeId)} (${car.plateNumber})`;

      for (const svc of services) {
        if (!svc.isActive) continue;
        const svcVisits = carVisits.filter(v => v.serviceId === svc.id);
        if (svcVisits.length === 0) continue;
        const lastVisit = svcVisits[0];
        const lastDate = new Date(lastVisit.serviceDate);
        const daysSince = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        const reminderDays = svc.reminderMonths * 30;

        if (daysSince > reminderDays) {
          result.push({
            text: `تنبيه: سيارة ${carName} تجاوزت موعد ${svc.name} بـ ${daysSince - reminderDays} يوم`,
            urgency: "high",
          });
        } else if (daysSince > reminderDays * 0.8) {
          result.push({
            text: `سيارة ${carName} تقترب من موعد ${svc.name} (متبقي ${reminderDays - daysSince} يوم)`,
            urgency: "medium",
          });
        }

        if (lastVisit.mileageAtVisit && svc.reminderKm) {
          const kmSorted = svcVisits.filter(v => v.mileageAtVisit).sort((a, b) => (a.serviceDate > b.serviceDate ? 1 : -1));
          if (kmSorted.length >= 2) {
            const first = kmSorted[0];
            const last = kmSorted[kmSorted.length - 1];
            const kmDiff = (last.mileageAtVisit || 0) - (first.mileageAtVisit || 0);
            const d1 = new Date(first.serviceDate);
            const d2 = new Date(last.serviceDate);
            const dDays = Math.max(1, Math.abs(d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
            const dailyKm = kmDiff / dDays;
            if (dailyKm > 0) {
              const estimatedNow = (last.mileageAtVisit || 0) + dailyKm * daysSince;
              const nextKm = (lastVisit.mileageAtVisit || 0) + svc.reminderKm;
              if (estimatedNow > nextKm) {
                result.push({
                  text: `بناءً على الممشى المتوقع، سيارة ${carName} تحتاج ${svc.name} الآن (الممشى المقدر: ${Math.round(estimatedNow).toLocaleString()} كم)`,
                  urgency: "high",
                });
              }
            }
          }
        }
      }
    }
    return result;
  }, [customerCars, customerVisits, services, carTypes]);

  function copyPhone(phone: string) {
    navigator.clipboard.writeText(phone);
    toast({ title: "تم النسخ", description: `تم نسخ الرقم: ${phone}` });
  }

  function openWhatsApp(phone: string, name: string) {
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    const msg = encodeURIComponent(`مرحباً ${name}، نتشرف بخدمتك!`);
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank");
  }

  if (!customer) {
    return (
      <div className="p-4 sm:p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-5 animate-fadeIn max-w-3xl mx-auto">
      <Button variant="ghost" onClick={() => navigate("/customers")} className="gap-2 text-sm" data-testid="button-back">
        <FaArrowRight className="w-3 h-3" />
        رجوع للعملاء
      </Button>

      <Card className="border-2" style={{ borderColor: "#004A99" }}>
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
              <FaUser className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold" data-testid="text-customer-name">{customer.name}</h2>
              <p className="text-sm text-muted-foreground flex items-center gap-1"><FaPhone className="w-3 h-3" />{customer.phone}</p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <Button variant="outline" onClick={() => copyPhone(customer.phone)} className="h-14 flex flex-col items-center gap-1.5 text-xs font-bold rounded-xl" data-testid="action-copy">
              <FaCopy className="w-5 h-5" style={{ color: "#004A99" }} />نسخ
            </Button>
            <Button variant="outline" asChild className="h-14 flex flex-col items-center gap-1.5 text-xs font-bold rounded-xl" data-testid="action-call">
              <a href={`tel:+${customer.phone}`}><Phone className="w-5 h-5" style={{ color: "#2E86C1" }} />اتصال</a>
            </Button>
            <Button variant="outline" asChild className="h-14 flex flex-col items-center gap-1.5 text-xs font-bold rounded-xl" data-testid="action-sms">
              <a href={`sms:+${customer.phone}`}><FaSms className="w-5 h-5" style={{ color: "#D35400" }} />رسالة</a>
            </Button>
            <Button variant="outline" onClick={() => openWhatsApp(customer.phone, customer.name)} className="h-14 flex flex-col items-center gap-1.5 text-xs font-bold rounded-xl" data-testid="action-whatsapp">
              <FaWhatsapp className="w-5 h-5" style={{ color: "#25D366" }} />واتساب
            </Button>
          </div>
        </CardContent>
      </Card>

      {suggestions.length > 0 && (
        <Card className="border-r-4 animate-slideUp" style={{ borderRightColor: "#D35400" }}>
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#D35400" }}>
              <FaBell className="w-4 h-4 animate-flicker" />
              توصيات الصيانة
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 space-y-2">
            {suggestions.map((s, i) => (
              <div key={i} className="flex items-start gap-2 p-3 rounded-xl" style={{ background: s.urgency === "high" ? "#D3540010" : s.urgency === "medium" ? "#E67E2210" : "#2E86C110" }} data-testid={`suggestion-${i}`}>
                <FaBell className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: s.urgency === "high" ? "#D35400" : s.urgency === "medium" ? "#E67E22" : "#2E86C1" }} />
                <p className="text-sm font-medium">{s.text}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {insights.length > 0 && (
        <Card className="animate-slideUp">
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#2E86C1" }}>
              <FaBrain className="w-4 h-4" />
              رؤى ذكية
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 space-y-2">
            {insights.map((text, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
                <FaChartLine className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#2E86C1" }} />
                <p className="text-sm">{text}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="animate-slideUp">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}>
            <FaCar className="w-4 h-4" />
            سجل السيارات ({customerCars.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3 space-y-2">
          {customerCars.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">لا توجد سيارات مسجلة</p>
          ) : customerCars.map(car => (
            <div key={car.id} className="flex items-center justify-between p-3 rounded-xl border" data-testid={`car-${car.id}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A9915, #2E86C115)" }}>
                  <FaCar className="w-4 h-4" style={{ color: "#004A99" }} />
                </div>
                <div>
                  <p className="text-sm font-bold">{getCarTypeName(car.carTypeId)}</p>
                  <p className="text-xs text-muted-foreground">{car.plateNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <FaTachometerAlt className="w-3 h-3" />
                <span>{car.currentMileage.toLocaleString()} كم</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="animate-slideUp">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}>
            <FaHistory className="w-4 h-4" />
            سجل الزيارات ({customerVisits.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3 space-y-2">
          {customerVisits.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">لا توجد زيارات</p>
          ) : customerVisits.map(visit => {
            const carInfo = getCarInfo(visit.carId);
            return (
              <div key={visit.id} className="flex items-center justify-between p-3 rounded-xl border" data-testid={`visit-${visit.id}`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #2E86C115, #004A9915)" }}>
                    <FaWrench className="w-4 h-4" style={{ color: "#2E86C1" }} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{getServiceName(visit.serviceId)}</p>
                    <p className="text-xs text-muted-foreground">{carInfo.type} - {carInfo.plate}</p>
                  </div>
                </div>
                <div className="text-left">
                  <Badge className="text-xs mb-1" style={{ background: "#2E86C1" }}>{visit.serviceDate}</Badge>
                  {visit.price && <p className="text-xs text-muted-foreground">{visit.price} ر.ي</p>}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
