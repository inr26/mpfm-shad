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
import VendorPurchase from "./pages/Vendor_purchase"
import FarmerDirectory from "./pages/Farmer_list"
import FarmerCollectionLog from "./pages/Farmer_collection"
import FarmerCycleP_L from "./pages/Farmer_pL"
import FarmerLedgers from "./pages/Farmer_ledgers"
import VendorLedgers from "./pages/Vendor_ledger"
import ReturnsRefunds from "./pages/Returns_refunds"
import VendorReturns from "./pages/Vendor_returns"
import VendorReturnsLedger from "./pages/Vendor_return_ledger"
import FarmerReturnsLedger from "./pages/Farmer_returns_ledger"
import CustomerPurchase from "./pages/Customer_purchase"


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
          <Route path="vendor_purchase" element={<VendorPurchase/>}></Route>
          <Route path="customer_purchase" element={<CustomerPurchase/>}></Route>
          <Route path="farmer_list" element={<FarmerDirectory/>}></Route>
          <Route path="farmer_collection" element={<FarmerCollectionLog/>}></Route>
          <Route path="farmer_pl" element={<FarmerCycleP_L/>}></Route>
          <Route path="farmer_ledgers" element={<FarmerLedgers/>}></Route>
          <Route path="vendor_ledgers" element={<VendorLedgers/>}></Route>
          <Route path="returns_refunds" element={<ReturnsRefunds/>}></Route>
          <Route path="vendor_returns" element={<VendorReturns/>}></Route>
          <Route path="vendor_returns_ledger" element={<VendorReturnsLedger/>}></Route>
          <Route path="farmer_returns_ledger" element={<FarmerReturnsLedger/>}></Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}