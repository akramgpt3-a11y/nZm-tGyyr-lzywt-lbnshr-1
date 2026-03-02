import { useLocation, Link } from "wouter";
import { Users, Settings, MessageSquare, Smartphone, LayoutDashboard } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";

const items = [
  { title: "لوحة التحكم", url: "/", icon: LayoutDashboard },
  { title: "إضافة عميل", url: "/add-customer", icon: Users },
  { title: "الإعدادات", url: "/settings", icon: Settings },
  { title: "ربط الواتساب", url: "/whatsapp", icon: Smartphone },
  { title: "تخصيص الرسالة", url: "/messages", icon: MessageSquare },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar side="right">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-[#2E86C1] flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2"/>
              <circle cx="12" cy="12" r="4" stroke="white" strokeWidth="2"/>
              <line x1="12" y1="2" x2="12" y2="8" stroke="white" strokeWidth="2"/>
              <line x1="12" y1="16" x2="12" y2="22" stroke="white" strokeWidth="2"/>
              <line x1="2" y1="12" x2="8" y2="12" stroke="white" strokeWidth="2"/>
              <line x1="16" y1="12" x2="22" y2="12" stroke="white" strokeWidth="2"/>
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-bold text-sidebar-foreground">نظام البنشر</h2>
            <p className="text-xs text-sidebar-foreground/60">إدارة تغيير الزيت</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50">القائمة الرئيسية</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    data-active={location === item.url}
                    className="data-[active=true]:bg-sidebar-accent"
                  >
                    <Link href={item.url} data-testid={`nav-${item.url.replace("/", "") || "home"}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
