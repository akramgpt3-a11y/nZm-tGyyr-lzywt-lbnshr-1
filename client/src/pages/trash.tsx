import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FaTrash, FaUndo, FaUser, FaWrench, FaArrowRight } from "react-icons/fa";
import { Link } from "wouter";

export default function TrashPage() {
  const { toast } = useToast();
  const { data, isLoading } = useQuery<{ customers: any[]; visits: any[] }>({ queryKey: ["/api/trash"] });

  const restoreMutation = useMutation({
    mutationFn: ({ type, id }: { type: string; id: string }) => apiRequest("POST", `/api/trash/restore/${type}/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trash"] });
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({ title: "تم الاستعادة بنجاح" });
    },
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3">
        <Link href="/settings">
          <Button variant="ghost" size="icon" className="h-10 w-10" data-testid="button-back">
            <FaArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: "#004A99" }} data-testid="text-page-title">
          <FaTrash className="w-5 h-5" />
          سلة المحذوفات
        </h2>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
      ) : (
        <>
          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#D35400" }}>
                <FaUser className="w-4 h-4" />
                عملاء محذوفون ({data?.customers?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {!data?.customers?.length ? (
                <p className="text-sm text-muted-foreground text-center py-4">لا يوجد عملاء محذوفون</p>
              ) : data.customers.map(c => (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-lg border" data-testid={`trash-customer-${c.id}`}>
                  <div>
                    <p className="text-sm font-bold">{c.name}</p>
                    <p className="text-xs text-muted-foreground">حذف بواسطة: {c.deletedByName} • {new Date(c.deletedAt).toLocaleDateString("ar")}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => restoreMutation.mutate({ type: "customer", id: c.id })} className="gap-1" data-testid={`restore-customer-${c.id}`}>
                    <FaUndo className="w-3 h-3" style={{ color: "#004A99" }} />
                    استعادة
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: "#D35400" }}>
                <FaWrench className="w-4 h-4" />
                زيارات محذوفة ({data?.visits?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {!data?.visits?.length ? (
                <p className="text-sm text-muted-foreground text-center py-4">لا يوجد زيارات محذوفة</p>
              ) : data.visits.map(v => (
                <div key={v.id} className="flex items-center justify-between p-3 rounded-lg border" data-testid={`trash-visit-${v.id}`}>
                  <div>
                    <p className="text-sm font-bold">زيارة #{v.id.slice(0, 8)}</p>
                    <p className="text-xs text-muted-foreground">التاريخ: {v.serviceDate} • حذف بواسطة: {v.deletedByName}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => restoreMutation.mutate({ type: "visit", id: v.id })} className="gap-1" data-testid={`restore-visit-${v.id}`}>
                    <FaUndo className="w-3 h-3" style={{ color: "#004A99" }} />
                    استعادة
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
