import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { LayoutDashboard, ShoppingCart, Package, Wallet, DollarSign, Tractor, PieChart, Users, Truck, Database, Settings, LogOut, ChevronDown, Settings2 } from "lucide-react"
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
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Sales & Transactions",
    icon: ShoppingCart,
    children: [
      { label: "POS", href:"/pos"},
      { label: "Sales Records", href: "/"},
    ],
  },
  {
    label: "Finance & Accounting",
    icon: Wallet, 
    children: [
      { label: "Expense", href: "/expense" },
    ],
  },
  { label: "Inventory & Purchasing",
    icon: Package,
  children: [
      { label: "Inventory", href: "/inventory" },
      { label: "Purchase Entry", href: "/purchase_entry" },
      { label: "Vendor Purchase", href: "/vendor_purchase" },
    ],
  },
  {
    label: "Farmer Management",
    icon: Tractor, 
    children: [
      { label: "Farmer Directory", href: "/farmers" },
      { label: "Farmer Ledgers", href: "/farmer_ledger" },
      { label: "Collection Log", href: "/farmer_collection" },
    ],
  },
  // {
  //   label: "Farmer Management",
  //   icon: Tractor, 
  //   children: [
  //     { label: "Farmer Directory", href: "/farmers" },
  //     { label: "Farmer Ledgers", href: "/farmer_ledger" },
  //     { label: "Collection Log", href: "/farmer_collection" },
  //   ],
  // },
  {
    label: "Vendor Management",
    icon: Truck, 
    children: [
      { label: "Vendor Ledger", href: "/vendor_ledger" },
    ],
  },
  {
    label: "Settings",
    icon: Settings,
    children: [
      { label: "Profile", href: "/settings/profile" },
      { label: "Security", href: "/settings/security" },
    ],
  },
  { label: "Database", icon: Database, href: "/database" },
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

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-20 border-b bg-[#0f0f11] p-0">
        <div className="flex h-20 w-full flex-row items-center px-4 group-data-[collapsible=icon]:justify-center">
          
          <SidebarTrigger className="h-10 w-10 bg-zinc-900 transition-colors hover:bg-zinc-800 border border-gray-50 hover:!border-borderHover">
            <img src={CompanyLogo} alt="Company Logo" className="h-8 w-8 shrink-0 object-contain" />
          </SidebarTrigger>

          <span className="ml-auto text-lg font-bold text-white group-data-[collapsible=icon]:hidden">
            Menu
          </span>
          
        </div>
      </SidebarHeader>
      
      {/* ADDED overflow-y-auto right here to enable scrolling */}
      <SidebarContent className="overflow-y-auto overflow-x-hidden">
        <SidebarGroup>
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
                        className="hover:text-parentHover"             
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
                                className="hover:text-childHover hover:text-base"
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
                  <SidebarMenuItem key={item.href} className="hover:text-parentHover"> 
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
              className="text-destructive hover:bg-destructive/10 hover:text-destructive hover:text-warningText"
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