import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { FaCar, FaUsers, FaPhone, FaTachometerAlt, FaCopy, FaSms, FaWhatsapp, FaChevronDown, FaChevronUp, FaUser, FaFilter, FaTimes } from "react-icons/fa";
import { Search, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useSearch } from "wouter";
import type { Customer, CarType, Visit, Service, CustomerCar } from "@shared/schema";

const FILTER_LABELS: Record<string, string> = {
  today: "زيارات اليوم",
  due: "تذكيرات مستحقة",
  returned: "عملاء عادوا",
  lost: "عملاء متسربون",
};

export default function CustomersPage() {
  const { toast } = useToast();
  const searchStr = useSearch();
  const urlParams = new URLSearchParams(searchStr);
  const filterParam = urlParams.get("filter");

  const { data: customers, isLoading } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });
  const { data: carTypes } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: visits } = useQuery<Visit[]>({ queryKey: ["/api/visits"] });
  const { data: services } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: allCars } = useQuery<CustomerCar[]>({ queryKey: ["/api/customer-cars"] });

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const getCarTypeName = (id: string) => carTypes?.find(c => c.id === id)?.name || "";
  const getServiceName = (id: string) => services?.find(s => s.id === id)?.name || "";

  const today = new Date().toISOString().split("T")[0];
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];

  const filtered = useMemo(() => {
    if (!customers) return [];

    let result = [...customers];

    if (filterParam === "today") {
      const todayCustomerIds = new Set(visits?.filter(v => v.serviceDate === today).map(v => v.customerId));
      result = result.filter(c => todayCustomerIds.has(c.id));
    } else if (filterParam === "due") {
      const dueCustomerIds = new Set(visits?.filter(v => v.nextReminderDate <= today && !v.reminded).map(v => v.customerId));
      result = result.filter(c => dueCustomerIds.has(c.id));
    } else if (filterParam === "returned") {
      result = result.filter(c => {
        const custVisits = visits?.filter(v => v.customerId === c.id) || [];
        return custVisits.length > 1;
      });
    } else if (filterParam === "lost") {
      result = result.filter(c => {
        const custVisits = visits?.filter(v => v.customerId === c.id) || [];
        if (custVisits.length === 0) return false;
        const lastVisit = custVisits.sort((a, b) => (b.serviceDate > a.serviceDate ? 1 : -1))[0];
        return lastVisit.nextReminderDate < thirtyDaysAgoStr && !lastVisit.reminded;
      });
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q));
    }

    return result.sort((a, b) => a.name.localeCompare(b.name, "ar"));
  }, [customers, visits, search, filterParam, today, thirtyDaysAgoStr]);

  function copyPhone(phone: string) {
    navigator.clipboard.writeText(phone);
    toast({ title: "تم النسخ", description: `تم نسخ الرقم: ${phone}` });
  }

  function openWhatsApp(phone: string, name: string) {
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    const msg = encodeURIComponent(`مرحباً ${name}، نتشرف بخدمتك في محلنا!`);
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank");
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
          <FaUsers className="w-5 h-5" />
          العملاء ({filtered.length})
        </h2>
      </div>

      {filterParam && FILTER_LABELS[filterParam] && (
        <div className="flex items-center gap-2">
          <Badge className="text-sm px-3 py-1.5 gap-2" style={{ background: "#004A99" }} data-testid="badge-filter">
            <FaFilter className="w-3 h-3" />
            {FILTER_LABELS[filterParam]}
          </Badge>
          <Link href="/customers">
            <Button variant="ghost" size="sm" className="h-8 gap-1 text-muted-foreground" data-testid="button-clear-filter">
              <FaTimes className="w-3 h-3" />
              إزالة الفلتر
            </Button>
          </Link>
        </div>
      )}

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث بالاسم أو رقم الجوال..." className="pr-10 h-11" data-testid="input-search-customers" />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}
        </div>
      ) : !filtered.length ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">لا يوجد عملاء</CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(cust => {
            const custCars = allCars?.filter(c => c.customerId === cust.id) || [];
            const custVisits = visits?.filter(v => v.customerId === cust.id) || [];
            const isExpanded = expandedId === cust.id;
            const lastVisit = custVisits.sort((a, b) => (b.serviceDate > a.serviceDate ? 1 : -1))[0];

            return (
              <Card key={cust.id} className="hover:shadow-lg transition-all duration-200 overflow-hidden" data-testid={`customer-card-${cust.id}`}>
                <CardContent className="p-0">
                  <Button
                    variant="ghost"
                    onClick={() => setExpandedId(isExpanded ? null : cust.id)}
                    className="w-full h-auto p-4 rounded-none justify-start"
                    data-testid={`button-expand-${cust.id}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
                          <FaCar className="w-5 h-5 text-white" />
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm">{cust.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                            <FaPhone className="w-2.5 h-2.5" />
                            <span>{cust.phone}</span>
                            <span>|</span>
                            <span>{custCars.length} سيارة</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="text-xs" style={{ background: "#2E86C1" }}>{custVisits.length} زيارة</Badge>
                        {isExpanded ? <FaChevronUp className="w-3 h-3 text-muted-foreground" /> : <FaChevronDown className="w-3 h-3 text-muted-foreground" />}
                      </div>
                    </div>
                  </Button>

                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-3 animate-slideUp border-t">
                      <div className="grid grid-cols-4 gap-2 pt-3">
                        <Button variant="outline" size="sm" onClick={() => copyPhone(cust.phone)} className="h-11 flex flex-col items-center gap-1 text-xs" data-testid={`action-copy-${cust.id}`}>
                          <FaCopy className="w-3.5 h-3.5" style={{ color: "#004A99" }} />
                          نسخ
                        </Button>
                        <Button variant="outline" size="sm" asChild className="h-11 flex flex-col items-center gap-1 text-xs" data-testid={`action-call-${cust.id}`}>
                          <a href={`tel:+${cust.phone}`}>
                            <Phone className="w-3.5 h-3.5" style={{ color: "#2E86C1" }} />
                            اتصال
                          </a>
                        </Button>
                        <Button variant="outline" size="sm" asChild className="h-11 flex flex-col items-center gap-1 text-xs" data-testid={`action-sms-${cust.id}`}>
                          <a href={`sms:+${cust.phone}`}>
                            <FaSms className="w-3.5 h-3.5" style={{ color: "#D35400" }} />
                            رسالة
                          </a>
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => openWhatsApp(cust.phone, cust.name)} className="h-11 flex flex-col items-center gap-1 text-xs" style={{ borderColor: "#25D36640" }} data-testid={`action-whatsapp-${cust.id}`}>
                          <FaWhatsapp className="w-3.5 h-3.5" style={{ color: "#25D366" }} />
                          واتساب
                        </Button>
                      </div>

                      <Link href={`/customers/${cust.id}`}>
                        <Button className="w-full h-11 text-white text-sm font-bold rounded-xl gap-2" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }} data-testid={`button-profile-${cust.id}`}>
                          <FaUser className="w-3.5 h-3.5" />
                          الملف الشخصي للعميل
                        </Button>
                      </Link>

                      {custCars.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-muted-foreground">السيارات:</p>
                          {custCars.map(car => (
                            <div key={car.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50 text-sm">
                              <div className="flex items-center gap-2">
                                <FaCar className="w-3 h-3" style={{ color: "#004A99" }} />
                                <span className="font-medium">{getCarTypeName(car.carTypeId)}</span>
                                <span className="text-xs text-muted-foreground">{car.plateNumber}</span>
                              </div>
                              <span className="text-xs flex items-center gap-1 text-muted-foreground">
                                <FaTachometerAlt className="w-2.5 h-2.5" />
                                {car.currentMileage.toLocaleString()} كم
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {lastVisit && (
                        <div className="text-xs text-muted-foreground">
                          آخر زيارة: {getServiceName(lastVisit.serviceId)} ({lastVisit.serviceDate})
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
