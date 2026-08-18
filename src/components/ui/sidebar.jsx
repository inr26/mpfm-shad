import * as React from "react"
import { PanelLeft } from "lucide-react"

const SidebarContext = React.createContext(null)

export function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider")
  }
  return context
}

export const SidebarProvider = React.forwardRef(
  ({ defaultOpen = true, open: openProp, onOpenChange, className = "", children, ...props }, ref) => {
    const [openState, setOpenState] = React.useState(defaultOpen)
    const open = openProp ?? openState

    const setOpen = React.useCallback(
      (value) => {
        const nextValue = typeof value === "function" ? value(open) : value
        if (onOpenChange) {
          onOpenChange(nextValue)
        } else {
          setOpenState(nextValue)
        }
      },
      [onOpenChange, open]
    )

    const toggleSidebar = React.useCallback(() => {
      setOpen((prev) => !prev)
    }, [setOpen])

    const contextValue = React.useMemo(
      () => ({ open, setOpen, toggleSidebar }),
      [open, setOpen, toggleSidebar]
    )

    return (
      <SidebarContext.Provider value={contextValue}>
        <div
          ref={ref}
          className={`flex min-h-screen w-full bg-background ${className}`}
          {...props}
        >
          {children}
        </div>
      </SidebarContext.Provider>
    )
  }
)
SidebarProvider.displayName = "SidebarProvider"

export const Sidebar = React.forwardRef(({ collapsible = "icon", children, className = "", ...props }, ref) => {
  const { open } = useSidebar()

  return (
    <aside
      ref={ref}
      data-state={open ? "expanded" : "collapsed"}
      data-collapsible={!open ? collapsible : ""}
      className={`group flex flex-col border-r bg-zinc-950 text-card-foreground transition-all duration-300 ease-in-out ${
        open ? "w-64" : collapsible === "icon" ? "w-16" : "w-0 overflow-hidden"
      } ${className}`}
      {...props}
    >
      {children}
    </aside>
  )
})
Sidebar.displayName = "Sidebar"

export const SidebarTrigger = React.forwardRef(
  ({ className = "", icon: Icon, children, onClick, ...props }, ref) => {
    const { toggleSidebar } = useSidebar()
    return (
      <button
        ref={ref}
        type="button"
        onClick={(e) => {
          onClick?.(e)
          toggleSidebar()
        }}
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground transition-colors ${className}`}
        {...props}
      >
        {children ? (
          children
        ) : Icon ? (
          <Icon className="h-4 w-4" />
        ) : (
          <PanelLeft className="h-4 w-4" />
        )}
        <span className="sr-only">Toggle Sidebar</span>
      </button>
    )
  }
)
SidebarTrigger.displayName = "SidebarTrigger"

export const SidebarInset = React.forwardRef(({ className = "", children, ...props }, ref) => {
  return (
    <div ref={ref} className={`flex flex-1 flex-col overflow-hidden ${className}`} {...props}>
      {children}
    </div>
  )
})
SidebarInset.displayName = "SidebarInset"

export const SidebarHeader = ({ className = "", children, ...props }) => (
  <div className={`flex flex-col p-2 ${className}`} {...props}>{children}</div>
)

export const SidebarContent = ({ className = "", children, ...props }) => (
  <div className={`flex flex-1 flex-col overflow-y-auto ${className}`} {...props}>{children}</div>
)

export const SidebarFooter = ({ className = "", children, ...props }) => (
  <div className={`flex flex-col p-2 border-t ${className}`} {...props}>{children}</div>
)

export const SidebarGroup = ({ className = "", children, ...props }) => (
  <div className={`flex flex-col p-2 ${className}`} {...props}>{children}</div>
)

export const SidebarGroupLabel = ({ className = "", children, ...props }) => (
  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground group-data-[collapsible=icon]:hidden">
    {children}
  </div>
)

export const SidebarGroupContent = ({ className = "", children, ...props }) => (
  <div className={`flex flex-col ${className}`} {...props}>{children}</div>
)

export const SidebarMenu = ({ className = "", children, ...props }) => (
  <ul className={`flex flex-col gap-1 ${className}`} {...props}>{children}</ul>
)

export const SidebarMenuItem = ({ className = "", children, ...props }) => (
  <li className={`list-none ${className}`} {...props}>{children}</li>
)

export const SidebarMenuButton = React.forwardRef(
  ({ asChild = false, isActive = false, className = "", children, ...props }, ref) => {
    const baseClasses = `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
      isActive
        ? "bg-primary text-primary-foreground font-medium"
        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    } group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2 [&>span]:group-data-[collapsible=icon]:hidden`

    if (asChild && React.isValidElement(children)) {
      const { asChild: _a, isActive: _i, ...childProps } = children.props
      return React.cloneElement(children, {
        ref,
        ...props,
        ...childProps,
        className: `${baseClasses} ${children.props.className || ""} ${className}`.trim(),
      })
    }

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${className}`.trim()}
        {...props}
      >
        {children}
      </button>
    )
  }
)
SidebarMenuButton.displayName = "SidebarMenuButton"

export const SidebarMenuSub = ({ className = "", children, ...props }) => (
  <ul className={`flex flex-col gap-1 border-l pl-3 ml-4 my-1 group-data-[collapsible=icon]:hidden ${className}`} {...props}>
    {children}
  </ul>
)

export const SidebarMenuSubItem = ({ className = "", children, ...props }) => (
  <li className={`list-none ${className}`} {...props}>{children}</li>
)

export const SidebarMenuSubButton = React.forwardRef(
  ({ asChild = false, isActive = false, className = "", children, ...props }, ref) => {
    const baseClasses = `flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors ${
      isActive
        ? "bg-accent text-accent-foreground font-medium"
        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    }`

    if (asChild && React.isValidElement(children)) {
      const { asChild: _a, isActive: _i, ...childProps } = children.props
      return React.cloneElement(children, {
        ref,
        ...props,
        ...childProps,
        className: `${baseClasses} ${children.props.className || ""} ${className}`.trim(),
      })
    }

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${className}`.trim()}
        {...props}
      >
        {children}
      </button>
    )
  }
)
SidebarMenuSubButton.displayName = "SidebarMenuSubButton"