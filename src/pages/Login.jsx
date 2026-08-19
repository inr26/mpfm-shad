import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import CompanyLogo from "../assets/logo/logo.svg"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate("/")
    }
  }

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-muted/40 p-4">
      <div>
        <div className="flex flex-row items-start gap-2 py-4">
          <div className="border rounded-full overflow-hidden">
            <img className="h-16 w-16" src={CompanyLogo} alt="Shop Logo" />
          </div>
          <div className="flex flex-col justify-start">
            <h2 className="font-semibold text-muted-foreground text-base sm:text-lg md:text-xl lg:text-2xl">মেহের পোল্ট্রি ফিড এন্ড মেডিসিন কর্নার</h2>
            <p className="text-xs sm:text-sm md:text-base">হাসনাবাদ নতুন বাজার (শাওড়াতলী), রায়পুরা, নরসিংদী</p>
          </div>
        </div>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <form className="p-4" onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive text-warningText">
                {error}
              </div>
            )}
            <div className="space-y-2 text-left">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="placeholder:text-gray-400"
              />
            </div>
            <div className="space-y-2 text-left pb-2">
              <Label htmlFor="password">Password</Label>
              <Input
                className="pb-1 placeholder:text-gray-400"
                id="password"
                type="password"
                placeholder="●●●●●●●●"
                minlength="4"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="pt-2">
            <Button className="w-full border border-gray-300 hover:border-gray-500 hover:bg-green-500 hover:text-gray-900 transition-colors" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}