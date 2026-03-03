import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FaCar, FaUsers, FaPhone, FaTachometerAlt } from "react-icons/fa";
import type { Customer, CarType, Visit, Service } from "@shared/schema";

export default function CustomersPage() {
  const { data: customers, isLoading } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });
  const { data: carTypes } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: visits } = useQuery<Visit[]>({ queryKey: ["/api/visits"] });
  const { data: services } = useQuery<Service[]>({ queryKey: ["/api/services"] });

  const getCarTypeName = (id: string) => carTypes?.find(c => c.id === id)?.name || "";
  const getServiceName = (id: string) => services?.find(s => s.id === id)?.name || "";

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn">
      <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
        <FaUsers className="w-5 h-5" />
        العملاء ({customers?.length || 0})
      </h2>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}
        </div>
      ) : !customers?.length ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            لا يوجد عملاء بعد
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {customers.map(cust => {
            const custVisits = visits?.filter(v => v.customerId === cust.id) || [];
            const lastVisit = custVisits.sort((a, b) => (b.serviceDate > a.serviceDate ? 1 : -1))[0];
            return (
              <Card key={cust.id} className="hover:shadow-lg transition-all duration-200" data-testid={`customer-card-${cust.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
                        <FaCar className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{cust.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                          <FaPhone className="w-2.5 h-2.5" />
                          <span>{cust.phone}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          <span>{getCarTypeName(cust.carTypeId)}</span>
                          <span>•</span>
                          <span>{cust.plateNumber}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <FaTachometerAlt className="w-2.5 h-2.5" />
                            {cust.currentMileage.toLocaleString()} كم
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-left">
                      <Badge className="text-xs" style={{ background: "#2E86C1" }}>
                        {custVisits.length} زيارة
                      </Badge>
                      {lastVisit && (
                        <p className="text-xs text-muted-foreground mt-1">
                          آخر: {getServiceName(lastVisit.serviceId)}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
