import { useLocation, Link } from "wouter";
import { FaCar, FaOilCan, FaCogs, FaWhatsapp, FaEnvelope, FaTachometerAlt, FaPlus, FaTrash, FaCrown, FaHeadset, FaSignOutAlt, FaTrophy } from "react-icons/fa";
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
  { title: "صانع الخدمات", url: "/settings", icon: FaCogs },
  { title: "ربط الواتساب", url: "/whatsapp", icon: FaWhatsapp },
  { title: "قوالب الرسائل", url: "/messages", icon: FaEnvelope },
  { title: "سلة المحذوفات", url: "/trash", icon: FaTrash },
  { title: "الاشتراكات", url: "/billing", icon: FaCrown },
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
          <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
            <FaOilCan className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-sidebar-foreground">نظام البنشر</h2>
            <p className="text-xs text-sidebar-foreground/60">{user?.name || "إدارة الصيانة"}</p>
          </div>
        </div>
        {user?.role === "worker" && (
          <div className="mt-3 flex items-center gap-2 p-2 rounded-lg" style={{ background: "linear-gradient(135deg, #E67E2215, #D3540015)" }}>
            <FaTrophy className="w-4 h-4" style={{ color: "#E67E22" }} />
            <span className="text-sm font-bold" style={{ color: "#D35400" }}>{user.points} نقطة</span>
          </div>
        )}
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
      <SidebarFooter className="p-3 border-t border-sidebar-border">
        <Button variant="ghost" onClick={logout} className="w-full justify-start gap-2 text-red-500 hover:text-red-700 hover:bg-red-50" data-testid="button-logout">
          <FaSignOutAlt className="w-4 h-4" />
          تسجيل الخروج
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
