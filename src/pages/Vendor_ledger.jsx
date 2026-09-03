import React, { useState, useEffect, useMemo, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  SearchIcon,
  PaymentIcon
} from "../components/layout/Icons";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

// ==========================================
// SEARCHABLE DROPDOWN COMPONENT
// ==========================================
function SearchableSelect({ options, value, onChange, placeholder = "Select or search...", disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const query = (value || "").toLowerCase();
    return options.filter((option) =>
      option.label.toLowerCase().includes(query)
    );
  }, [options, value]);

  const selectedOption = options.find((opt) => opt.value === value || opt.label === value);

  return (
    <div className={`relative w-full min-w-[140px] ${disabled ? 'opacity-60 pointer-events-none' : ''}`} ref={dropdownRef}>
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder={placeholder}
          className="w-full px-3 py-1.5 pr-6 text-sm rounded bg-[#27272a] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
          value={selectedOption ? selectedOption.label : value || ""}
          onFocus={() => !disabled && setIsOpen(true)}
          onChange={(e) => {
            if (disabled) return;
            onChange(e.target.value);
            setIsOpen(true);
          }}
          disabled={disabled}
        />
        {value && !disabled && (
          <button
            type="button"
            className="absolute right-1 text-gray-400 hover:text-white text-xs p-1"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onChange("");
              setIsOpen(false);
            }}
          >
            ✕
          </button>
        )}
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1 max-h-40 overflow-y-auto bg-[#18181b] border border-gray-700 rounded-md shadow-xl py-1">
          <div
            className="px-3 py-1.5 text-xs text-blue-400 hover:bg-[#27272a] cursor-pointer font-medium"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            -- All --
          </div>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, idx) => (
              <div
                key={idx}
                className="px-3 py-1.5 text-sm text-gray-200 hover:bg-blue-600 hover:text-white cursor-pointer transition-colors"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                {option.label}
              </div>
            ))
          ) : (
            <div className="px-3 py-1.5 text-xs text-gray-500">No matching record</div>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function VendorLedgers() {
  const [lastUpdated, setLastUpdated] = useState("");
  const [data, setData] = useState([]);
  const [suppliersList, setSuppliersList] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  
  // Modal states
  const [isMakePaymentOpen, setIsMakePaymentOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    date: new Date().toISOString().split('T')[0],
    supplierName: "",
    amount: "",
    note: ""
  });

  const [searchParams, setSearchParams] = useState({ supplierName: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ supplierName: "", from: "", to: "" });

  const formatDateToDdMmmYyyy = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const day = String(date.getDate()).padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const updateTimestamp = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = today.toLocaleString('en-US', { month: 'short' });
    const year = today.getFullYear();
    const time = today.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    setLastUpdated(`${day}-${month}-${year} ${time}`);
  };

  const fetchDatabase = async () => {
    try {
      // Fetch combined data from the view_business_ledger
      const { data: ledgerData, error: ledgerError } = await supabase
        .from('view_business_ledger')
        .select('*')
        .order('Date', { ascending: false });

      if (ledgerError) throw ledgerError;

      // Extract unique suppliers for filtering, excluding 'Customer Sales' for the Make Payment modal
      const uniqueSuppliers = [...new Set((ledgerData || []).map(item => item.Supplier).filter(Boolean))];
      setSuppliersList(uniqueSuppliers.map(name => ({ value: name, label: name })));

      // Map DB view columns exactly to local state structure
      const formattedLedger = (ledgerData || []).map((item) => ({
        id: item.record_id,
        sourceTable: item.source_table,
        invoice: item['Invoice Number'],
        date: item.Date,
        supplierName: item.Supplier || "N/A",
        cost: Number(item.Cost || 0),
        paid: Number(item.Paid || 0),
        balance: Number(item.Balance || 0),
        note: item.Note || "",
      }));

      setData(formattedLedger);
      updateTimestamp();
    } catch (err) {
      console.error("Database sync failed:", err);
    }
  };

  useEffect(() => {
    fetchDatabase();
  }, []);

  const handleRowChange = (id, field, value) => {
    setData((prevData) =>
      prevData.map((row) => {
        if (row.id === id) {
          const updatedRow = { ...row, [field]: value };
          
          if (["cost", "paid"].includes(field)) {
            const cost = parseFloat(updatedRow.cost) || 0;
            const paid = parseFloat(updatedRow.paid) || 0;
            updatedRow.balance = cost - paid; 
          }
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleRemoveRow = async (row) => {
    if (!window.confirm(`Are you sure you want to delete this ${row.sourceTable === 'sales_invoices' ? 'Sales' : 'Ledger'} entry?`)) return;

    try {
      if (row.sourceTable === 'supplier_ledgers') {
        await supabase.from('supplier_ledgers').delete().eq('id', row.id);
      } else if (row.sourceTable === 'sales_invoices') {
        await supabase.from('sales_invoices').delete().eq('id', row.id);
      }
      fetchDatabase();
    } catch (err) {
      console.error("Error deleting record:", err);
      alert("Failed to delete record.");
    }
  };

  const handleSave = async () => {
    try {
      const updatePromises = data.map((row) => {
        if (row.sourceTable === 'supplier_ledgers') {
          return supabase
            .from('supplier_ledgers')
            .update({
              date: row.date,
              supplier_name: row.supplierName,
              cost: row.cost,
              paid: row.paid,
              note: row.note,
            })
            .eq('id', row.id);
        } else if (row.sourceTable === 'sales_invoices') {
          return supabase
            .from('sales_invoices')
            .update({
              date: row.date,
              grand_total: row.cost, // 'cost' in UI represents 'grand_total' for sales
              amount_paid: row.paid,
              notes: row.note,
            })
            .eq('id', row.id);
        }
        return Promise.resolve();
      });

      await Promise.all(updatePromises);
      setIsEditing(false);
      fetchDatabase();
    } catch (err) {
      console.error("Error saving ledger records:", err);
      alert("Failed to save changes.");
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    try {
      const newEntry = {
        date: paymentForm.date,
        invoice_number: `PAY-${Date.now().toString().slice(-5)}`,
        supplier_name: paymentForm.supplierName,
        cost: 0,
        paid: Number(paymentForm.amount),
        note: paymentForm.note
      };
      
      const { error } = await supabase.from('supplier_ledgers').insert([newEntry]);
      if (error) throw error;
      
      setIsMakePaymentOpen(false);
      setPaymentForm({
        date: new Date().toISOString().split('T')[0],
        supplierName: "",
        amount: "",
        note: ""
      });
      fetchDatabase();
    } catch (err) {
      console.error("Payment submission failed:", err);
      alert("Failed to save payment.");
    }
  };

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      let matchSupplier = true;
      let matchFrom = true;
      let matchTo = true;

      if (activeSearch.supplierName) matchSupplier = item.supplierName === activeSearch.supplierName;
      if (activeSearch.from) matchFrom = new Date(item.date) >= new Date(activeSearch.from);
      if (activeSearch.to) matchTo = new Date(item.date) <= new Date(activeSearch.to);

      return matchSupplier && matchFrom && matchTo;
    });
  }, [data, activeSearch]);

  const summary = useMemo(() => {
    return filteredData.reduce(
      (acc, row) => {
        if (row.sourceTable === 'sales_invoices') {
          acc.salesRevenue += row.cost;
          acc.salesReceived += row.paid;
          acc.salesBalance += row.balance;
        } else {
          acc.supplierCost += row.cost;
          acc.supplierPaid += row.paid;
          acc.supplierBalance += row.balance;
        }
        return acc;
      },
      { salesRevenue: 0, salesReceived: 0, salesBalance: 0, supplierCost: 0, supplierPaid: 0, supplierBalance: 0 }
    );
  }, [filteredData]);

  // List of suppliers strictly excluding Customer Sales for modal dropdowns
  const vendorOnlySuppliers = useMemo(() => {
    return suppliersList.filter(s => s.value !== 'Customer Sales');
  }, [suppliersList]);

  return (
    <div className="space-y-4 max-w-[98%] mx-auto pb-10">
      
      {/* HEADER & ACTIONS */}
      <div className="flex items-center justify-between max-w-[98%] mx-auto">
        <div className="flex flex-col text-white">
          <span className="text-xl font-bold">Business & Vendor Ledger</span>
          <span className="text-sm font-normal text-gray-400 select-none">
            Updated: {lastUpdated}
          </span>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-1">
          <div className="flex items-center gap-1">
            <AnimatedIconButton 
              icon={SyncIcon} 
              title="Sync Database"
              className="bg-blue-600 hover:bg-blue-500 text-white"
              onClick={fetchDatabase}
            />
            <AnimatedIconButton 
              icon={PaymentIcon} 
              title="Make Payment"
              className="bg-okBtn hover:bg-okHoverBtn text-white"
              onClick={() => setIsMakePaymentOpen(true)}
            />
            <AnimatedIconButton 
              icon={isEditing ? SaveIcon : EditIcon} 
              title={isEditing ? "Save Ledger Data" : "Edit Ledger Data"}
              className={
                isEditing 
                  ? "bg-green-600 hover:bg-green-500 text-white" 
                  : "bg-amber-600 hover:bg-amber-500 text-white"
              }
              onClick={() => {
                if (isEditing) handleSave();
                else setIsEditing(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* SUMMARY KPI CARDS (SPLIT BY TYPE) */}
      <div className="flex flex-col gap-3">
        {/* Business Sales Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-[#18181b] border-l-4 border-l-blue-500 border border-gray-800 rounded-lg p-4 text-white shadow">
            <div className="text-xs text-gray-400 font-semibold uppercase">Sales Revenue</div>
            <div className="text-xl font-bold text-blue-400 mt-1">
              ৳{summary.salesRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="bg-[#18181b] border-l-4 border-l-blue-500 border border-gray-800 rounded-lg p-4 text-white shadow">
            <div className="text-xs text-gray-400 font-semibold uppercase">Sales Received</div>
            <div className="text-xl font-bold text-green-400 mt-1">
              ৳{summary.salesReceived.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="bg-[#18181b] border-l-4 border-l-blue-500 border border-gray-800 rounded-lg p-4 text-white shadow">
            <div className="text-xs text-gray-400 font-semibold uppercase">Pending Receivables</div>
            <div className="text-xl font-bold text-amber-400 mt-1">
              ৳{summary.salesBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
        
        {/* Vendor/Supplier Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-[#18181b] border-l-4 border-l-rose-500 border border-gray-800 rounded-lg p-4 text-white shadow">
            <div className="text-xs text-gray-400 font-semibold uppercase">Supplier Expenses</div>
            <div className="text-xl font-bold text-rose-400 mt-1">
              ৳{summary.supplierCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="bg-[#18181b] border-l-4 border-l-rose-500 border border-gray-800 rounded-lg p-4 text-white shadow">
            <div className="text-xs text-gray-400 font-semibold uppercase">Paid to Suppliers</div>
            <div className="text-xl font-bold text-green-400 mt-1">
              ৳{summary.supplierPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="bg-[#18181b] border-l-4 border-l-rose-500 border border-gray-800 rounded-lg p-4 text-white shadow">
            <div className="text-xs text-gray-400 font-semibold uppercase">Pending Payables</div>
            <div className="text-xl font-bold text-amber-400 mt-1">
              ৳{summary.supplierBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>
      
      {/* SEARCH CARD */}
      <Card className="w-full bg-[#18181b] border border-gray-800 text-gray-100 shadow-md overflow-visible rounded-xl">
        <CardContent className="p-3 items-center">
          <div className="grid grid-cols-1 md:flex md:flex-row gap-3 items-end w-full">
            
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                Entity / Supplier Name
              </label>
              <SearchableSelect 
                options={suppliersList}
                value={searchParams.supplierName}
                onChange={(val) => setSearchParams((prev) => ({ ...prev, supplierName: val }))}
                placeholder="Search entity..."
              />
            </div>

            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label htmlFor="pl-from" className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                From Date
              </label>
              <input 
                type="date" 
                id="pl-from" 
                className="w-full px-3 py-1 text-sm rounded bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 [color-scheme:dark]"
                value={searchParams.from}
                onChange={(e) => setSearchParams((prev) => ({ ...prev, from: e.target.value }))}
              />
            </div>

            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label htmlFor="pl-to" className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                To Date
              </label>
              <input 
                type="date" 
                id="pl-to" 
                className="w-full px-3 py-1 text-sm rounded bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 [color-scheme:dark]"
                value={searchParams.to}
                onChange={(e) => setSearchParams((prev) => ({ ...prev, to: e.target.value }))}
              />
            </div>

            <AnimatedIconButton 
              icon={SearchIcon} 
              title="Search"
              className="bg-blue-600 hover:bg-blue-500 text-white"
              onClick={() => setActiveSearch(searchParams)}
            />
          </div>
        </CardContent>
      </Card>
      
      {/* DATA TABLE */}
      <div className="overflow-x-auto rounded-md border border-gray-800 shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              {isEditing && <TableHead className="w-[50px] text-center">Action</TableHead>}
              <TableHead>Type</TableHead>
              <TableHead>Invoice #</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Entity / Supplier Name</TableHead>
              <TableHead>Total (৳)</TableHead>
              <TableHead>Paid (৳)</TableHead>
              <TableHead>Balance (৳)</TableHead>
              <TableHead>Note</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length > 0 ? (
              filteredData.map((row) => (
                <TableRow key={row.id}>
                  {isEditing && (
                    <TableCell className="text-center">
                      <AnimatedIconButton
                        icon={RemoveIcon}
                        title="Remove Entry"
                        className="bg-red-600 hover:bg-red-500 text-white"
                        onClick={() => handleRemoveRow(row)}
                      />
                    </TableCell>
                  )}
                  <TableCell>
                    <span className={`px-2 py-1 text-xs rounded-full font-semibold ${row.sourceTable === 'sales_invoices' ? 'bg-blue-900/40 text-blue-400' : 'bg-rose-900/40 text-rose-400'}`}>
                      {row.sourceTable === 'sales_invoices' ? 'Sales' : 'Supplier'}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold text-slate-300">
                    {row.invoice}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="date" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm [color-scheme:dark]" 
                        value={row.date} 
                        onChange={(e) => handleRowChange(row.id, "date", e.target.value)} 
                      />
                    ) : (
                      formatDateToDdMmmYyyy(row.date)
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    {isEditing ? (
                      <SearchableSelect 
                        options={vendorOnlySuppliers} 
                        value={row.supplierName} 
                        onChange={(val) => handleRowChange(row.id, "supplierName", val)} 
                        placeholder="Supplier Name"
                        disabled={row.sourceTable === 'sales_invoices'}
                      />
                    ) : (
                      row.supplierName
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm" 
                        value={row.cost} 
                        onChange={(e) => handleRowChange(row.id, "cost", e.target.value)} 
                      />
                    ) : (
                      `৳${Number(row.cost).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    )}
                  </TableCell>
                  <TableCell className="text-green-500 font-medium">
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm" 
                        value={row.paid} 
                        onChange={(e) => handleRowChange(row.id, "paid", e.target.value)} 
                      />
                    ) : (
                      `৳${Number(row.paid).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    )}
                  </TableCell>
                  <TableCell className={`font-bold ${row.balance > 0 ? "text-red-400" : row.balance < 0 ? "text-green-400" : "text-gray-400"}`}>
                    ৳{Number(row.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="text-gray-300">
                    {isEditing ? (
                      <input 
                        type="text" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm" 
                        value={row.note || ""} 
                        onChange={(e) => handleRowChange(row.id, "note", e.target.value)} 
                        placeholder="Add note..."
                      />
                    ) : (
                      row.note || "-"
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={isEditing ? 9 : 8} className="text-center py-6 text-gray-500 font-medium">
                  No records found matching the active criteria.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* MAKE PAYMENT MODAL */}
      <Dialog open={isMakePaymentOpen} onOpenChange={setIsMakePaymentOpen}>
        <DialogContent className="bg-[#18181b] border border-gray-800 text-white sm:max-w-md">
          <form onSubmit={handlePaymentSubmit}>
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Make Payment to Supplier</DialogTitle>
            </DialogHeader>
            
            <div className="flex flex-col gap-4 py-6">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-400 font-semibold uppercase">Payment Date</label>
                <input 
                  type="date" 
                  className="w-full p-2.5 text-sm bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:border-blue-500 text-white [color-scheme:dark] transition-colors"
                  value={paymentForm.date}
                  onChange={(e) => setPaymentForm({...paymentForm, date: e.target.value})}
                  required
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-400 font-semibold uppercase">Supplier Name</label>
                <SearchableSelect 
                  options={vendorOnlySuppliers}
                  value={paymentForm.supplierName}
                  onChange={(val) => setPaymentForm({...paymentForm, supplierName: val})}
                  placeholder="Enter or select supplier..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-400 font-semibold uppercase">Payment Amount (৳)</label>
                <input 
                  type="number" 
                  className="w-full p-2.5 text-sm bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:border-blue-500 text-white transition-colors"
                  placeholder="e.g. 5000" 
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                  min="1"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-400 font-semibold uppercase">Note / Remarks</label>
                <input 
                  type="text" 
                  className="w-full p-2.5 text-sm bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:border-blue-500 text-white transition-colors"
                  placeholder="Enter transaction details..." 
                  value={paymentForm.note}
                  onChange={(e) => setPaymentForm({...paymentForm, note: e.target.value})}
                />
              </div>
            </div>

            <DialogFooter className="flex gap-2 sm:justify-end">
              <Button 
                type="button" 
                onClick={() => setIsMakePaymentOpen(false)}
                className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-md transition-colors"
                disabled={!paymentForm.supplierName}
              >
                Save Payment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}