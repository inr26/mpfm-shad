import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
        // Suppress the expected missing session error for unauthenticated users
        if (error.name !== 'AuthSessionMissingError' && error.message !== 'Auth session missing!') {
            console.error("Error fetching user:", error)
        }
        setUserEmail("Not logged in")
      }
    }

    fetchUser()
  }, [])

  return (
    // Added pl-20 to clear the fixed sidebar button
    <header className="flex h-20 items-center bg-zinc-900 justify-between border-b px-4 pl-20">
      <div className="flex flex-col items-start gap-1 py-4">
        <h2 className="font-sabbir font-normal text-foreground text-[18px] sm:text-[22px] md:text-[26px] lg:text-[30px] truncate">
          মেহের পোল্ট্রি ফিড এন্ড মেডিসিন কর্নার
        </h2>
        <p className="font-bangla font-normal text-xs sm:text-sm md:text-base text-muted-foreground truncate">
          হাসনাবাদ নতুন বাজার (শাওড়াতলী), রায়পুরা, নরসিংদী
        </p>
      </div>
      
      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full focus:outline-none">
            <Avatar className="h-10 w-8 cursor-pointer border border-gray-50 hover:!border-borderHover">
              <AvatarImage src="https://github.com/shadcn.png" alt="User Avatar" className="border border-gray-50 hover:!border-borderHover"/>
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent 
            align="end" 
            className="border border-white bg-background/80 backdrop-blur-md shadow-lg"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="cursor-auto text-white">{userEmail}</DropdownMenuLabel>
            </DropdownMenuGroup>
            
            <DropdownMenuItem 
              className="text-destructive cursor-pointer hover:!text-warningText focus:text-cancelBtn" 
              onClick={handleSignOut} 
            >
              <strong>Log out</strong>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}