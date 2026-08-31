import React, { useState, useEffect, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button"; // Adjusted to standard shadcn ui import
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { createPortal } from "react-dom";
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

// ==========================================
// DUMMY INITIAL DATA
// ==========================================
const initialDummyData = [
  {
    id: "VL-001",
    date: "2026-08-01",
    supplier: "Rahim Poultry Feeds",
    cost: 50000,
    paid: 20000,
    balance: 30000,
    note: "Initial feed purchase",
  },
  {
    id: "VL-002",
    date: "2026-08-15",
    supplier: "Karim Meds & Supplies",
    cost: 15000,
    paid: 15000,
    balance: 0,
    note: "Vaccine and medicine stock",
  },
  {
    id: "VL-003",
    date: "2026-08-20",
    supplier: "Rahim Poultry Feeds",
    cost: 25000,
    paid: 10000,
    balance: 15000,
    note: "Restock layer feed",
  }
];

// ==========================================
// SEARCHABLE DROPDOWN COMPONENT (PORTAL VERSION)
// ==========================================
function SearchableSelect({ options, value, onChange, placeholder = "Select or search..." }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownStyles, setDropdownStyles] = useState({});
  const inputRef = useRef(null);

  // 1. Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Ignore clicks inside the input box
      if (inputRef.current && inputRef.current.contains(event.target)) return;
      // Ignore clicks inside the floating portal menu
      if (event.target.closest('.searchable-dropdown-portal')) return;
      
      setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 2. Close on scroll (Keeps the menu from detaching if the user scrolls the table/page)
  useEffect(() => {
    if (!isOpen) return;
    const handleScroll = (e) => {
      // Do not close if they are scrolling the dropdown menu itself
      if (e.target.closest('.searchable-dropdown-portal')) return;
      setIsOpen(false);
    };
    
    // capture: true ensures we catch scroll events from the table wrapper, not just the window
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [isOpen]);

  // 3. Calculate exact screen coordinates to position the Portal
  const openDropdown = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownStyles({
        position: 'fixed',
        top: `${rect.bottom + 4}px`, // 4px padding below the input
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        zIndex: 99999, // Guarantees it floats over absolutely everything
      });
      setIsOpen(true);
    }
  };

  const filteredOptions = useMemo(() => {
    const query = (value || "").toLowerCase();
    return options.filter((option) =>
      option.toLowerCase().includes(query)
    );
  }, [options, value]);

  return (
    <div className="relative w-full min-w-[140px]">
      <div className="relative flex items-center" ref={inputRef}>
        <input
          type="text"
          placeholder={placeholder}
          className="w-full px-2 py-1 pr-6 text-sm rounded bg-[#27272a] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
          value={value || ""}
          onFocus={openDropdown}
          onClick={openDropdown}
          onChange={(e) => {
            onChange(e.target.value);
            openDropdown(); // Re-calculate position if typing alters layout
          }}
        />
        {value && (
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

      {/* 4. Render the dropdown menu via Portal directly into the document body */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="searchable-dropdown-portal max-h-40 overflow-y-auto bg-[#18181b] border border-gray-700 rounded-md shadow-xl py-1"
          style={dropdownStyles}
        >
          <div
            className="px-3 py-1.5 text-xs text-blue-400 hover:bg-[#27272a] cursor-pointer font-medium"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            -- Clear --
          </div>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, idx) => (
              <div
                key={idx}
                className="px-3 py-1.5 text-sm text-gray-200 hover:bg-blue-600 hover:text-white cursor-pointer transition-colors"
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
              >
                {option}
              </div>
            ))
          ) : (
            <div className="px-3 py-1.5 text-xs text-gray-500">No matching record</div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function VendorLedgers() {
  const [data, setData] = useState([]);
  const [draftData, setDraftData] = useState([]); // Mutable state for edit mode
  const [lastUpdated, setLastUpdated] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  
  // Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    date: new Date().toISOString().split('T')[0],
    supplier: "",
    amount: "",
    remarks: ""
  });

  // Search input state vs active filter state
  const [searchParams, setSearchParams] = useState({ supplier: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ supplier: "", from: "", to: "" });

  // 1. Fetch & Initialize Data
  const fetchData = async () => {
    // SUPABASE INTEGRATION POINT: const { data, error } = await supabase.from('vendor_ledgers').select('*');
    setData(initialDummyData);
    handleUpdateDate();
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 2. Format Sync Date & Time
  const handleUpdateDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = today.toLocaleString('en-US', { month: 'short' });
    const year = today.getFullYear();
    const time = today.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    setLastUpdated(`${day}-${month}-${year} ${time}`);
  };

  const handleSync = async () => {
    console.log("Syncing database with Supabase...");
    // SUPABASE INTEGRATION POINT: await fetchData(); 
    handleUpdateDate();
  };

  // 3. Extrapolate dynamic searchable dropdown data
  const uniqueSuppliers = useMemo(() => {
    const names = data.map((d) => d.supplier).filter(Boolean);
    return Array.from(new Set(names));
  }, [data]);

  // 4. Handle Edit mode calculation and toggle
  const handleToggleEditSave = async () => {
    if (isEditing) {
      // Save changes
      setData(draftData);
      console.log("Saving records to DB...", draftData);
      // SUPABASE INTEGRATION POINT: await supabase.from('vendor_ledgers').upsert(draftData);
    } else {
      // Enter edit mode
      setDraftData(JSON.parse(JSON.stringify(data)));
    }
    setIsEditing(!isEditing);
  };

  const handleDraftChange = (id, field, value) => {
    let parsedValue = value;
    if (field === "paid" || field === "cost") {
      parsedValue = value === "" ? "" : Number(value);
    }

    setDraftData((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          const updatedRow = { ...row, [field]: parsedValue };
          // Auto-calculate Balance (Cost - Paid)
          if (field === "paid" || field === "cost") {
            const cost = Number(updatedRow.cost) || 0;
            const paid = Number(updatedRow.paid) || 0;
            updatedRow.balance = cost - paid;
          }
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleRemoveRow = (id) => {
    const confirmed = window.confirm("Are you sure you want to remove this ledger entry?");
    if (!confirmed) return;
    // SUPABASE INTEGRATION POINT: await supabase.from('vendor_ledgers').delete().eq('id', id);
    setDraftData((prev) => prev.filter((row) => row.id !== id));
  };

  // 5. Payment Modal Handlers
  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    
    // Construct new ledger entry from payment modal
    const newEntry = {
      id: `VL-${Date.now().toString().slice(-4)}`, // Dummy ID generation
      date: paymentForm.date,
      supplier: paymentForm.supplier,
      cost: 0, // It's a payment, so cost is 0
      paid: Number(paymentForm.amount),
      balance: 0 - Number(paymentForm.amount), 
      note: paymentForm.remarks
    };

    const updatedData = [...data, newEntry];
    setData(updatedData);
    
    // SUPABASE INTEGRATION POINT: await supabase.from('vendor_ledgers').insert([newEntry]);

    console.log("New payment saved:", newEntry);
    setIsPaymentModalOpen(false);
    setPaymentForm({ date: new Date().toISOString().split('T')[0], supplier: "", amount: "", remarks: "" });
  };

  const handleSearchSubmit = () => {
    setActiveSearch(searchParams);
  };

  // 6. Active Filtering
  const activeData = isEditing ? draftData : data;
  const filteredData = useMemo(() => {
    return activeData.filter((item) => {
      let matchSupplier = true;
      let matchFrom = true;
      let matchTo = true;

      if (activeSearch.supplier) {
        matchSupplier = item.supplier === activeSearch.supplier;
      }
      if (activeSearch.from) {
        matchFrom = new Date(item.date) >= new Date(activeSearch.from);
      }
      if (activeSearch.to) {
        matchTo = new Date(item.date) <= new Date(activeSearch.to);
      }

      return matchSupplier && matchFrom && matchTo;
    });
  }, [activeData, activeSearch]);

  return (
    <div className="min-h-screen font-sans">
      <div className="space-y-6 max-w-[98%] mx-auto pb-10">
        
        {/* Header Controls */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col text-xl font-bold text-white">
            <span className="text-2xl tracking-tight">Vendor Ledgers</span>
            <span className="text-sm font-normal text-gray-400 select-none mt-0.5">
                Updated: {lastUpdated}
            </span>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-1">
            <div className="flex flex-row sm:flex-row gap-1">
                            {/* Sync */}
              <AnimatedIconButton 
                icon={SyncIcon} 
                title="Sync Database"
                animationClass="anim-spin-once"
                className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                onClick={handleSync}
              />
              
              <AnimatedIconButton 
                icon={PaymentIcon} 
                title="Make Payment"
                variant="default"
                className="bg-indigo-600 hover:bg-indigo-500 text-white p-"
                animationClass="anim-pop"
                animationDuration={300}
                onClick={() => setIsPaymentModalOpen(true)}
              />
            </div>            

            <div className="flex justify-end items-center w-full">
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
                onClick={handleToggleEditSave}
              />
            </div>
          </div>
        </div>

        {/* Search / Filter Card */}
        <Card className="w-full bg-[#18181b] border-gray-800 text-gray-100 shadow-lg p-2">
          <CardContent className="flex flex-col md:flex-row gap-6 p-0 items-end w-full">
            <div className="flex flex-col flex-1 w-full">
              <label htmlFor="search-category" className="text-xs text-gray-400 mb-1.5 font-medium">Supplier</label>
              <select 
                id="search-category" 
                className="px-3 py-1 text-sm rounded-md bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
                value={searchParams.supplier}
                onChange={(e) => setSearchParams(prev => ({...prev, supplier: e.target.value}))}
              >
                <option value="">All Suppliers</option>
                {uniqueSuppliers.map(sup => (
                  <option key={sup} value={sup}>{sup}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col flex-1 w-full">
              <label htmlFor="search-from" className="text-xs text-gray-400 mb-1.5 font-medium">From</label>
              <input 
                id="search-from"
                className="px-3 py-1 text-sm rounded-md bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:border-blue-500 [color-scheme:dark] w-full" 
                type="date" 
                value={searchParams.from}
                onChange={(e) => setSearchParams(prev => ({...prev, from: e.target.value}))}
              />
            </div>
          
            <div className="flex flex-col flex-1 w-full">
              <label htmlFor="search-to" className="text-xs text-gray-400 mb-1.5 font-medium">To</label>
              <input 
                id="search-to"
                className="px-3 py-1 text-sm rounded-md bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:border-blue-500 [color-scheme:dark] w-full" 
                type="date" 
                value={searchParams.to}
                onChange={(e) => setSearchParams(prev => ({...prev, to: e.target.value}))}
              />
            </div>
          
            <div className="flex w-full md:w-auto justify-end">
              
              <AnimatedIconButton 
                icon={SearchIcon} 
                title="Search"
                variant="default"
                className="bg-searchBtn hover:bg-searchHoverBtn text-black"
                size="icon"
                animationClass="anim-pop"
                animationDuration={300}
                onClick={handleSearchSubmit}
                aria-label="Search"
              />
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <div className="rounded-lg border border-gray-800 overflow-x-auto bg-[#18181b]">
          <Table className="w-full text-sm whitespace-nowrap">
            <TableHeader className="bg-muted rounded-md">
              <TableRow>
                {isEditing && <TableHead className="w-[50px] text-center text-red-400">Action</TableHead>}
                <TableHead className="text-gray-300 font-medium">Date</TableHead>
                <TableHead className="text-gray-300 font-medium bg-blue-950/30">Supplier</TableHead>
                <TableHead className="text-gray-300 font-medium">Cost</TableHead>
                <TableHead className="text-gray-300 font-medium bg-blue-950/30">Paid</TableHead>
                <TableHead className="text-gray-300 font-medium">Balance</TableHead>
                <TableHead className="text-gray-300 font-medium bg-blue-950/30">Note</TableHead>
              </TableRow>
            </TableHeader>
            
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((row) => (
                  <TableRow key={row.id} className="border-b border-gray-800 hover:bg-[#27272a]/50 transition-colors">
                    
                    {/* Delete Column (Edit Mode Only) */}
                    {isEditing && (
                      <TableCell className="w-[50px] text-center">
                        <AnimatedIconButton
                          icon={RemoveIcon}
                          title="Remove Entry"
                          variant="secondary"
                          className="!bg-red-600 hover:!bg-red-500 text-white h-7 w-7 p-0 flex items-center justify-center rounded mx-auto"
                          size="icon"
                          animationClass="anim-shake"
                          animationDuration={300}
                          onClick={() => handleRemoveRow(row.id)}
                          aria-label="Remove Entry"
                        />
                      </TableCell>
                    )}

                    <TableCell className="font-mono text-xs text-gray-400">{row.date}</TableCell>
                    
                    {/* Editable Supplier (Dropdown) */}
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? (
                        <SearchableSelect 
                          options={uniqueSuppliers}
                          value={row.supplier}
                          onChange={(val) => handleDraftChange(row.id, 'supplier', val)}
                        />
                      ) : (
                        <span className="font-medium text-gray-200">{row.supplier}</span>
                      )}
                    </TableCell>

                    <TableCell>৳ {Number(row.cost).toLocaleString()}</TableCell>

                    {/* Editable Paid */}
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? (
                        <input 
                          type="number"
                          value={row.paid}
                          onChange={(e) => handleDraftChange(row.id, 'paid', e.target.value)}
                          className="w-28 px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700 text-white focus:outline-none focus:border-blue-500"
                        />
                      ) : (
                        <span className="text-green-400 font-semibold">৳ {Number(row.paid).toLocaleString()}</span>
                      )}
                    </TableCell>

                    <TableCell className={`font-semibold ${row.balance > 0 ? "text-red-400" : row.balance < 0 ? "text-green-400" : "text-gray-300"}`}>
                      ৳ {Number(row.balance).toLocaleString()}
                    </TableCell>

                    {/* Editable Note */}
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? (
                        <input 
                          type="text"
                          value={row.note || ""}
                          placeholder="Add note..."
                          onChange={(e) => handleDraftChange(row.id, 'note', e.target.value)}
                          className="w-full min-w-[150px] px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700 text-white focus:outline-none focus:border-blue-500"
                        />
                      ) : (
                        <span className="text-gray-400 italic text-xs">{row.note || "--"}</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={isEditing ? 7 : 6} className="text-center py-10 text-gray-500">
                    No ledger records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Payment Modal / Dialog */}
        <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
          <DialogContent className="bg-[#18181b] border border-gray-800 text-white sm:max-w-md">
            <form onSubmit={handlePaymentSubmit}>
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold">Make Payment to Supplier</DialogTitle>
              </DialogHeader>
              
              <div className="flex flex-col gap-4 py-6">
                
                {/* Date Input */}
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
                
                {/* Supplier Name Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Supplier Name</label>
                  <input 
                    type="text" 
                    list="modal-supplier-options" 
                    className="w-full p-2.5 text-sm bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:border-blue-500 text-white transition-colors"
                    placeholder="Enter or select supplier..." 
                    value={paymentForm.supplier}
                    onChange={(e) => setPaymentForm({...paymentForm, supplier: e.target.value})}
                    autoComplete="off"
                    required
                  />
                  <datalist id="modal-supplier-options">
                    {uniqueSuppliers.map(sup => (
                      <option key={sup} value={sup} />
                    ))}
                  </datalist>
                </div>

                {/* Amount */}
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

                {/* Remarks */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Note / Remarks</label>
                  <input 
                    type="text" 
                    className="w-full p-2.5 text-sm bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:border-blue-500 text-white transition-colors"
                    placeholder="Enter transaction details..." 
                    value={paymentForm.remarks}
                    onChange={(e) => setPaymentForm({...paymentForm, remarks: e.target.value})}
                  />
                </div>
              </div>

              <DialogFooter className="flex gap-2 sm:justify-end">
                <Button 
                  type="button" 
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-md transition-colors"
                >
                  Save Payment
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        
      </div>
    </div>
  );
}