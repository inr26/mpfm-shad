Dashboard
POS*
Purchase Entry*
Inventory*
Farmer Directory*
Farmer Ledgers*
Collection Log*
Sales Records*
Vendor Purchase
Vendor Ledger
Expense*

### 🛒 Sales & Transactions (icon: ShoppingCart)

* **POS** (Point of Sale for daily transactions)
* **Sales Records** (History and logs of past sales)

### 📦 Inventory & Purchasing (icon: Package)

* **Inventory** (Stock levels and management)
* **Purchase Entry** (General logging of incoming goods)
* **Vendor Purchase** (Specific orders/purchases made from suppliers)

### 🌾 Farmer Management (icon: Tractor)

* **Farmer Directory** (Profiles and contact details)
* **Farmer Ledgers** (Financial accounts and balances for each farmer)
* **Collection Log** (Records of payments received from farmers)

### 🏢 Vendor Management (icon: Truck)

* **Vendor Ledger** (Financial accounts and due balances for your suppliers)
* *(Note: You could also move **Vendor Purchase** under this category if you prefer to keep all vendor-related activities in one place).*

### 💰 Finance & Accounting (icon: Wallet)

* **Expense** (General business and operational expenses)





import { useState, useEffect } from "react"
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

  // Automatically open submenu of the active parent on mount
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

  // Keep the active parent submenu open when navigating via other means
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
    
      
        
          
          
            
          

          
            Menu
          
          
        
      
      
      
        
          
            
              {navItems.map((item) => {
                const Icon = item.icon
                const hasChildren = item.children && item.children.length > 0
                const isParentActive = hasChildren
                  ? item.children.some((child) => location.pathname === child.href)
                  : location.pathname === item.href
                const isOpen = !!openSubmenus[item.label]

                if (hasChildren) {
                  return (
                    
                       toggleSubmenu(item.label)}
                      >
                        
                        {item.label}
                        
                      

                      {isOpen && (
                        
                          {item.children.map((child) => (
                            
                              
                                
                                  {child.label}
                                
                              
                            
                          ))}
                        
                      )}
                    
                  )
                }

                return (
                   
                    
                      
                        
                        {item.label}
                      
                    
                  
                )
              })}
            
          
        
      

      
        
          
            
              
              Sign Out
            
          
        
      
    
  )
}