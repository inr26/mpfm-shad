import { Outlet } from "react-router-dom"
import AppSidebar from "./Sidebar"
import Header from "./Header"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"

export default function AppLayout() {
  return (
    // Changed defaultOpen to true. 
    // Since AppSidebar handles the physical sliding manually via CSS, 
    // we want the provider to always remain "open" so it doesn't hide text labels.
    <SidebarProvider defaultOpen={true} className="flex h-screen w-full overflow-hidden relative">
      
      <AppSidebar />
      
      <SidebarInset className="flex flex-1 flex-col h-screen w-full overflow-hidden bg-background">
        
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>

      </SidebarInset>
    </SidebarProvider>
  )
}