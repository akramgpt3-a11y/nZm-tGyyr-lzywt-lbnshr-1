import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Car, Droplets, Bell, AlertTriangle, CheckCircle } from "lucide-react";
import type { Customer, CarType, OilType } from "@shared/schema";

export default function Dashboard() {
  const { data: customers = [], isLoading: loadingCustomers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });
  const { data: carTypes = [] } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: oilTypes = [] } = useQuery<OilType[]>({ queryKey: ["/api/oil-types"] });

  const today = new Date().toISOString().split("T")[0];
  const dueCustomers = customers.filter((c) => c.nextReminderDate <= today && !c.reminded);
  const upcomingCustomers = customers.filter((c) => {
    const reminderDate = new Date(c.nextReminderDate);
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    return reminderDate > new Date(today) && reminderDate <= weekFromNow;
  });

  const stats = [
    { label: "إجمالي العملاء", value: customers.length, icon: Users, color: "#004A99" },
    { label: "أنواع السيارات", value: carTypes.length, icon: Car, color: "#2E86C1" },
    { label: "أنواع الزيوت", value: oilTypes.length, icon: Droplets, color: "#E67E22" },
    { label: "تنبيهات اليوم", value: dueCustomers.length, icon: Bell, color: "#D35400" },
  ];

  const getCarName = (id: string) => carTypes.find((c) => c.id === id)?.name || "-";
  const getOilName = (id: string) => oilTypes.find((o) => o.id === id)?.name || "-";

  if (loadingCustomers) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-md" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-md" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold mb-1" style={{ color: "#004A99" }} data-testid="text-dashboard-title">لوحة التحكم</h2>
        <p className="text-sm text-muted-foreground">نظرة عامة على بيانات المحل</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="relative overflow-visible">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl md:text-3xl font-bold" style={{ color: stat.color }} data-testid={`stat-${stat.label}`}>
                    {stat.value}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-md flex items-center justify-center" style={{ backgroundColor: stat.color + "15" }}>
                  <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {dueCustomers.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5" style={{ color: "#D35400" }} />
              <h3 className="font-bold" style={{ color: "#D35400" }}>عملاء يحتاجون تذكير اليوم</h3>
              <Badge variant="destructive" className="mr-auto">{dueCustomers.length}</Badge>
            </div>
            <div className="space-y-3">
              {dueCustomers.map((customer) => (
                <div key={customer.id} className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-md bg-muted/50" data-testid={`due-customer-${customer.id}`}>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">{customer.phone} - {customer.plateNumber}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">{getCarName(customer.carTypeId)}</Badge>
                    <Badge variant="outline" className="text-xs">{getOilName(customer.oilTypeId)}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {upcomingCustomers.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5" style={{ color: "#E67E22" }} />
              <h3 className="font-bold" style={{ color: "#E67E22" }}>تذكيرات قادمة (7 أيام)</h3>
              <Badge className="mr-auto" style={{ backgroundColor: "#E67E22" }}>{upcomingCustomers.length}</Badge>
            </div>
            <div className="space-y-3">
              {upcomingCustomers.map((customer) => (
                <div key={customer.id} className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-md bg-muted/50" data-testid={`upcoming-customer-${customer.id}`}>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">{customer.nextReminderDate}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">{getCarName(customer.carTypeId)}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5" style={{ color: "#004A99" }} />
            <h3 className="font-bold" style={{ color: "#004A99" }}>آخر العملاء المسجلين</h3>
          </div>
          {customers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-muted-foreground text-sm">لا يوجد عملاء مسجلين بعد</p>
              <p className="text-xs text-muted-foreground/70 mt-1">ابدأ بإضافة عميل جديد من القائمة</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-right py-2 px-2 font-semibold text-muted-foreground text-xs">الاسم</th>
                    <th className="text-right py-2 px-2 font-semibold text-muted-foreground text-xs hidden sm:table-cell">الجوال</th>
                    <th className="text-right py-2 px-2 font-semibold text-muted-foreground text-xs hidden md:table-cell">اللوحة</th>
                    <th className="text-right py-2 px-2 font-semibold text-muted-foreground text-xs">السيارة</th>
                    <th className="text-right py-2 px-2 font-semibold text-muted-foreground text-xs hidden sm:table-cell">التذكير</th>
                    <th className="text-right py-2 px-2 font-semibold text-muted-foreground text-xs">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.slice(0, 10).map((c) => (
                    <tr key={c.id} className="border-b last:border-0" data-testid={`row-customer-${c.id}`}>
                      <td className="py-2 px-2 font-medium">{c.name}</td>
                      <td className="py-2 px-2 hidden sm:table-cell text-muted-foreground">{c.phone}</td>
                      <td className="py-2 px-2 hidden md:table-cell text-muted-foreground">{c.plateNumber}</td>
                      <td className="py-2 px-2">{getCarName(c.carTypeId)}</td>
                      <td className="py-2 px-2 hidden sm:table-cell text-muted-foreground">{c.nextReminderDate}</td>
                      <td className="py-2 px-2">
                        {c.reminded ? (
                          <Badge variant="outline" className="text-xs gap-1">
                            <CheckCircle className="w-3 h-3" style={{ color: "#27ae60" }} />
                            تم
                          </Badge>
                        ) : c.nextReminderDate <= today ? (
                          <Badge variant="destructive" className="text-xs">مستحق</Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs" style={{ color: "#2E86C1" }}>قادم</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
