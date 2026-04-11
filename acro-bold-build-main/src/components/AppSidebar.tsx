import { BarChart3, Users, GitCompare, MessageSquare, FileText } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Rankings", url: "/ranking", icon: BarChart3 },
  { title: "Candidates", url: "/candidate/1", icon: Users },
  { title: "Compare", url: "/compare", icon: GitCompare },
  { title: "Chatbot", url: "/chatbot", icon: MessageSquare },
  { title: "Report", url: "/report", icon: FileText },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-background">
      <SidebarContent className="pt-5">
        <div className="px-4 pb-6">
          <span className="font-display font-black text-foreground text-lg tracking-tight">
            {collapsed ? "" : <>ACRO<span className="text-primary">AI</span></>}
          </span>
        </div>
        <SidebarGroup>
          <SidebarGroupLabel className="label-caps text-muted-foreground text-[10px] px-4">
            {collapsed ? "" : "NAVIGATION"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={false}
                      className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors duration-150 ${
                        isActive(item.url)
                          ? "text-primary border-l-2 border-primary bg-primary/5"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      activeClassName=""
                    >
                      <item.icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                      {!collapsed && <span className="tracking-wide uppercase text-xs font-medium">{item.title}</span>}
                    </NavLink>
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
