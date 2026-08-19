import { Outlet } from "react-router-dom"
import AppSidebar from "./Sidebar"
import Header from "./Header"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"

export default function AppLayout() {
  return (
    // 1. Lock the outer container to exactly the screen height and hide page-level overflow
    <SidebarProvider defaultOpen={false} className="flex h-screen w-full overflow-hidden">
      
      {/* The Sidebar already has overflow-y-auto so it will scroll independently */}
      <AppSidebar />
      
      {/* 2. Force the right-side layout to be a strict flex column restricted to screen height */}
      <SidebarInset className="flex flex-1 flex-col h-screen overflow-hidden">
        
        {/* Header stays locked at the top */}
        <Header />
        
        {/* 3. Allow ONLY this specific main content area to scroll independently */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>

      </SidebarInset>
    </SidebarProvider>
  )
}