import { useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { LayoutDashboard, ShoppingCart, Package, Wallet, Tractor, Truck, Database, Settings, LogOut, ChevronDown } from "lucide-react"
import { supabase } from "@/lib/supabase"
import CompanyLogo from "../../assets/logo/logo.svg"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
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

  const [isOpen, setIsOpen] = useState(false)

  // Automatically open submenu of active parent
  const [openSubmenus, setOpenSubmenus] = useState(() => {
    const initial = {}
    navItems.forEach(item => {
      if (item.children) {
        const isActive = item.children.some(child => location.pathname === child.href)
        if (isActive) initial[item.label] = true
      }
    })
    return initial
  })

  useEffect(() => {
    setOpenSubmenus(prev => {
      const updated = { ...prev }
      navItems.forEach(item => {
        if (item.children) {
          const isActive = item.children.some(child => location.pathname === child.href)
          if (isActive && !updated[item.label]) {
            updated[item.label] = true
          }
        }
      })
      return updated
    })
  }, [location.pathname])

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
    <>
      {/* Trigger Button - Fixed at top left */}
      <div className="fixed top-5 left-4 z-50">
        <button 
          onClick={() => setIsOpen((prev) => !prev)}
          className="h-10 w-10 bg-zinc-900 transition-colors hover:bg-zinc-800 border border-gray-50 hover:!border-borderHover flex items-center justify-center rounded-md cursor-pointer outline-none"
        >
          <img src={CompanyLogo} alt="Company Logo" className="h-8 w-8 shrink-0 object-contain" />
        </button>
      </div>

      {/* Dimmed Overlay Backdrop when open */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Off-Canvas Overlay Sidebar */}
      <Sidebar 
        collapsible="none"
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-[#0f0f11] border-r border-zinc-800 shadow-2xl transition-all duration-300 ease-in-out flex flex-col ${
          isOpen 
            ? "translate-x-0 opacity-100 pointer-events-auto" 
            : "-translate-x-full opacity-0 pointer-events-none"
        }`}
      >
        <SidebarHeader className="h-20 border-b border-zinc-800 bg-[#0f0f11] p-0 flex-shrink-0">
          <div className="flex h-20 w-full items-center px-4 gap-3 justify-between">
            {/* Logo image rendered inside the open sidebar header */}
            <div className="h-10 w-10 bg-zinc-900 border border-gray-50 flex items-center justify-center rounded-md shrink-0">
              <img src={CompanyLogo} alt="Company Logo" className="h-8 w-8 object-contain" />
            </div>
            <span className="text-lg font-bold text-white">Menu</span>
          </div>
        </SidebarHeader>

        <SidebarContent className="overflow-y-auto overflow-x-hidden flex-1">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const Icon = item.icon
                  const hasChildren = item.children && item.children.length > 0
                  const isParentActive = hasChildren
                    ? item.children.some((child) => location.pathname === child.href)
                    : location.pathname === item.href
                  const isOpenSub = !!openSubmenus[item.label]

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
                            className={`ml-auto h-4 w-4 transition-transform duration-200 ${
                              isOpenSub ? "rotate-180" : ""
                            }`}
                          />
                        </SidebarMenuButton>

                        {isOpenSub && (
                          <SidebarMenuSub>
                            {item.children.map((child) => (
                              <SidebarMenuSubItem key={child.href}>
                                <SidebarMenuSubButton
                                  className="hover:text-childHover hover:text-base"
                                  asChild
                                  isActive={location.pathname === child.href}
                                >
                                  <Link to={child.href} onClick={() => setIsOpen(false)}>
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
                        <Link to={item.href} onClick={() => setIsOpen(false)}>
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

        <SidebarFooter className="border-t border-zinc-800 bg-[#0f0f11] flex-shrink-0">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={handleSignOut} 
                className="text-destructive hover:bg-destructive/10 hover:text-warningText"
              >
                <LogOut />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </>
  )
}