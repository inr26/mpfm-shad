import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
// Adjust the path to your supabaseClient if it is located elsewhere in your directory
import { supabase } from "@/lib/supabase"
import { useNavigate } from "react-router-dom"

export default function Header() {
  const [userEmail, setUserEmail] = useState("Loading...")
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate("/login")
  }

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (user) {
        setUserEmail(user.email)
      } else if (error) {
        console.error("Error fetching user:", error)
        setUserEmail("Not logged in")
      }
    }

    fetchUser()
  }, [])

  return (
    <header className="flex h-20 items-center bg-zinc-900 justify-between border-b px-4">
      <div className="flex flex-col items-start gap-1 py-4">
        <h2 className="font-semibold text-muted-foreground text-base sm:text-lg md:text-xl lg:text-2xl">মেহের পোল্ট্রি ফিড এন্ড মেডিসিন কর্নার</h2>
        <p className="text-xs sm:text-sm md:text-base">হাসনাবাদ নতুন বাজার (শাওড়াতলী), রায়পুরা, নরসিংদী</p>
      </div>
      
      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full focus:outline-none">
            <Avatar className="h-10 w-8 cursor-pointer border border-gray-50 hover:!border-borderHover">
              <AvatarImage src="https://github.com/shadcn.png" alt="User Avatar" className="border border-gray-50 hover:!border-borderHover"/>
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          
          {/* Added blur, background transparency, and a white border */}
          <DropdownMenuContent 
            align="end" 
            className="border border-white bg-background/80 backdrop-blur-md shadow-lg"
          >
            
            {/* Wrapped the Label in a Group */}
            <DropdownMenuGroup>
              <DropdownMenuLabel className="cursor-auto">{userEmail}</DropdownMenuLabel>
            </DropdownMenuGroup>
            
            {/* <DropdownMenuSeparator />
            
            Wrapped the standard menu items in a Group
            <DropdownMenuGroup>
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
            </DropdownMenuGroup>
            
            <DropdownMenuSeparator /> */}
            <DropdownMenuItem className="text-destructive cursor-pointer hover:!text-warningText focus:text-warningText" onClick={handleSignOut} >Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}