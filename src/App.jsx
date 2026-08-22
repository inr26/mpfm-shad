import { BrowserRouter, Routes, Route } from "react-router-dom"
import AppLayout from "@/components/layout/AppLayout"
import Login from "@/pages/Login"

// 1. Import your newly separated page components
import DashboardOverview from "@/pages/Dashboard"
import POS from "@/pages/Pos"
import POS2 from "@/pages/Pos2"
import Purchase_entry from "./pages/Purchase_entry"


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* All routes inside here will render within the AppLayout */}
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="pos" element={<POS />}></Route>
          <Route path="pos2" element={<POS2 />}></Route>
          <Route path="purchase_entry" element={<Purchase_entry/>}></Route>

        </Route>
      </Routes>
    </BrowserRouter>
  )
}