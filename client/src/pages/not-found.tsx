import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] w-full flex items-center justify-center">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6 text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground/40" />
          <h1 className="text-xl font-bold mb-2">الصفحة غير موجودة</h1>
          <p className="text-sm text-muted-foreground mb-4">الصفحة التي تبحث عنها غير متوفرة</p>
          <Link href="/">
            <Button style={{ backgroundColor: "#004A99" }} className="text-white" data-testid="button-go-home">
              العودة للرئيسية
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
