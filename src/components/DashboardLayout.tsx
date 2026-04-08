import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Outlet } from "react-router-dom";

export function DashboardLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-11 flex items-center border-b border-border px-3 bg-card/50 backdrop-blur-sm shrink-0">
            <SidebarTrigger className="mr-3" />
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-[11px] font-mono text-muted-foreground tracking-widest uppercase">
                Live — {new Date().toLocaleTimeString()}
              </span>
            </div>
          </header>
          <main className="flex-1 p-4 space-y-4 overflow-y-auto grid-lines">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
