import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Car, Droplets, Clock, Settings } from "lucide-react";
import type { CarType, OilType, ReminderRule } from "@shared/schema";

export default function SettingsPage() {
  const { toast } = useToast();
  const [newCarType, setNewCarType] = useState("");
  const [newOilType, setNewOilType] = useState("");
  const [ruleCarType, setRuleCarType] = useState("");
  const [ruleOilType, setRuleOilType] = useState("");
  const [ruleMonths, setRuleMonths] = useState("");
  const [ruleKm, setRuleKm] = useState("");

  const { data: carTypes = [], isLoading: loadingCar } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: oilTypes = [], isLoading: loadingOil } = useQuery<OilType[]>({ queryKey: ["/api/oil-types"] });
  const { data: rules = [], isLoading: loadingRules } = useQuery<ReminderRule[]>({ queryKey: ["/api/reminder-rules"] });

  const addCarType = useMutation({
    mutationFn: async () => {
      if (!newCarType.trim()) return;
      await apiRequest("POST", "/api/car-types", { name: newCarType.trim() });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/car-types"] });
      setNewCarType("");
      toast({ title: "تمت الإضافة", description: "تم إضافة نوع السيارة" });
    },
  });

  const deleteCarType = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/car-types/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/car-types"] }); },
  });

  const addOilType = useMutation({
    mutationFn: async () => {
      if (!newOilType.trim()) return;
      await apiRequest("POST", "/api/oil-types", { name: newOilType.trim() });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/oil-types"] });
      setNewOilType("");
      toast({ title: "تمت الإضافة", description: "تم إضافة نوع الزيت" });
    },
  });

  const deleteOilType = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/oil-types/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/oil-types"] }); },
  });

  const addRule = useMutation({
    mutationFn: async () => {
      if (!ruleCarType || !ruleOilType || !ruleMonths || !ruleKm) return;
      await apiRequest("POST", "/api/reminder-rules", {
        carTypeId: ruleCarType,
        oilTypeId: ruleOilType,
        monthsInterval: parseInt(ruleMonths),
        kmInterval: parseInt(ruleKm),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminder-rules"] });
      setRuleCarType("");
      setRuleOilType("");
      setRuleMonths("");
      setRuleKm("");
      toast({ title: "تمت الإضافة", description: "تم إضافة قاعدة التذكير" });
    },
  });

  const deleteRule = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/reminder-rules/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/reminder-rules"] }); },
  });

  const isLoading = loadingCar || loadingOil || loadingRules;

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48 rounded-md" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-xl md:text-2xl font-bold mb-1" style={{ color: "#004A99" }} data-testid="text-settings-title">
          <Settings className="w-6 h-6 inline-block ml-2" />
          الإعدادات
        </h2>
        <p className="text-sm text-muted-foreground">إدارة أنواع السيارات والزيوت وقواعد التذكير</p>
      </div>

      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Car className="w-5 h-5" style={{ color: "#2E86C1" }} />
            <h3 className="font-bold" style={{ color: "#004A99" }}>أنواع السيارات</h3>
          </div>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="اسم نوع السيارة"
              value={newCarType}
              onChange={(e) => setNewCarType(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCarType.mutate()}
              data-testid="input-new-car-type"
            />
            <Button
              onClick={() => addCarType.mutate()}
              disabled={addCarType.isPending || !newCarType.trim()}
              size="icon"
              style={{ backgroundColor: "#004A99" }}
              data-testid="button-add-car-type"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {carTypes.map((t) => (
              <Badge key={t.id} variant="outline" className="gap-1 py-1.5 px-3" data-testid={`badge-car-type-${t.id}`}>
                {t.name}
                <button onClick={() => deleteCarType.mutate(t.id)} className="mr-1 opacity-60 hover:opacity-100" data-testid={`button-delete-car-type-${t.id}`}>
                  <Trash2 className="w-3 h-3" />
                </button>
              </Badge>
            ))}
            {carTypes.length === 0 && <p className="text-sm text-muted-foreground">لم تتم إضافة أي نوع بعد</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Droplets className="w-5 h-5" style={{ color: "#E67E22" }} />
            <h3 className="font-bold" style={{ color: "#004A99" }}>أنواع الزيوت</h3>
          </div>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="اسم نوع الزيت"
              value={newOilType}
              onChange={(e) => setNewOilType(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addOilType.mutate()}
              data-testid="input-new-oil-type"
            />
            <Button
              onClick={() => addOilType.mutate()}
              disabled={addOilType.isPending || !newOilType.trim()}
              size="icon"
              style={{ backgroundColor: "#004A99" }}
              data-testid="button-add-oil-type"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {oilTypes.map((t) => (
              <Badge key={t.id} variant="outline" className="gap-1 py-1.5 px-3" data-testid={`badge-oil-type-${t.id}`}>
                {t.name}
                <button onClick={() => deleteOilType.mutate(t.id)} className="mr-1 opacity-60 hover:opacity-100" data-testid={`button-delete-oil-type-${t.id}`}>
                  <Trash2 className="w-3 h-3" />
                </button>
              </Badge>
            ))}
            {oilTypes.length === 0 && <p className="text-sm text-muted-foreground">لم تتم إضافة أي نوع بعد</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5" style={{ color: "#D35400" }} />
            <h3 className="font-bold" style={{ color: "#004A99" }}>قواعد التذكير</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-4">حدد موعد التذكير لكل نوع سيارة وزيت</p>

          <div className="space-y-3 mb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select value={ruleCarType} onValueChange={setRuleCarType}>
                <SelectTrigger data-testid="select-rule-car-type">
                  <SelectValue placeholder="نوع السيارة" />
                </SelectTrigger>
                <SelectContent>
                  {carTypes.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={ruleOilType} onValueChange={setRuleOilType}>
                <SelectTrigger data-testid="select-rule-oil-type">
                  <SelectValue placeholder="نوع الزيت" />
                </SelectTrigger>
                <SelectContent>
                  {oilTypes.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">المدة (أشهر)</label>
                <Input
                  type="number"
                  placeholder="مثال: 3"
                  value={ruleMonths}
                  onChange={(e) => setRuleMonths(e.target.value)}
                  dir="ltr"
                  data-testid="input-rule-months"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">المسافة (كم)</label>
                <Input
                  type="number"
                  placeholder="مثال: 5000"
                  value={ruleKm}
                  onChange={(e) => setRuleKm(e.target.value)}
                  dir="ltr"
                  data-testid="input-rule-km"
                />
              </div>
            </div>

            <Button
              onClick={() => addRule.mutate()}
              disabled={addRule.isPending || !ruleCarType || !ruleOilType || !ruleMonths || !ruleKm}
              className="w-full text-white"
              style={{ backgroundColor: "#D35400" }}
              data-testid="button-add-rule"
            >
              <Plus className="w-4 h-4 ml-2" />
              إضافة قاعدة تذكير
            </Button>
          </div>

          {rules.length > 0 ? (
            <div className="space-y-2">
              {rules.map((rule) => {
                const car = carTypes.find((c) => c.id === rule.carTypeId);
                const oil = oilTypes.find((o) => o.id === rule.oilTypeId);
                return (
                  <div key={rule.id} className="flex items-center gap-2 p-3 rounded-md bg-muted/50" data-testid={`rule-${rule.id}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">{car?.name || "محذوف"}</Badge>
                        <span className="text-xs text-muted-foreground">+</span>
                        <Badge variant="outline" className="text-xs">{oil?.name || "محذوف"}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        كل {rule.monthsInterval} أشهر أو {rule.kmInterval.toLocaleString()} كم
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteRule.mutate(rule.id)}
                      data-testid={`button-delete-rule-${rule.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">لم تتم إضافة أي قواعد بعد</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
