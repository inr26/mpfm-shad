// src/components/layout/Sidebar.jsx

import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { LayoutDashboard, Database, Settings, LogOut, ChevronDown } from "lucide-react"
import { supabase } from "@/lib/supabase"
import CompanyLogo from "../../assets/logo/logo.svg"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const navItems = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    children: [
      { label: "Overview", href: "/" },
      { label: "Analytics", href: "/dashboard/analytics" },
    ],
  },
  { label: "Database", icon: Database, href: "/database" },
  {
    label: "Settings",
    icon: Settings,
    children: [
      { label: "Profile", href: "/settings/profile" },
      { label: "Security", href: "/settings/security" },
    ],
  },
]

export default function AppSidebar() {
  const location = useLocation()
  const navigate = useNavigate()

  // Initialize with an empty object so all submenus start collapsed
  const [openSubmenus, setOpenSubmenus] = useState({})

  const toggleSubmenu = (label) => {
    setOpenSubmenus((prev) => ({
      ...prev,
      [label]: !prev[label],
    }))
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate("/login")
  }

  // const [openSubmenus, setOpenSubmenus] = useState({})

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-20 border-b bg-[#0f0f11] p-0">
        {/* Standard flex container (no justify-between needed) */}
        <div className="flex h-20 w-full flex-row items-center px-4 group-data-[collapsible=icon]:justify-center">
          
          <SidebarTrigger className="h-10 w-10 border-zinc-700 bg-zinc-900 transition-colors hover:bg-zinc-800">
            <img src={CompanyLogo} alt="Company Logo" className="h-9 w-9 shrink-0 object-contain" />
          </SidebarTrigger>

          {/* ml-auto forcefully pushes the text to the right side */}
          <span className="ml-auto text-lg font-bold text-white group-data-[collapsible=icon]:hidden">
            Menu
          </span>
          
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          {/* <SidebarGroupLabel>Menu</SidebarGroupLabel> */}
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon
                const hasChildren = item.children && item.children.length > 0
                const isParentActive = hasChildren
                  ? item.children.some((child) => location.pathname === child.href)
                  : location.pathname === item.href
                const isOpen = !!openSubmenus[item.label]

                if (hasChildren) {
                  return (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        isActive={isParentActive}
                        onClick={() => toggleSubmenu(item.label)}
                      >
                        <Icon />
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`ml-auto h-4 w-4 transition-transform duration-200 group-data-[collapsible=icon]:hidden ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </SidebarMenuButton>

                      {isOpen && (
                        <SidebarMenuSub>
                          {item.children.map((child) => (
                            <SidebarMenuSubItem key={child.href}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={location.pathname === child.href}
                              >
                                <Link to={child.href}>
                                  <span>{child.label}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      )}
                    </SidebarMenuItem>
                  )
                }

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isParentActive}>
                      <Link to={item.href}>
                        <Icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={handleSignOut} 
              className="text-destructive hover:bg-destructive/10 hover:text-destructive hover:color:red"
            >
              <LogOut />
              <span>Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}