import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { UserPlus, Car, Droplets, Gauge, Phone, CreditCard } from "lucide-react";
import type { CarType, OilType, ReminderRule } from "@shared/schema";

const formSchema = z.object({
  name: z.string().min(2, "اسم العميل مطلوب"),
  phone: z.string().min(9, "رقم الجوال مطلوب"),
  plateNumber: z.string().min(1, "رقم اللوحة مطلوب"),
  carTypeId: z.string().min(1, "نوع السيارة مطلوب"),
  oilTypeId: z.string().min(1, "نوع الزيت مطلوب"),
  currentMileage: z.coerce.number().min(0, "الممشى مطلوب"),
});

export default function AddCustomer() {
  const { toast } = useToast();
  const { data: carTypes = [], isLoading: loadingCar } = useQuery<CarType[]>({ queryKey: ["/api/car-types"] });
  const { data: oilTypes = [], isLoading: loadingOil } = useQuery<OilType[]>({ queryKey: ["/api/oil-types"] });
  const { data: rules = [] } = useQuery<ReminderRule[]>({ queryKey: ["/api/reminder-rules"] });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      plateNumber: "",
      carTypeId: "",
      oilTypeId: "",
      currentMileage: 0,
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const serviceDate = new Date().toISOString().split("T")[0];
      const res = await apiRequest("POST", "/api/customers", {
        ...values,
        serviceDate,
        nextReminderDate: serviceDate,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      toast({ title: "تم بنجاح", description: "تم تسجيل العميل وحساب موعد التذكير" });
      form.reset();
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const watchCarType = form.watch("carTypeId");
  const watchOilType = form.watch("oilTypeId");
  const matchingRule = rules.find(
    (r) => r.carTypeId === watchCarType && r.oilTypeId === watchOilType
  );

  if (loadingCar || loadingOil) {
    return (
      <div className="p-4 md:p-6 max-w-lg mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[400px] rounded-md" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold mb-1" style={{ color: "#004A99" }} data-testid="text-add-customer-title">
          إضافة عميل جديد
        </h2>
        <p className="text-sm text-muted-foreground">سجل بيانات العميل لتفعيل التذكير التلقائي</p>
      </div>

      <Card>
        <CardContent className="p-4 md:p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm">
                      <UserPlus className="w-4 h-4" style={{ color: "#004A99" }} />
                      اسم العميل
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="مثال: أحمد محمد" {...field} data-testid="input-customer-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4" style={{ color: "#004A99" }} />
                      رقم الجوال
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="05XXXXXXXX" type="tel" dir="ltr" {...field} data-testid="input-customer-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="plateNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm">
                      <CreditCard className="w-4 h-4" style={{ color: "#004A99" }} />
                      رقم اللوحة
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="مثال: أ ب ج 1234" {...field} data-testid="input-plate-number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="carTypeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-sm">
                        <Car className="w-4 h-4" style={{ color: "#2E86C1" }} />
                        نوع السيارة
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-car-type">
                            <SelectValue placeholder="اختر نوع السيارة" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {carTypes.map((t) => (
                            <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="oilTypeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-sm">
                        <Droplets className="w-4 h-4" style={{ color: "#E67E22" }} />
                        نوع الزيت
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-oil-type">
                            <SelectValue placeholder="اختر نوع الزيت" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {oilTypes.map((t) => (
                            <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="currentMileage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm">
                      <Gauge className="w-4 h-4" style={{ color: "#2E86C1" }} />
                      ممشى السيارة (كم)
                    </FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="مثال: 50000" dir="ltr" {...field} data-testid="input-mileage" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {matchingRule && (
                <div className="p-3 rounded-md text-sm" style={{ backgroundColor: "#2E86C115", borderRight: "3px solid #2E86C1" }}>
                  <p className="font-semibold mb-1" style={{ color: "#2E86C1" }}>قاعدة التذكير المطابقة:</p>
                  <p className="text-muted-foreground">
                    سيتم التذكير بعد <strong>{matchingRule.monthsInterval} أشهر</strong> أو <strong>{matchingRule.kmInterval.toLocaleString()} كم</strong>
                  </p>
                </div>
              )}

              {!matchingRule && watchCarType && watchOilType && (
                <div className="p-3 rounded-md text-sm" style={{ backgroundColor: "#E67E2215", borderRight: "3px solid #E67E22" }}>
                  <p className="text-muted-foreground">
                    لا توجد قاعدة مخصصة. سيتم استخدام الإعداد الافتراضي (3 أشهر / 5000 كم)
                  </p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full text-white"
                style={{ backgroundColor: "#004A99" }}
                disabled={mutation.isPending}
                data-testid="button-submit-customer"
              >
                {mutation.isPending ? "جاري التسجيل..." : "تسجيل العميل"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
