import { useLocation, Link } from "wouter";
import { FaOilCan, FaCogs, FaTachometerAlt, FaPlus, FaHeadset, FaSignOutAlt, FaTrophy, FaCar } from "react-icons/fa";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

const adminItems = [
  { title: "لوحة التحكم", url: "/", icon: FaTachometerAlt },
  { title: "زيارة جديدة", url: "/add-visit", icon: FaPlus },
  { title: "العملاء", url: "/customers", icon: FaCar },
  { title: "الإعدادات", url: "/settings", icon: FaCogs },
  { title: "الدعم الفني", url: "/support", icon: FaHeadset },
];

const workerItems = [
  { title: "زيارة جديدة", url: "/add-visit", icon: FaPlus },
  { title: "الدعم الفني", url: "/support", icon: FaHeadset },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const items = user?.role === "admin" ? adminItems : workerItems;

  return (
    <Sidebar side="right">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
            <FaOilCan className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-sidebar-foreground">{user?.shopName || "نظام البنشر"}</h2>
            <p className="text-sm text-sidebar-foreground/60">{user?.name || "إدارة الصيانة"}</p>
          </div>
        </div>
        {user?.role === "worker" && (
          <div className="mt-3 flex items-center gap-2 p-3 rounded-xl" style={{ background: "linear-gradient(135deg, #E67E2215, #D3540015)" }}>
            <FaTrophy className="w-5 h-5" style={{ color: "#E67E22" }} />
            <span className="text-base font-bold" style={{ color: "#D35400" }}>{user.points} نقطة</span>
          </div>
        )}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-sm">القائمة الرئيسية</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    data-active={location === item.url || (item.url === "/settings" && location.startsWith("/settings"))}
                    className="data-[active=true]:bg-sidebar-accent h-12 text-base"
                  >
                    <Link href={item.url} data-testid={`nav-${item.url.replace("/", "") || "home"}`}>
                      <item.icon className="w-5 h-5" />
                      <span className="text-base font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3 border-t border-sidebar-border">
        <Button variant="ghost" onClick={logout} className="w-full justify-start gap-2 text-red-500 hover:text-red-700 hover:bg-red-50 h-12 text-base" data-testid="button-logout">
          <FaSignOutAlt className="w-5 h-5" />
          تسجيل الخروج
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
