import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { CreatableCombobox } from "@/components/creatable-combobox";
import { NumpadInput } from "@/components/numpad-input";
import { normalizeArabicNumbers } from "@/lib/numpad-utils";
import { FaWrench, FaCar, FaUser, FaTachometerAlt, FaCheckCircle, FaOilCan, FaPlus, FaTimes, FaMoneyBillAlt, FaTrophy, FaCog } from "react-icons/fa";
import { X, Search } from "lucide-react";
import { useLocation } from "wouter";
import type { Service, ServiceField, CarType, Customer, CustomerCar } from "@shared/schema";

export default function AddVisit() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: services, isLoading: loadingS } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: allFields } = useQuery<ServiceField[]>({ queryKey: ["/api/service-fields"] });
  const { data: carTypes } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: customers } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });
  const { data: allCars } = useQuery<CustomerCar[]>({ queryKey: ["/api/customer-cars"] });

  const [step, setStep] = useState<"customer" | "service">("customer");
  const [mode, setMode] = useState<"select" | "new">("select");
  const [customerSearch, setCustomerSearch] = useState("");

  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedCarId, setSelectedCarId] = useState("");
  const [addingNewCar, setAddingNewCar] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [carTypeId, setCarTypeId] = useState("");
  const [currentMileage, setCurrentMileage] = useState("");

  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [visitData, setVisitData] = useState<Record<string, any>>({});
  const [price, setPrice] = useState("");
  const [showReminderOverride, setShowReminderOverride] = useState(false);
  const [customReminderDate, setCustomReminderDate] = useState("");

  const activeServices = services?.filter(s => s.isActive) || [];
  const selectedService = activeServices.find(s => s.id === selectedServiceId);
  const serviceFields = allFields?.filter(f => f.serviceId === selectedServiceId)?.sort((a, b) => a.sortOrder - b.sortOrder) || [];

  const selectedCustomer = customers?.find(c => c.id === selectedCustomerId);
  const customerCars = allCars?.filter(c => c.customerId === selectedCustomerId) || [];

  const sortedCustomers = useMemo(() => {
    if (!customers) return [];
    let list = [...customers].sort((a, b) => a.name.localeCompare(b.name, "ar"));
    if (customerSearch.trim()) {
      const q = customerSearch.trim().toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q));
    }
    return list;
  }, [customers, customerSearch]);

  const createCustomerMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/customers", data).then(r => r.json()),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/customers"] }); },
  });

  const createCarMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/customer-cars", data).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customer-cars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/car-types"] });
    },
  });

  const createVisitMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/visits", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/customer-cars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({ title: "تم بنجاح", description: "تم تسجيل الزيارة بنجاح" });
      navigate("/");
    },
    onError: (err: any) => {
      toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" });
    },
  });

  function selectCustomer(id: string) {
    const c = customers?.find(c => c.id === id);
    if (!c) return;
    setSelectedCustomerId(c.id);
    setName(c.name);
    setPhone(c.phone);
    const cars = allCars?.filter(cr => cr.customerId === c.id) || [];
    if (cars.length === 1) selectCar(cars[0]);
    else { setSelectedCarId(""); setPlateNumber(""); setCarTypeId(""); setCurrentMileage(""); }
  }

  function selectCar(car: CustomerCar) {
    setSelectedCarId(car.id);
    setPlateNumber(car.plateNumber);
    setCarTypeId(car.carTypeId);
    setCurrentMileage(car.currentMileage.toString());
    setAddingNewCar(false);
  }

  function clearCustomer() {
    setSelectedCustomerId(""); setSelectedCarId(""); setName(""); setPhone("");
    setPlateNumber(""); setCarTypeId(""); setCurrentMileage(""); setAddingNewCar(false);
  }

  function setReminderShortcut(days: number) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setCustomReminderDate(d.toISOString().split("T")[0]);
    setShowReminderOverride(false);
  }

  async function goToService() {
    if (mode === "new") {
      if (!name.trim() || !phone.trim() || !plateNumber.trim() || !carTypeId || !currentMileage) return;
      try {
        const cust = await createCustomerMutation.mutateAsync({ name: name.trim(), phone: phone.trim() });
        setSelectedCustomerId(cust.id);
        const car = await createCarMutation.mutateAsync({
          customerId: cust.id, carTypeId, plateNumber: plateNumber.trim(), currentMileage: parseInt(currentMileage),
        });
        setSelectedCarId(car.id);
        setStep("service");
      } catch (err: any) {
        toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" });
      }
    } else if (addingNewCar && selectedCustomerId) {
      if (!plateNumber.trim() || !carTypeId) return;
      try {
        const car = await createCarMutation.mutateAsync({
          customerId: selectedCustomerId, carTypeId, plateNumber: plateNumber.trim(), currentMileage: parseInt(currentMileage) || 0,
        });
        setSelectedCarId(car.id);
        setAddingNewCar(false);
        setStep("service");
      } catch (err: any) {
        toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" });
      }
    } else {
      if (!selectedCustomerId || !selectedCarId) return;
      setStep("service");
    }
  }

  async function handleSubmit() {
    if (!selectedCustomerId || !selectedCarId || !selectedServiceId) return;
    const data: any = {
      customerId: selectedCustomerId,
      carId: selectedCarId,
      serviceId: selectedServiceId,
      visitData,
      price: price || undefined,
      mileageAtVisit: parseInt(currentMileage) || 0,
    };
    if (customReminderDate) data.nextReminderDate = customReminderDate;
    createVisitMutation.mutate(data);
  }

  const carTypeOptions = carTypes?.map(c => ({ value: c.id, label: c.name })) || [];
  const canProceed = mode === "new"
    ? !!(name.trim() && phone.trim() && plateNumber.trim() && carTypeId && currentMileage)
    : addingNewCar ? !!(plateNumber.trim() && carTypeId) : !!(selectedCustomerId && selectedCarId);

  if (loadingS) {
    return <div className="p-4 sm:p-6 space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full rounded-xl" /></div>;
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn max-w-2xl mx-auto">
      {user?.role === "worker" && (
        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "linear-gradient(135deg, #004A9910, #2E86C110)" }}>
          <FaTrophy className="w-6 h-6" style={{ color: "#E67E22" }} />
          <div>
            <p className="text-lg font-bold" style={{ color: "#004A99" }}>{user.points}</p>
            <p className="text-xs text-muted-foreground">سيارات أنجزتها</p>
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
        <FaOilCan className="w-5 h-5 animate-oil-drop" />
        تسجيل زيارة جديدة
      </h2>

      <div className="flex items-center gap-4 mb-2">
        <StepIndicator num={1} label="بيانات العميل" active={step === "customer"} />
        <div className="flex-1 h-0.5 bg-muted" />
        <StepIndicator num={2} label="تفاصيل الخدمة" active={step === "service"} />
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
            {mode === "select" && !selectedCustomerId && (
              <>
                <Button onClick={() => { setMode("new"); clearCustomer(); }} className="w-full h-12 rounded-xl text-white font-bold mb-2" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-new-customer">
                  <FaPlus className="w-4 h-4 ml-2" />+ إضافة عميل جديد
                </Button>
                {customers && customers.length > 0 && (
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input value={customerSearch} onChange={e => setCustomerSearch(normalizeArabicNumbers(e.target.value))} placeholder="ابحث بالاسم أو رقم الجوال..." className="pr-10 h-11" data-testid="input-customer-search" />
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-1.5 border rounded-lg p-2">
                      {sortedCustomers.map(c => {
                        const cars = allCars?.filter(cr => cr.customerId === c.id) || [];
                        return (
                          <Button key={c.id} variant="ghost" onClick={() => selectCustomer(c.id)} className="w-full justify-start h-auto py-2 px-3 text-right" data-testid={`customer-option-${c.id}`}>
                            <div className="flex items-center gap-3 w-full">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, #004A9920, #2E86C120)" }}>
                                <FaCar className="w-3.5 h-3.5" style={{ color: "#004A99" }} />
                              </div>
                              <div className="flex-1 min-w-0 text-right">
                                <p className="text-sm font-bold truncate">{c.name}</p>
                                <p className="text-xs text-muted-foreground">{c.phone} • {cars.length} سيارة</p>
                              </div>
                            </div>
                          </Button>
                        );
                      })}
                      {sortedCustomers.length === 0 && <p className="text-center py-4 text-sm text-muted-foreground">لا توجد نتائج</p>}
                    </div>
                  </div>
                )}
              </>
            )}

            {mode === "select" && selectedCustomerId && selectedCustomer && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl border-2" style={{ borderColor: "#004A99", background: "#004A9908" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
                      <FaUser className="w-4 h-4 text-white" />
                    </div>
                    <div><p className="font-bold text-sm">{selectedCustomer.name}</p><p className="text-xs text-muted-foreground">{selectedCustomer.phone}</p></div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={clearCustomer} className="text-red-500 hover:text-red-700 hover:bg-red-50" data-testid="button-clear-customer"><X className="w-5 h-5" /></Button>
                </div>

                {!addingNewCar && (
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-muted-foreground">اختر السيارة</Label>
                    {customerCars.map(car => {
                      const ct = carTypes?.find(c => c.id === car.carTypeId);
                      return (
                        <Button key={car.id} variant={selectedCarId === car.id ? "default" : "outline"} onClick={() => selectCar(car)} className={`w-full justify-start h-auto py-3 px-4 ${selectedCarId === car.id ? "text-white" : ""}`} style={selectedCarId === car.id ? { background: "linear-gradient(135deg, #004A99, #2E86C1)" } : undefined} data-testid={`car-option-${car.id}`}>
                          <FaCar className="w-4 h-4 ml-3" />
                          <div className="text-right"><p className="text-sm font-bold">{ct?.name || ""} - {car.plateNumber}</p><p className="text-xs opacity-80">{car.currentMileage.toLocaleString()} كم</p></div>
                        </Button>
                      );
                    })}
                    <Button variant="outline" onClick={() => { setAddingNewCar(true); setSelectedCarId(""); setPlateNumber(""); setCarTypeId(""); setCurrentMileage(""); }} className="w-full h-10 border-dashed" data-testid="button-add-new-car">
                      <FaPlus className="w-3 h-3 ml-2" style={{ color: "#D35400" }} /><span style={{ color: "#D35400" }}>إضافة سيارة جديدة</span>
                    </Button>
                  </div>
                )}

                {addingNewCar && (
                  <div className="space-y-3 p-3 rounded-lg border-2 animate-slideUp" style={{ borderColor: "#2E86C1" }}>
                    <div className="flex items-center justify-between"><Label className="text-xs font-bold" style={{ color: "#2E86C1" }}>سيارة جديدة</Label><Button variant="ghost" size="sm" onClick={() => setAddingNewCar(false)} className="h-7 text-xs">إلغاء</Button></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1"><Label className="text-xs">نوع السيارة</Label><CreatableCombobox options={carTypeOptions} value={carTypeId} onChange={setCarTypeId} placeholder="اختر نوع السيارة" searchPlaceholder="ابحث..." createPrefix="إضافة نوع جديد" /></div>
                      <div className="space-y-1"><Label className="text-xs">رقم اللوحة</Label><Input value={plateNumber} onChange={e => setPlateNumber(e.target.value)} placeholder="أ ب ج 1234" data-testid="input-plate-number" /></div>
                    </div>
                  </div>
                )}

                {selectedCarId && (
                  <div className="space-y-2">
                    <Label className="flex items-center gap-1"><FaTachometerAlt className="w-3 h-3" style={{ color: "#2E86C1" }} />الممشى الحالي (كم)</Label>
                    <NumpadInput value={currentMileage} onChange={setCurrentMileage} placeholder="45000" quickButtons={[1000, 3000, 5000]} data-testid="input-mileage" />
                  </div>
                )}
              </div>
            )}

            {mode === "new" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between"><Label className="text-xs font-bold" style={{ color: "#D35400" }}>عميل جديد</Label><Button variant="ghost" size="sm" onClick={() => { setMode("select"); clearCustomer(); }} className="h-7 text-xs" data-testid="button-cancel-new"><FaTimes className="w-3 h-3 ml-1" />إلغاء</Button></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>اسم العميل</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="الاسم الكامل" data-testid="input-customer-name" /></div>
                  <div className="space-y-2"><Label>رقم الجوال</Label>
                    <div className="flex gap-1.5 items-center"><span className="text-xs font-bold px-2 py-1.5 bg-muted rounded-md flex-shrink-0 select-none" style={{ color: "#004A99" }}>967+</span><Input value={phone} onChange={e => setPhone(normalizeArabicNumbers(e.target.value))} placeholder="7XXXXXXXX" data-testid="input-customer-phone" className="flex-1" /></div>
                  </div>
                  <div className="space-y-2"><Label>رقم اللوحة</Label><Input value={plateNumber} onChange={e => setPlateNumber(e.target.value)} placeholder="أ ب ج 1234" data-testid="input-plate-number" /></div>
                  <div className="space-y-2"><Label>نوع السيارة</Label><CreatableCombobox options={carTypeOptions} value={carTypeId} onChange={setCarTypeId} placeholder="اختر نوع السيارة" searchPlaceholder="ابحث عن نوع..." createPrefix="إضافة نوع جديد" /></div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label className="flex items-center gap-1"><FaTachometerAlt className="w-3 h-3" style={{ color: "#2E86C1" }} />الممشى الحالي (كم)</Label>
                    <NumpadInput value={currentMileage} onChange={setCurrentMileage} placeholder="45000" quickButtons={[1000, 3000, 5000]} data-testid="input-mileage" />
                  </div>
                </div>
              </div>
            )}

            <Button onClick={goToService} disabled={!canProceed || createCustomerMutation.isPending || createCarMutation.isPending} className="w-full h-12 text-white text-base font-bold rounded-xl" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }} data-testid="button-next-step">
              التالي - اختيار الخدمة
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "service" && (
        <div className="space-y-4 animate-slideUp">
          <Button variant="ghost" onClick={() => setStep("customer")} className="text-sm" data-testid="button-back">رجوع لبيانات العميل</Button>
          <div className="p-3 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2 text-sm"><FaCar className="w-3.5 h-3.5" style={{ color: "#004A99" }} /><span className="font-bold">{name}</span><span className="text-muted-foreground">• {plateNumber}</span><span className="text-muted-foreground">• {currentMileage} كم</span></div>
          </div>

          <Card>
            <CardHeader className="py-3 px-4"><CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}><FaWrench className="w-4 h-4" />اختر الخدمة</CardTitle></CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                {activeServices.map(svc => (
                  <Button key={svc.id} variant="outline" onClick={() => { setSelectedServiceId(svc.id); setVisitData({}); setPrice(""); }} className={`h-auto p-4 rounded-xl border-2 text-center flex flex-col items-center gap-2 ${selectedServiceId === svc.id ? "shadow-md" : "border-transparent bg-muted/50"}`} style={selectedServiceId === svc.id ? { borderColor: "#004A99", background: "#004A9910" } : undefined} data-testid={`button-service-${svc.id}`}>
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
                  {serviceFields.map(field => {
                    const validation = (field.validation as any) || {};
                    return (
                      <div key={field.id} className="space-y-1.5">
                        <Label className="text-sm">{field.label}{field.required && <span style={{ color: "#D35400" }}> *</span>}
                          {field.fieldType === "number" && validation.min !== undefined && validation.max !== undefined && <span className="text-xs text-muted-foreground mr-1">({validation.min}-{validation.max})</span>}
                        </Label>
                        {field.fieldType === "text" && <Input value={visitData[field.label] || ""} onChange={e => setVisitData({ ...visitData, [field.label]: e.target.value })} placeholder={field.label} data-testid={`input-field-${field.id}`} />}
                        {field.fieldType === "number" && <NumpadInput value={String(visitData[field.label] || "")} onChange={v => setVisitData({ ...visitData, [field.label]: v ? Number(v) : "" })} placeholder={field.label} data-testid={`input-field-${field.id}`} />}
                        {field.fieldType === "dropdown" && (
                          <Select value={visitData[field.label] || ""} onValueChange={v => setVisitData({ ...visitData, [field.label]: v })}>
                            <SelectTrigger data-testid={`select-field-${field.id}`}><SelectValue placeholder={`اختر ${field.label}`} /></SelectTrigger>
                            <SelectContent>{(field.options as string[] || []).map((opt: string) => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                          </Select>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedService && selectedService.priceMode !== "hidden" && (
                <div className="space-y-2 mt-4 p-3 rounded-lg border animate-slideUp" style={{ borderColor: "#E67E2230" }}>
                  <Label className="text-sm flex items-center gap-1"><FaMoneyBillAlt className="w-3 h-3" style={{ color: "#D35400" }} />السعر / الفاتورة</Label>
                  {selectedService.priceMode === "text" && <Input type="text" value={price} onChange={e => setPrice(normalizeArabicNumbers(e.target.value))} placeholder="أدخل المبلغ" data-testid="input-price" />}
                  {selectedService.priceMode === "options" && (
                    <Select value={price} onValueChange={setPrice}><SelectTrigger data-testid="select-price"><SelectValue placeholder="اختر المبلغ" /></SelectTrigger>
                      <SelectContent>{(selectedService.priceOptions as string[] || []).map((opt: string) => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                    </Select>
                  )}
                </div>
              )}

              {selectedService && (
                <div className="mt-3 relative">
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => setShowReminderOverride(!showReminderOverride)} data-testid="button-override-reminder">
                      <FaCog className="w-3 h-3" style={{ color: "#2E86C1" }} />
                      تعديل التذكير يدوياً
                    </Button>
                    {customReminderDate && <Badge variant="outline" className="text-xs" style={{ borderColor: "#2E86C1", color: "#2E86C1" }}>تذكير: {customReminderDate}</Badge>}
                  </div>
                  {showReminderOverride && (
                    <div className="mt-2 p-3 rounded-lg border animate-slideUp space-y-2" style={{ borderColor: "#2E86C140" }}>
                      <p className="text-xs text-muted-foreground">اختر موعد التذكير:</p>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: "أسبوع", days: 7 },
                          { label: "نصف شهر", days: 15 },
                          { label: "شهر", days: 30 },
                          { label: "شهر ونصف", days: 45 },
                          { label: "شهرين", days: 60 },
                        ].map(opt => (
                          <Button key={opt.days} variant="outline" size="sm" className="h-8 text-xs" onClick={() => setReminderShortcut(opt.days)} data-testid={`reminder-${opt.days}`}>{opt.label}</Button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <Input type="date" value={customReminderDate} onChange={e => setCustomReminderDate(e.target.value)} className="h-8 text-xs" data-testid="input-custom-reminder" />
                        {customReminderDate && <Button variant="ghost" size="sm" className="h-7 text-xs text-red-500" onClick={() => { setCustomReminderDate(""); setShowReminderOverride(false); }}>مسح</Button>}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <Button onClick={handleSubmit} disabled={!selectedServiceId || createVisitMutation.isPending} className="w-full h-12 text-white text-base font-bold rounded-xl mt-4 animate-pulse-glow" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-submit-visit">
                <FaCheckCircle className="w-4 h-4 ml-2" />تسجيل الزيارة
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function StepIndicator({ num, label, active }: { num: number; label: string; active: boolean }) {
  return (
    <div className={`flex items-center gap-2 text-sm font-bold ${active ? "" : "text-muted-foreground"}`} style={active ? { color: "#004A99" } : undefined}>
      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs transition-all duration-300" style={{ background: active ? "#004A99" : "#ccc" }}>{num}</div>
      {label}
    </div>
  );
}
