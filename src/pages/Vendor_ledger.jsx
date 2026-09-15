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
      option.label.toLowerCase().includes(query) || 
      (typeof option.value === 'string' && option.value.toLowerCase().includes(query))
    );
  }, [options, value]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={`relative w-full min-w-[140px] ${disabled ? 'opacity-60 pointer-events-none' : ''}`} ref={dropdownRef}>
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder={placeholder}
          className="w-full px-3 py-1.5 pr-6 text-sm rounded bg-[#27272a] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
          value={isOpen ? (value || "") : (selectedOption ? selectedOption.label : "")}
          onFocus={() => !disabled && setIsOpen(true)}
          onChange={(e) => {
            if (disabled) return;
            onChange(e.target.value);
            setIsOpen(true);
          }}
          disabled={disabled}
        />
        {selectedOption && !disabled && (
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
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [dateSortOrder, setDateSortOrder] = useState('desc');
  
  // Modal states
  const [isMakePaymentOpen, setIsMakePaymentOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    date: new Date().toISOString().split('T')[0],
    supplierId: "",
    amount: "",
    method: "",
    note: ""
  });

  const [searchParams, setSearchParams] = useState({ supplierId: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ supplierId: "", from: "", to: "" });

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
      // 1. Fetch exact suppliers to map properly via ID
      const { data: supData, error: supErr } = await supabase.from('suppliers').select('id, name');
      if (supErr) throw supErr;
      const formattedSuppliers = (supData || []).map(s => ({ value: s.id, label: s.name }));
      setSuppliersList(formattedSuppliers);

      // 2. Fetch payment method options dynamically from dropdown_options table
      const { data: dropData, error: dropErr } = await supabase
        .from('dropdown_options')
        .select('dropdown_value')
        .eq('dropdown_category', 'payment_method');
      
      if (dropErr) throw dropErr;

      const methods = (dropData || []).map(d => ({ 
        value: d.dropdown_value, 
        label: d.dropdown_value 
      }));
      setPaymentMethods(methods);

      // 3. MAIN INTEGRATION: Fetch view_business_ledger restricted strictly to vendors
      const { data: ledgerData, error: ledgerErr } = await supabase
        .from('view_business_ledger')
        .select('*')
        .eq('source_table', 'vendor_invoices');
      if (ledgerErr) throw ledgerErr;

      // 4. Fetch Invoices and link with Purchase Items for detailed auto-notes & supplier IDs
      const { data: invData, error: invErr } = await supabase
        .from('vendor_invoices')
        .select(`
          id, supplier_id,
          vendor_purchase_items(qty_unit, products(item_name))
        `);
      if (invErr) throw invErr;

      // 5. Fetch Vendor Payments
      const { data: payData, error: payErr } = await supabase
        .from('vendor_payments')
        .select(`
          id, date, paid_amount, notes, supplier_id,
          suppliers(name)
        `);
      if (payErr) throw payErr;

      // Map Invoice records
      const invoiceRows = (ledgerData || []).map(ledgerRow => {
        const invDetails = invData?.find(inv => inv.id === ledgerRow.record_id);
        
        const itemsList = invDetails?.vendor_purchase_items
          ?.map(pi => `${pi.products?.item_name || 'Item'} (x${pi.qty_unit})`)
          .join(', ');

        return {
          id: ledgerRow.record_id,
          sourceTable: ledgerRow.source_table,
          invoice: ledgerRow["Invoice Number"] || `INV-${ledgerRow.record_id.substring(0, 5)}`,
          date: ledgerRow["Date"],
          supplierId: invDetails?.supplier_id,
          supplierName: ledgerRow["Party"] || "Unknown",
          cost: Number(ledgerRow["Cost"] || 0),
          paid: Number(ledgerRow["Paid"] || 0),
          balance: Number(ledgerRow["Balance"] || 0),
          note: itemsList ? `Purchased: ${itemsList}` : ledgerRow["Note"] || "Vendor Invoice",
        };
      });

      // Map Payment records
      const paymentRows = (payData || []).map(pay => ({
        id: pay.id,
        sourceTable: 'vendor_payments',
        invoice: `PAY-${pay.id.substring(0, 5)}`,
        date: pay.date,
        supplierId: pay.supplier_id,
        supplierName: pay.suppliers?.name || "Unknown",
        cost: 0,
        paid: Number(pay.paid_amount || 0),
        balance: -Number(pay.paid_amount || 0),
        note: pay.notes || "Vendor Payment",
      }));

      // Combine and sort descending by date
      const combined = [...invoiceRows, ...paymentRows].sort((a, b) => new Date(b.date) - new Date(a.date));
      setData(combined);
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
          
          if (field === "supplierId") {
            const selectedSupplier = suppliersList.find(s => s.value === value);
            if (selectedSupplier) {
              updatedRow.supplierName = selectedSupplier.label;
            }
          }
          
          if (["cost", "paid"].includes(field)) {
            const cost = parseFloat(updatedRow.cost) || 0;
            const paid = parseFloat(updatedRow.paid) || 0;
            updatedRow.balance = row.sourceTable === 'vendor_invoices' ? (cost - paid) : -paid; 
          }
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleRemoveRow = async (row) => {
    if (!window.confirm(`Are you sure you want to delete this ${row.sourceTable === 'vendor_invoices' ? 'Invoice' : 'Payment'} entry?`)) return;

    try {
      if (row.sourceTable === 'vendor_invoices') {
        await supabase.from('vendor_invoices').delete().eq('id', row.id);
      } else if (row.sourceTable === 'vendor_payments') {
        await supabase.from('vendor_payments').delete().eq('id', row.id);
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
        if (row.sourceTable === 'vendor_invoices') {
          return supabase
            .from('vendor_invoices')
            .update({
              date: row.date,
              supplier_id: row.supplierId,
              grand_total: row.cost,
              amount_paid: row.paid,
              balance_owed: row.balance
            })
            .eq('id', row.id);
        } else if (row.sourceTable === 'vendor_payments') {
          return supabase
            .from('vendor_payments')
            .update({
              date: row.date,
              supplier_id: row.supplierId,
              paid_amount: row.paid,
              notes: row.note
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
      const finalNote = paymentForm.method 
        ? `[${paymentForm.method}] ${paymentForm.note}`.trim() 
        : paymentForm.note;

      const newEntry = {
        date: paymentForm.date,
        supplier_id: paymentForm.supplierId,
        paid_amount: Number(paymentForm.amount),
        notes: finalNote
      };
      
      const { error } = await supabase.from('vendor_payments').insert([newEntry]);
      if (error) throw error;
      
      setIsMakePaymentOpen(false);
      setPaymentForm({
        date: new Date().toISOString().split('T')[0],
        supplierId: "",
        amount: "",
        method: "",
        note: ""
      });
      fetchDatabase();
    } catch (err) {
      console.error("Payment submission failed:", err);
      alert("Failed to save payment.");
    }
  };

  const filteredData = useMemo(() => {
    const filtered = data.filter((item) => {
      let matchSupplier = true;
      let matchFrom = true;
      let matchTo = true;

      if (activeSearch.supplierId) matchSupplier = item.supplierId === activeSearch.supplierId;
      if (activeSearch.from) matchFrom = new Date(item.date) >= new Date(activeSearch.from);
      if (activeSearch.to) matchTo = new Date(item.date) <= new Date(activeSearch.to);

      return matchSupplier && matchFrom && matchTo;
    });

    return filtered.sort((a, b) => {
        const dateA = new Date(a.date || 0).getTime() || 0;
        const dateB = new Date(b.date || 0).getTime() || 0;
        return dateSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [data, activeSearch, dateSortOrder]);

  const summary = useMemo(() => {
    return filteredData.reduce(
      (acc, row) => {
        acc.supplierCost += row.cost;
        acc.supplierPaid += row.paid;
        acc.supplierBalance += row.balance;
        return acc;
      },
      { supplierCost: 0, supplierPaid: 0, supplierBalance: 0 }
    );
  }, [filteredData]);

  return (
    <div className="space-y-4 max-w-[98%] mx-auto pb-10">
      
      {/* HEADER & ACTIONS */}
      <div className="flex items-center justify-between max-w-[98%] mx-auto">
        <div className="flex flex-col text-white">
          <span className="text-xl font-bold">Supplier / Vendor Ledger</span>
          <span className="text-sm font-normal text-gray-400 select-none">
            Updated: {lastUpdated}
          </span>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-1">
          <div className="flex flex-col sm:flex-row gap-2 justify-end items-end sm:items-center w-full">
            
            <div className="flex gap-2">
              <AnimatedIconButton 
                icon={SyncIcon} 
                title="Sync Database"
                animationClass="anim-spin-once"
                className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                onClick={fetchDatabase}

              />
              
              <AnimatedIconButton 
                icon={PaymentIcon} 
                title="Make Payment"
                variant="default"
                className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white"
                animationClass="anim-pop"
                animationDuration={300}
                onClick={() => setIsMakePaymentOpen(true)}
              />
            </div>
            

            <AnimatedIconButton 
              icon={isEditing ? SaveIcon : EditIcon} 
              title={isEditing ? "Save Cycle Data" : "Edit Cycle Data"}
              variant="default"
              className={
                isEditing 
                  ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
                  : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"
              }
              animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
              animationDuration={isEditing ? 300 : 400}
              onClick={() => {
                if (isEditing) handleSave();
                else setIsEditing(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* SUMMARY KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-[#18181b] border-l-4 border-l-rose-500 border border-gray-800 rounded-lg p-4 text-white shadow">
          <div className="text-xs text-gray-400 font-semibold uppercase">Total Invoiced (Cost)</div>
          <div className="text-xl font-bold text-rose-400 mt-1">
            ৳{summary.supplierCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-[#18181b] border-l-4 border-l-green-500 border border-gray-800 rounded-lg p-4 text-white shadow">
          <div className="text-xs text-gray-400 font-semibold uppercase">Total Paid</div>
          <div className="text-xl font-bold text-green-400 mt-1">
            ৳{summary.supplierPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-[#18181b] border-l-4 border-l-amber-500 border border-gray-800 rounded-lg p-4 text-white shadow">
          <div className="text-xs text-gray-400 font-semibold uppercase">Pending Payables</div>
          <div className="text-xl font-bold text-amber-400 mt-1">
            ৳{summary.supplierBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>
      
      {/* SEARCH CARD */}
      <Card className="w-full bg-[#18181b] border border-gray-800 text-gray-100 shadow-md overflow-visible rounded-xl">
        <CardContent className="p-3 items-center">
          <div className="grid grid-cols-1 md:flex md:flex-row gap-3 items-end w-full">
            
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                Supplier Name
              </label>
              <SearchableSelect 
                options={suppliersList}
                value={searchParams.supplierId}
                onChange={(val) => setSearchParams((prev) => ({ ...prev, supplierId: val }))}
                placeholder="Search vendor..."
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

            <div className="flex  items-center justify-end">
              <AnimatedIconButton 
                icon={SearchIcon} 
                title="Search"
                className="bg-blue-600 hover:bg-blue-500 text-white"
                onClick={() => setActiveSearch(searchParams)}
                size="icon"
              />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* DATA TABLE */}
      <div className="overflow-x-auto rounded-md border border-gray-800 shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              {isEditing && <TableHead className="w-[50px] text-center">Action</TableHead>}
              <TableHead>Invoice / Ref #</TableHead>
              <TableHead 
                onClick={() => setDateSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} 
                className="cursor-pointer hover:bg-muted/80 select-none"
              >
                Date {dateSortOrder === 'asc' ? '↑' : '↓'}
              </TableHead>
              <TableHead>Supplier Name</TableHead>
              <TableHead>Cost (৳)</TableHead>
              <TableHead>Paid (৳)</TableHead>
              <TableHead>Balance (৳)</TableHead>
              <TableHead>Note / Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length > 0 ? (
              filteredData.map((row) => (
                <TableRow key={`${row.sourceTable}-${row.id}`}>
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
                        options={suppliersList} 
                        value={row.supplierId} 
                        onChange={(val) => handleRowChange(row.id, "supplierId", val)} 
                        placeholder="Select Supplier"
                      />
                    ) : (
                      row.supplierName
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm disabled:opacity-50" 
                        value={row.cost} 
                        onChange={(e) => handleRowChange(row.id, "cost", e.target.value)} 
                        disabled={row.sourceTable === 'vendor_payments'}
                      />
                    ) : (
                      row.cost > 0 ? `৳${Number(row.cost).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : "-"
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
                      row.paid > 0 ? `৳${Number(row.paid).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : "-"
                    )}
                  </TableCell>
                  <TableCell className={`font-bold ${row.balance > 0 ? "text-red-400" : row.balance < 0 ? "text-green-400" : "text-gray-400"}`}>
                    ৳{Number(row.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="text-gray-300 max-w-[250px] truncate" title={row.note}>
                    {isEditing ? (
                      <input 
                        type="text" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm" 
                        value={row.note || ""} 
                        onChange={(e) => handleRowChange(row.id, "note", e.target.value)} 
                        placeholder="Add note..."
                        disabled={row.sourceTable === 'vendor_invoices'}
                      />
                    ) : (
                      row.note || "-"
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={isEditing ? 8 : 7} className="text-center py-6 text-gray-500 font-medium">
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
                <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">Payment Date<span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  className="w-full p-2.5 text-sm bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:border-blue-500 text-white [color-scheme:dark] transition-colors"
                  value={paymentForm.date}
                  onChange={(e) => setPaymentForm({...paymentForm, date: e.target.value})}
                  required
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">Supplier Name<span className="text-red-500">*</span></label>
                <SearchableSelect 
                  options={suppliersList}
                  value={paymentForm.supplierId}
                  onChange={(val) => setPaymentForm({...paymentForm, supplierId: val})}
                  placeholder="Enter or select supplier..."
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">Payment Amount (৳)<span className="text-red-500">*</span></label>
                <input 
                  type="number" 
                  step="0.001"
                  min="0"
                  className="w-full p-2.5 text-sm bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:border-blue-500 text-white transition-colors"
                  placeholder="e.g. 5000.500" 
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">Payment Method<span className="text-red-500">*</span></label>
                <SearchableSelect 
                  options={paymentMethods}
                  value={paymentForm.method}
                  onChange={(val) => setPaymentForm({...paymentForm, method: val})}
                  placeholder="Select payment method..."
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
                className="bg-cancelBtn hover:bg-cancelHoverBtn text-white border-0"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-okBtn hover:bg-okHoverBtn text-white"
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