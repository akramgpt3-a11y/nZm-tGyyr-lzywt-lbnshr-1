import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FaCogs, FaPlus, FaTrash, FaEdit, FaWrench, FaSave, FaTimes, FaListUl, FaCarSide, FaMoneyBillAlt, FaUsersCog, FaTrophy, FaKey } from "react-icons/fa";
import { Trash2, X, Plus, GripVertical } from "lucide-react";
import { useAuth } from "@/lib/auth";
import type { Service, ServiceField, CarType, User } from "@shared/schema";

const ICON_OPTIONS = [
  { value: "oil-can", label: "زيت" },
  { value: "tire", label: "إطار" },
  { value: "cogs", label: "تروس" },
  { value: "filter", label: "فلتر" },
  { value: "wrench", label: "مفتاح" },
  { value: "car", label: "سيارة" },
  { value: "battery", label: "بطارية" },
  { value: "brake", label: "فرامل" },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const { data: services, isLoading: loadingS } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: allFields, isLoading: loadingF } = useQuery<ServiceField[]>({ queryKey: ["/api/service-fields"] });
  const { data: carTypes, isLoading: loadingCT } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });

  const [editingService, setEditingService] = useState<string | null>(null);
  const [newService, setNewService] = useState(false);
  const [serviceName, setServiceName] = useState("");
  const [serviceIcon, setServiceIcon] = useState("wrench");
  const [reminderMonths, setReminderMonths] = useState(3);
  const [reminderKm, setReminderKm] = useState(5000);
  const [priceMode, setPriceMode] = useState<string>("hidden");
  const [priceOptions, setPriceOptions] = useState<string[]>([]);
  const [newPriceOption, setNewPriceOption] = useState("");

  const [newFieldForService, setNewFieldForService] = useState<string | null>(null);
  const [fieldLabel, setFieldLabel] = useState("");
  const [fieldType, setFieldType] = useState("text");
  const [fieldRequired, setFieldRequired] = useState(false);
  const [fieldOptions, setFieldOptions] = useState<string[]>([]);
  const [newOption, setNewOption] = useState("");
  const [fieldValMin, setFieldValMin] = useState("");
  const [fieldValMax, setFieldValMax] = useState("");

  const [newCarType, setNewCarType] = useState("");

  const { data: usersList, isLoading: loadingUsers } = useQuery<User[]>({ queryKey: ["/api/users"] });
  const [showNewUser, setShowNewUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [userUsername, setUserUsername] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");

  const createUserMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "تم", description: "تم إضافة العامل بنجاح" });
      setShowNewUser(false); setUserName(""); setUserUsername(""); setUserPassword("");
    },
    onError: (err: any) => { toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" }); },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/users/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "تم التحديث" });
      setEditingUserId(null); setUserName(""); setShowResetPassword(null); setResetPassword("");
    },
    onError: (err: any) => { toast({ title: "خطأ", description: err.message || "حدث خطأ", variant: "destructive" }); },
  });

  const toggleUserActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => apiRequest("PATCH", `/api/users/${id}`, { isActive }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/users"] }); },
  });

  const createServiceMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/services", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({ title: "تمت الإضافة", description: "تم إنشاء الخدمة بنجاح" });
      resetServiceForm();
    },
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/services/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({ title: "تم التحديث", description: "تم تحديث الخدمة بنجاح" });
      resetServiceForm();
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/services/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service-fields"] });
      toast({ title: "تم الحذف", description: "تم حذف الخدمة وحقولها" });
    },
  });

  const toggleServiceMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => apiRequest("PATCH", `/api/services/${id}`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
    },
  });

  const createFieldMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/service-fields", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-fields"] });
      toast({ title: "تم", description: "تم إضافة الحقل" });
      resetFieldForm();
    },
  });

  const deleteFieldMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/service-fields/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-fields"] });
      toast({ title: "تم الحذف" });
    },
  });

  const createCarTypeMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/car-types", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/car-types"] });
      setNewCarType("");
      toast({ title: "تم", description: "تم إضافة نوع السيارة" });
    },
  });

  const deleteCarTypeMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/car-types/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/car-types"] });
    },
  });

  function resetServiceForm() {
    setNewService(false);
    setEditingService(null);
    setServiceName("");
    setServiceIcon("wrench");
    setReminderMonths(3);
    setReminderKm(5000);
    setPriceMode("hidden");
    setPriceOptions([]);
    setNewPriceOption("");
  }

  function resetFieldForm() {
    setNewFieldForService(null);
    setFieldLabel("");
    setFieldType("text");
    setFieldRequired(false);
    setFieldOptions([]);
    setNewOption("");
    setFieldValMin("");
    setFieldValMax("");
  }

  function startEditService(svc: Service) {
    setEditingService(svc.id);
    setServiceName(svc.name);
    setServiceIcon(svc.icon);
    setReminderMonths(svc.reminderMonths);
    setReminderKm(svc.reminderKm);
    setPriceMode(svc.priceMode || "hidden");
    setPriceOptions((svc.priceOptions as string[]) || []);
    setNewService(false);
  }

  function handleSaveService() {
    const data = { name: serviceName, icon: serviceIcon, reminderMonths, reminderKm, priceMode, priceOptions: priceMode === "options" ? priceOptions : [] };
    if (editingService) {
      updateServiceMutation.mutate({ id: editingService, data });
    } else {
      createServiceMutation.mutate(data);
    }
  }

  function handleSaveField(serviceId: string) {
    const validation: Record<string, number> = {};
    if (fieldType === "number") {
      if (fieldValMin !== "") validation.min = Number(fieldValMin);
      if (fieldValMax !== "") validation.max = Number(fieldValMax);
    }
    createFieldMutation.mutate({
      serviceId,
      label: fieldLabel,
      fieldType,
      required: fieldRequired,
      options: fieldType === "dropdown" ? fieldOptions : [],
      validation,
      sortOrder: (allFields?.filter(f => f.serviceId === serviceId).length || 0),
    });
  }

  function addOption() {
    const v = newOption.trim();
    if (v && !fieldOptions.includes(v)) {
      setFieldOptions([...fieldOptions, v]);
      setNewOption("");
    }
  }

  function addPriceOption() {
    const v = newPriceOption.trim();
    if (v && !priceOptions.includes(v)) {
      setPriceOptions([...priceOptions, v]);
      setNewPriceOption("");
    }
  }

  const isLoading = loadingS || loadingF;

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
          <FaCogs className="w-5 h-5" />
          صانع الخدمات
        </h2>
        {!newService && !editingService && (
          <Button
            onClick={() => { resetServiceForm(); setNewService(true); }}
            className="flex items-center gap-2 text-white"
            style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }}
            data-testid="button-add-service"
          >
            <FaPlus className="w-3 h-3" />
            خدمة جديدة
          </Button>
        )}
      </div>

      {(newService || editingService) && (
        <Card className="animate-slideUp border-2" style={{ borderColor: "#004A99" }}>
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm font-bold" style={{ color: "#004A99" }}>
              {editingService ? "تعديل الخدمة" : "إضافة خدمة جديدة"}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>اسم الخدمة</Label>
                <Input value={serviceName} onChange={e => setServiceName(e.target.value)} placeholder="مثال: تغيير زيت المحرك" data-testid="input-service-name" />
              </div>
              <div className="space-y-2">
                <Label>الأيقونة</Label>
                <Select value={serviceIcon} onValueChange={setServiceIcon}>
                  <SelectTrigger data-testid="select-service-icon"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>تذكير بعد (أشهر)</Label>
                <Input type="number" value={reminderMonths} onChange={e => setReminderMonths(Number(e.target.value))} data-testid="input-reminder-months" />
              </div>
              <div className="space-y-2">
                <Label>تذكير بعد (كم)</Label>
                <Input type="number" value={reminderKm} onChange={e => setReminderKm(Number(e.target.value))} data-testid="input-reminder-km" />
              </div>
            </div>

            <div className="p-3 rounded-lg border space-y-3" style={{ borderColor: "#E67E2240" }}>
              <Label className="text-sm flex items-center gap-1 font-bold" style={{ color: "#D35400" }}>
                <FaMoneyBillAlt className="w-3 h-3" />
                إعدادات السعر / الفاتورة
              </Label>
              <Select value={priceMode} onValueChange={setPriceMode}>
                <SelectTrigger data-testid="select-price-mode"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="hidden">مخفي (بدون حقل سعر)</SelectItem>
                  <SelectItem value="text">حقل نصي حر (إدخال يدوي)</SelectItem>
                  <SelectItem value="options">قائمة أسعار محددة</SelectItem>
                </SelectContent>
              </Select>
              {priceMode === "options" && (
                <div className="space-y-2">
                  <Label className="text-xs">خيارات الأسعار</Label>
                  <div className="flex gap-2">
                    <Input value={newPriceOption} onChange={e => setNewPriceOption(e.target.value)} placeholder="مثال: 150" className="h-9" data-testid="input-price-option"
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addPriceOption())}
                    />
                    <Button type="button" size="sm" onClick={addPriceOption} className="h-9 text-white" style={{ background: "#D35400" }} data-testid="button-add-price-option">
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {priceOptions.map((opt, i) => (
                      <Badge key={i} variant="secondary" className="gap-1 text-xs">
                        {opt}
                        <button onClick={() => setPriceOptions(priceOptions.filter((_, j) => j !== i))} className="hover:text-destructive">
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSaveService} disabled={!serviceName.trim() || createServiceMutation.isPending || updateServiceMutation.isPending} className="text-white" style={{ background: "#004A99" }} data-testid="button-save-service">
                <FaSave className="w-3 h-3 ml-2" />
                حفظ
              </Button>
              <Button variant="outline" onClick={resetServiceForm} data-testid="button-cancel-service">
                <FaTimes className="w-3 h-3 ml-2" />
                إلغاء
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-4">
          {services?.sort((a, b) => a.sortOrder - b.sortOrder).map(svc => {
            const fields = allFields?.filter(f => f.serviceId === svc.id) || [];
            const pmLabel = svc.priceMode === "text" ? "إدخال يدوي" : svc.priceMode === "options" ? "قائمة أسعار" : "مخفي";
            return (
              <Card key={svc.id} className={`animate-slideUp transition-all duration-200 ${!svc.isActive ? "opacity-60" : ""}`} data-testid={`service-card-${svc.id}`}>
                <CardHeader className="py-3 px-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
                        <FaWrench className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-sm font-bold">{svc.name}</CardTitle>
                        <p className="text-xs text-muted-foreground">
                          تذكير: كل {svc.reminderMonths} أشهر أو {svc.reminderKm.toLocaleString()} كم
                          <span className="mx-1">•</span>
                          <span style={{ color: "#D35400" }}>السعر: {pmLabel}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={svc.isActive} onCheckedChange={(checked) => toggleServiceMutation.mutate({ id: svc.id, isActive: checked })} data-testid={`switch-service-${svc.id}`} />
                      <Button variant="ghost" size="icon" onClick={() => startEditService(svc)} data-testid={`button-edit-service-${svc.id}`}>
                        <FaEdit className="w-3.5 h-3.5" style={{ color: "#2E86C1" }} />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteServiceMutation.mutate(svc.id)} data-testid={`button-delete-service-${svc.id}`}>
                        <FaTrash className="w-3.5 h-3.5" style={{ color: "#D35400" }} />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                        <FaListUl className="w-3 h-3" />
                        حقول الخدمة ({fields.length})
                      </span>
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => { resetFieldForm(); setNewFieldForService(svc.id); }} data-testid={`button-add-field-${svc.id}`}>
                        <FaPlus className="w-2.5 h-2.5 ml-1" />
                        حقل جديد
                      </Button>
                    </div>
                    {fields.sort((a, b) => a.sortOrder - b.sortOrder).map(field => {
                      const val = (field.validation as any) || {};
                      return (
                        <div key={field.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50 text-sm" data-testid={`field-row-${field.id}`}>
                          <div className="flex items-center gap-2">
                            <GripVertical className="w-3 h-3 text-muted-foreground" />
                            <span className="font-medium">{field.label}</span>
                            <Badge variant="secondary" className="text-xs">
                              {field.fieldType === "text" ? "نصي" : field.fieldType === "number" ? "رقمي" : "قائمة"}
                            </Badge>
                            {field.required && <Badge variant="outline" className="text-xs" style={{ borderColor: "#D35400", color: "#D35400" }}>مطلوب</Badge>}
                            {field.fieldType === "number" && (val.min !== undefined || val.max !== undefined) && (
                              <Badge variant="outline" className="text-xs" style={{ borderColor: "#2E86C1", color: "#2E86C1" }}>
                                {val.min !== undefined && val.max !== undefined ? `${val.min}-${val.max}` : val.min !== undefined ? `≥${val.min}` : `≤${val.max}`}
                              </Badge>
                            )}
                          </div>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteFieldMutation.mutate(field.id)} data-testid={`button-delete-field-${field.id}`}>
                            <Trash2 className="w-3 h-3" style={{ color: "#D35400" }} />
                          </Button>
                        </div>
                      );
                    })}
                    {newFieldForService === svc.id && (
                      <div className="p-3 rounded-lg border-2 space-y-3 animate-slideUp" style={{ borderColor: "#2E86C1" }}>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">اسم الحقل</Label>
                            <Input value={fieldLabel} onChange={e => setFieldLabel(e.target.value)} placeholder="مثال: نوع الزيت" data-testid="input-field-label" className="h-9" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">نوع الحقل</Label>
                            <Select value={fieldType} onValueChange={v => { setFieldType(v); if (v !== "dropdown") setFieldOptions([]); }}>
                              <SelectTrigger className="h-9" data-testid="select-field-type"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="text">نصي (Text)</SelectItem>
                                <SelectItem value="number">رقمي (Number)</SelectItem>
                                <SelectItem value="dropdown">قائمة منسدلة (Dropdown)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">مطلوب؟</Label>
                            <div className="flex items-center gap-2 h-9">
                              <Switch checked={fieldRequired} onCheckedChange={setFieldRequired} data-testid="switch-field-required" />
                              <span className="text-xs text-muted-foreground">{fieldRequired ? "نعم" : "لا"}</span>
                            </div>
                          </div>
                        </div>
                        {fieldType === "number" && (
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs">الحد الأدنى (min)</Label>
                              <Input type="number" value={fieldValMin} onChange={e => setFieldValMin(e.target.value)} placeholder="مثال: 1" className="h-9" data-testid="input-field-min" />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">الحد الأقصى (max)</Label>
                              <Input type="number" value={fieldValMax} onChange={e => setFieldValMax(e.target.value)} placeholder="مثال: 12" className="h-9" data-testid="input-field-max" />
                            </div>
                          </div>
                        )}
                        {fieldType === "dropdown" && (
                          <div className="space-y-2">
                            <Label className="text-xs">خيارات القائمة</Label>
                            <div className="flex gap-2">
                              <Input value={newOption} onChange={e => setNewOption(e.target.value)} placeholder="أضف خيار..." className="h-9" data-testid="input-field-option"
                                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addOption())}
                              />
                              <Button type="button" size="sm" onClick={addOption} className="h-9 text-white" style={{ background: "#2E86C1" }} data-testid="button-add-option">
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {fieldOptions.map((opt, i) => (
                                <Badge key={i} variant="secondary" className="gap-1 text-xs">
                                  {opt}
                                  <button onClick={() => setFieldOptions(fieldOptions.filter((_, j) => j !== i))} className="hover:text-destructive">
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleSaveField(svc.id)} disabled={!fieldLabel.trim() || createFieldMutation.isPending} className="text-white" style={{ background: "#004A99" }} data-testid="button-save-field">
                            <FaSave className="w-3 h-3 ml-1" />
                            حفظ الحقل
                          </Button>
                          <Button size="sm" variant="outline" onClick={resetFieldForm} data-testid="button-cancel-field">إلغاء</Button>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="animate-slideUp">
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}>
              <FaUsersCog className="w-4 h-4" />
              إدارة المستخدمين
            </CardTitle>
            {!showNewUser && !editingUserId && (
              <Button size="sm" onClick={() => { setShowNewUser(true); setUserName(""); setUserUsername(""); setUserPassword(""); }} className="h-8 text-xs text-white gap-1" style={{ background: "linear-gradient(135deg, #D35400, #E67E22)" }} data-testid="button-add-user">
                <FaPlus className="w-3 h-3" />
                إضافة عامل
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-3">
          {showNewUser && (
            <div className="p-3 rounded-lg border-2 space-y-3 animate-slideUp" style={{ borderColor: "#D35400" }}>
              <p className="text-xs font-bold" style={{ color: "#D35400" }}>إضافة عامل جديد</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">الاسم</Label>
                  <Input value={userName} onChange={e => setUserName(e.target.value)} placeholder="اسم العامل" className="h-9" data-testid="input-user-name" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">اسم المستخدم</Label>
                  <Input value={userUsername} onChange={e => setUserUsername(e.target.value)} placeholder="اسم الدخول" className="h-9" data-testid="input-user-username" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">كلمة المرور</Label>
                  <Input type="password" value={userPassword} onChange={e => setUserPassword(e.target.value)} placeholder="كلمة المرور" className="h-9" data-testid="input-user-password" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => createUserMutation.mutate({ username: userUsername.trim(), password: userPassword, name: userName.trim(), role: "worker" })} disabled={!userName.trim() || !userUsername.trim() || !userPassword || createUserMutation.isPending} className="text-white" style={{ background: "#004A99" }} data-testid="button-save-user">
                  <FaSave className="w-3 h-3 ml-1" />
                  حفظ
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setShowNewUser(false); setUserName(""); setUserUsername(""); setUserPassword(""); }} data-testid="button-cancel-user">إلغاء</Button>
              </div>
            </div>
          )}

          {loadingUsers ? <Skeleton className="h-16 w-full" /> : (
            <div className="space-y-2">
              {usersList?.map(u => (
                <div key={u.id} className={`flex items-center justify-between p-3 rounded-lg border transition-all ${!u.isActive ? "opacity-50 bg-muted/30" : "bg-card"}`} data-testid={`user-row-${u.id}`}>
                  {editingUserId === u.id ? (
                    <div className="flex-1 space-y-2">
                      <div className="flex gap-2 items-end">
                        <div className="space-y-1 flex-1">
                          <Label className="text-xs">الاسم</Label>
                          <Input value={userName} onChange={e => setUserName(e.target.value)} className="h-9" data-testid="input-edit-user-name" />
                        </div>
                        <Button size="sm" onClick={() => updateUserMutation.mutate({ id: u.id, data: { name: userName.trim() } })} disabled={!userName.trim() || updateUserMutation.isPending} className="h-9 text-white" style={{ background: "#004A99" }} data-testid="button-update-user">
                          <FaSave className="w-3 h-3 ml-1" />حفظ
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setEditingUserId(null); setUserName(""); }} className="h-9">إلغاء</Button>
                      </div>
                      {showResetPassword === u.id && (
                        <div className="flex gap-2 items-end animate-slideUp">
                          <div className="space-y-1 flex-1">
                            <Label className="text-xs">كلمة المرور الجديدة</Label>
                            <Input type="password" value={resetPassword} onChange={e => setResetPassword(e.target.value)} placeholder="كلمة المرور الجديدة" className="h-9" data-testid="input-reset-password" />
                          </div>
                          <Button size="sm" onClick={() => updateUserMutation.mutate({ id: u.id, data: { name: userName.trim(), password: resetPassword } })} disabled={!resetPassword || updateUserMutation.isPending} className="h-9 text-white" style={{ background: "#D35400" }} data-testid="button-save-password">
                            <FaKey className="w-3 h-3 ml-1" />تغيير
                          </Button>
                        </div>
                      )}
                      {showResetPassword !== u.id && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" style={{ color: "#D35400" }} onClick={() => { setShowResetPassword(u.id); setResetPassword(""); }} data-testid="button-show-reset-password">
                          <FaKey className="w-3 h-3" />
                          تغيير كلمة المرور
                        </Button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: u.role === "admin" ? "linear-gradient(135deg, #D35400, #E67E22)" : "linear-gradient(135deg, #004A99, #2E86C1)" }}>
                          <FaUsersCog className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold">{u.name}</p>
                            <Badge className="text-xs" style={{ background: u.role === "admin" ? "#D35400" : "#2E86C1" }}>{u.role === "admin" ? "مدير" : "عامل"}</Badge>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>@{u.username}</span>
                            {u.role === "worker" && (
                              <span className="flex items-center gap-1"><FaTrophy className="w-3 h-3" style={{ color: "#E67E22" }} />{u.points} نقطة</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch checked={u.isActive} onCheckedChange={(checked) => toggleUserActiveMutation.mutate({ id: u.id, isActive: checked })} disabled={u.id === currentUser?.id} data-testid={`switch-user-${u.id}`} />
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingUserId(u.id); setUserName(u.name); setShowResetPassword(null); setResetPassword(""); }} data-testid={`button-edit-user-${u.id}`}>
                          <FaEdit className="w-3.5 h-3.5" style={{ color: "#2E86C1" }} />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {(!usersList || usersList.length === 0) && <p className="text-sm text-muted-foreground text-center py-4">لا يوجد مستخدمون</p>}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="animate-slideUp">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#004A99" }}>
            <FaCarSide className="w-4 h-4" />
            أنواع السيارات
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-3">
          <div className="flex gap-2">
            <Input value={newCarType} onChange={e => setNewCarType(e.target.value)} placeholder="أضف نوع سيارة..." className="h-9" data-testid="input-car-type"
              onKeyDown={e => e.key === "Enter" && newCarType.trim() && (e.preventDefault(), createCarTypeMutation.mutate({ name: newCarType.trim() }))}
            />
            <Button size="sm" onClick={() => newCarType.trim() && createCarTypeMutation.mutate({ name: newCarType.trim() })} className="h-9 text-white" style={{ background: "#004A99" }} data-testid="button-add-car-type">
              <FaPlus className="w-3 h-3" />
            </Button>
          </div>
          {loadingCT ? <Skeleton className="h-10 w-full" /> : (
            <div className="flex flex-wrap gap-2">
              {carTypes?.map(ct => (
                <Badge key={ct.id} variant="secondary" className="gap-1.5 py-1 px-2.5 text-xs" data-testid={`car-type-${ct.id}`}>
                  {ct.name}
                  <button onClick={() => deleteCarTypeMutation.mutate(ct.id)} className="hover:text-destructive">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
