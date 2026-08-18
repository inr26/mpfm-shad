import { BrowserRouter, Routes, Route } from "react-router-dom"
import AppLayout from "@/components/layout/AppLayout"
import Login from "@/pages/Login"

function DashboardOverview() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard Overview</h1>
      <p className="text-muted-foreground">Welcome to your application main panel.</p>
    </div>
  )
}

function DashboardAnalytics() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <p className="text-muted-foreground">View system statistics and metrics here.</p>
    </div>
  )
}

function DatabasePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Database</h1>
      <p className="text-muted-foreground">Manage your Supabase connections and tables.</p>
    </div>
  )
}

function ProfileSettings() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Profile Settings</h1>
      <p className="text-muted-foreground">Update your profile details and preferences.</p>
    </div>
  )
}

function SecuritySettings() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Security Settings</h1>
      <p className="text-muted-foreground">Manage passwords and authentication options.</p>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="dashboard/analytics" element={<DashboardAnalytics />} />
          <Route path="database" element={<DatabasePage />} />
          <Route path="settings/profile" element={<ProfileSettings />} />
          <Route path="settings/security" element={<SecuritySettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}