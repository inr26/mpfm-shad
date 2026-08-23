import { BrowserRouter, Routes, Route } from "react-router-dom"
import AppLayout from "@/components/layout/AppLayout"
import Login from "@/pages/Login"

// 1. Import your newly separated page components
import DashboardOverview from "@/pages/Dashboard"
import POS from "@/pages/Pos"
import Purchase_entry from "./pages/Purchase_entry"
import Inventory from "./pages/Inventory"
import SalesRecords from "./pages/Sales_records"
import Expense from "./pages/Expense"


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* All routes inside here will render within the AppLayout */}
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="pos" element={<POS />}></Route>
          <Route path="purchase_entry" element={<Purchase_entry/>}></Route>
          <Route path="inventory" element={<Inventory/>}></Route>
          <Route path="sales_records" element={<SalesRecords/>}></Route>
          <Route path="expense" element={<Expense/>}></Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}