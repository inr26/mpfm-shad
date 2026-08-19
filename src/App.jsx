import { BrowserRouter, Routes, Route } from "react-router-dom"
import AppLayout from "@/components/layout/AppLayout"
import Login from "@/pages/Login"

// 1. Import your newly separated page components
import DashboardOverview from "@/pages/Dashboard"
import POS from "@/pages/Pos"
// import DashboardAnalytics from "@/pages/DashboardAnalytics"
// import DatabasePage from "@/pages/DatabasePage"
// import ProfileSettings from "@/pages/ProfileSettings"
// import SecuritySettings from "@/pages/SecuritySettings"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* All routes inside here will render within the AppLayout */}
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="pos" element={<POS />}></Route>
          {/* <Route path="dashboard/analytics" element={<DashboardAnalytics />} />
          <Route path="database" element={<DatabasePage />} />
          <Route path="settings/profile" element={<ProfileSettings />} />
          <Route path="settings/security" element={<SecuritySettings />} /> */}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}