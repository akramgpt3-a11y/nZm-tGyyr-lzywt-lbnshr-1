import { useLocation, Link } from "wouter";
import { FaCar, FaOilCan, FaCogs, FaWhatsapp, FaEnvelope, FaTachometerAlt, FaPlus } from "react-icons/fa";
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
  { title: "لوحة التحكم", url: "/", icon: FaTachometerAlt },
  { title: "زيارة جديدة", url: "/add-visit", icon: FaPlus },
  { title: "العملاء", url: "/customers", icon: FaCar },
  { title: "صانع الخدمات", url: "/settings", icon: FaCogs },
  { title: "ربط الواتساب", url: "/whatsapp", icon: FaWhatsapp },
  { title: "قوالب الرسائل", url: "/messages", icon: FaEnvelope },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar side="right">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
            <FaOilCan className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-sidebar-foreground">نظام البنشر</h2>
            <p className="text-xs text-sidebar-foreground/60">إدارة الصيانة</p>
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
