import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CreatableCombobox } from "@/components/creatable-combobox";
import { FaWrench, FaCar, FaUser, FaTachometerAlt, FaCheckCircle } from "react-icons/fa";
import { useLocation } from "wouter";
import type { Service, ServiceField, CarType, Customer } from "@shared/schema";

export default function AddVisit() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { data: services, isLoading: loadingS } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: allFields } = useQuery<ServiceField[]>({ queryKey: ["/api/service-fields"] });
  const { data: carTypes } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: customers } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });

  const [step, setStep] = useState<"customer" | "service">("customer");
  const [isExisting, setIsExisting] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [carTypeId, setCarTypeId] = useState("");
  const [currentMileage, setCurrentMileage] = useState("");

  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [visitData, setVisitData] = useState<Record<string, any>>({});

  const activeServices = services?.filter(s => s.isActive) || [];
  const selectedService = activeServices.find(s => s.id === selectedServiceId);
  const serviceFields = allFields?.filter(f => f.serviceId === selectedServiceId)?.sort((a, b) => a.sortOrder - b.sortOrder) || [];

  const createCustomerMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/customers", data).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/car-types"] });
    },
  });

  const createVisitMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/visits", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({ title: "تم بنجاح", description: "تم تسجيل الزيارة بنجاح" });
      navigate("/");
    },
    onError: (err: any) => {
      toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" });
    },
  });

  function selectExistingCustomer(id: string) {
    const c = customers?.find(c => c.id === id);
    if (c) {
      setSelectedCustomerId(c.id);
      setName(c.name);
      setPhone(c.phone);
      setPlateNumber(c.plateNumber);
      setCarTypeId(c.carTypeId);
      setCurrentMileage(c.currentMileage.toString());
      setIsExisting(true);
    }
  }

  async function goToService() {
    if (isExisting) {
      setStep("service");
      return;
    }
    if (!name.trim() || !phone.trim() || !plateNumber.trim() || !carTypeId || !currentMileage) return;
    try {
      const result = await createCustomerMutation.mutateAsync({
        name: name.trim(),
        phone: phone.trim(),
        plateNumber: plateNumber.trim(),
        carTypeId,
        currentMileage: parseInt(currentMileage),
      });
      setSelectedCustomerId(result.id);
      setIsExisting(true);
      setStep("service");
    } catch (err: any) {
      toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" });
    }
  }

  async function handleSubmit() {
    if (!selectedCustomerId || !selectedServiceId) return;
    createVisitMutation.mutate({
      customerId: selectedCustomerId,
      serviceId: selectedServiceId,
      visitData,
      currentMileage: parseInt(currentMileage) || 0,
    });
  }

  const carTypeOptions = carTypes?.map(c => ({ value: c.id, label: c.name })) || [];

  if (loadingS) {
    return (
      <div className="p-4 sm:p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn max-w-2xl mx-auto">
      <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
        <FaWrench className="w-5 h-5" />
        تسجيل زيارة جديدة
      </h2>

      <div className="flex items-center gap-4 mb-2">
        <div className={`flex items-center gap-2 text-sm font-bold ${step === "customer" ? "" : "text-muted-foreground"}`} style={step === "customer" ? { color: "#004A99" } : undefined}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs" style={{ background: step === "customer" ? "#004A99" : "#ccc" }}>1</div>
          بيانات العميل
        </div>
        <div className="flex-1 h-0.5 bg-muted" />
        <div className={`flex items-center gap-2 text-sm font-bold ${step === "service" ? "" : "text-muted-foreground"}`} style={step === "service" ? { color: "#004A99" } : undefined}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs" style={{ background: step === "service" ? "#004A99" : "#ccc" }}>2</div>
          تفاصيل الخدمة
        </div>
      </div>

      {step === "customer" && (
        <Card className="animate-slideUp">
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}>
              <FaUser className="w-4 h-4" />
              بيانات العميل
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            {customers && customers.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-bold text-muted-foreground">عميل مسجل مسبقاً؟</Label>
                <Select value={selectedCustomerId} onValueChange={selectExistingCustomer}>
                  <SelectTrigger data-testid="select-existing-customer">
                    <SelectValue placeholder="اختر عميل أو سجل جديد" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name} - {c.plateNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>اسم العميل</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="الاسم الكامل" data-testid="input-customer-name" disabled={isExisting} />
              </div>
              <div className="space-y-2">
                <Label>رقم الجوال</Label>
                <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="05XXXXXXXX" data-testid="input-customer-phone" disabled={isExisting} />
              </div>
              <div className="space-y-2">
                <Label>رقم اللوحة</Label>
                <Input value={plateNumber} onChange={e => setPlateNumber(e.target.value)} placeholder="أ ب ج 1234" data-testid="input-plate-number" disabled={isExisting} />
              </div>
              <div className="space-y-2">
                <Label>نوع السيارة</Label>
                <CreatableCombobox
                  options={carTypeOptions}
                  value={carTypeId}
                  onChange={setCarTypeId}
                  placeholder="اختر نوع السيارة"
                  searchPlaceholder="ابحث عن نوع..."
                  createPrefix="إضافة نوع جديد"
                  data-testid="select-car-type"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label className="flex items-center gap-1">
                  <FaTachometerAlt className="w-3 h-3" style={{ color: "#2E86C1" }} />
                  الممشى الحالي (كم)
                </Label>
                <Input type="number" value={currentMileage} onChange={e => setCurrentMileage(e.target.value)} placeholder="45000" data-testid="input-mileage" />
              </div>
            </div>

            <Button
              onClick={goToService}
              disabled={(!isExisting && (!name.trim() || !phone.trim() || !plateNumber.trim() || !carTypeId || !currentMileage)) || createCustomerMutation.isPending}
              className="w-full h-12 text-white text-base font-bold rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
              style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}
              data-testid="button-next-step"
            >
              التالي - اختيار الخدمة
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "service" && (
        <div className="space-y-4 animate-slideUp">
          <Button variant="ghost" onClick={() => setStep("customer")} className="text-sm" data-testid="button-back">
            رجوع لبيانات العميل
          </Button>

          <div className="p-3 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2 text-sm">
              <FaCar className="w-3.5 h-3.5" style={{ color: "#004A99" }} />
              <span className="font-bold">{name}</span>
              <span className="text-muted-foreground">• {plateNumber}</span>
              <span className="text-muted-foreground">• {currentMileage} كم</span>
            </div>
          </div>

          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}>
                <FaWrench className="w-4 h-4" />
                اختر الخدمة
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                {activeServices.map(svc => (
                  <Button
                    key={svc.id}
                    variant="outline"
                    onClick={() => { setSelectedServiceId(svc.id); setVisitData({}); }}
                    className={`h-auto p-4 rounded-xl border-2 text-center flex flex-col items-center gap-2 ${
                      selectedServiceId === svc.id ? "shadow-md" : "border-transparent bg-muted/50"
                    }`}
                    style={selectedServiceId === svc.id ? { borderColor: "#004A99", background: "#004A9910" } : undefined}
                    data-testid={`button-service-${svc.id}`}
                  >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: selectedServiceId === svc.id ? "linear-gradient(135deg, #004A99, #2E86C1)" : "#e5e7eb" }}>
                      <FaWrench className={`w-4 h-4 ${selectedServiceId === svc.id ? "text-white" : "text-muted-foreground"}`} />
                    </div>
                    <span className="text-xs font-bold">{svc.name}</span>
                  </Button>
                ))}
              </div>

              {selectedService && serviceFields.length > 0 && (
                <div className="space-y-4 p-4 rounded-lg border animate-slideUp" style={{ borderColor: "#2E86C120" }}>
                  <h4 className="text-sm font-bold" style={{ color: "#2E86C1" }}>تفاصيل {selectedService.name}</h4>
                  {serviceFields.map(field => (
                    <div key={field.id} className="space-y-1.5">
                      <Label className="text-sm">
                        {field.label}
                        {field.required && <span style={{ color: "#D35400" }}> *</span>}
                      </Label>
                      {field.fieldType === "text" && (
                        <Input
                          value={visitData[field.label] || ""}
                          onChange={e => setVisitData({ ...visitData, [field.label]: e.target.value })}
                          placeholder={field.label}
                          data-testid={`input-field-${field.id}`}
                        />
                      )}
                      {field.fieldType === "number" && (
                        <Input
                          type="number"
                          value={visitData[field.label] || ""}
                          onChange={e => setVisitData({ ...visitData, [field.label]: e.target.value ? Number(e.target.value) : "" })}
                          placeholder={field.label}
                          data-testid={`input-field-${field.id}`}
                        />
                      )}
                      {field.fieldType === "dropdown" && (
                        <Select value={visitData[field.label] || ""} onValueChange={v => setVisitData({ ...visitData, [field.label]: v })}>
                          <SelectTrigger data-testid={`select-field-${field.id}`}>
                            <SelectValue placeholder={`اختر ${field.label}`} />
                          </SelectTrigger>
                          <SelectContent>
                            {(field.options as string[] || []).map((opt: string) => (
                              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={!selectedServiceId || createVisitMutation.isPending}
                className="w-full h-12 text-white text-base font-bold rounded-xl mt-4 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
                style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }}
                data-testid="button-submit-visit"
              >
                <FaCheckCircle className="w-4 h-4 ml-2" />
                تسجيل الزيارة
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
