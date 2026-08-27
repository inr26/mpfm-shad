import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { Button } from "@base-ui/react";
import { 
  SyncIcon, 
  AddIcon, 
  CreateIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  UpdateIcon,
  SearchIcon,
  GoToIcon,
  ChevronRightIcon,
  ChevronDownIcon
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
  CardFooter,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

// ==========================================
// DUMMY INITIAL DATA (Derived from 4152.csv)
// ==========================================
const initialDummyData = [
  {
    id: "1",
    invoice: "1101",
    date: "2025-09-12",
    farmerName: "Tarek",
    itemName: "Pulmocare 100ml Sol.",
    quantity: 1,
    rate: 450.00,
    subtotal: 450.00,
    discount: 0,
    total: 450.00,
    payment: 450.00,
    balance: 0.00,
    category: "Medicine",
    wholesaleRate: "৳399.60",
    totalInvestment: "৳399.60",
  },
  {
    id: "2",
    invoice: "1001",
    date: "2025-11-06",
    farmerName: "Jobayer Ahmed Rana",
    itemName: "Nephrocare Liquid 500ml",
    quantity: 1,
    rate: 1220.00,
    subtotal: 1220.00,
    discount: 0,
    total: 1220.00,
    payment: 0,
    balance: 1220.00,
    category: "Medicine",
    wholesaleRate: "৳1,170.00",
    totalInvestment: "৳1,170.00",
  },
  {
    id: "3",
    invoice: "1002",
    date: "2025-11-06",
    farmerName: "Jobayer Ahmed Rana",
    itemName: "Renamox 30% Powder 100gm",
    quantity: 1,
    rate: 230.00,
    subtotal: 230.00,
    discount: 0,
    total: 230.00,
    payment: 0,
    balance: 230.00,
    category: "Medicine",
    wholesaleRate: "৳198.65",
    totalInvestment: "৳198.65",
  },
  {
    id: "4",
    invoice: "1004",
    date: "2025-11-09",
    farmerName: "Jobayer Ahmed Rana",
    itemName: "Doxivet Pow 100gm",
    quantity: 4,
    rate: 180.00,
    subtotal: 720.00,
    discount: 0,
    total: 1270.00,
    payment: 0,
    balance: 1270.00,
    category: "Medicine",
    wholesaleRate: "৳149.93",
    totalInvestment: "৳599.72",
  },
  {
    id: "5",
    invoice: "1004",
    date: "2025-11-09",
    farmerName: "Jobayer Ahmed Rana",
    itemName: "Restoliv 500ml",
    quantity: 1,
    rate: 550.00,
    subtotal: 550.00,
    discount: 0,
    total: 550.00, // Derived based on standard calculation
    payment: 0,
    balance: 550.00,
    category: "Medicine",
    wholesaleRate: "৳500.00",
    totalInvestment: "৳500.00",
  },
  {
    id: "6",
    invoice: "1003",
    date: "2025-11-09",
    farmerName: "Jobayer Ahmed Rana",
    itemName: "Vaccine",
    quantity: 1,
    rate: 400.00,
    subtotal: 400.00,
    discount: 0,
    total: 400.00,
    payment: 0,
    balance: 400.00,
    category: "Medicine",
    wholesaleRate: "৳1,000.00",
    totalInvestment: "৳1,000.00",
  },
  {
    id: "7",
    invoice: "1102",
    date: "2025-09-13",
    farmerName: "Shahjahan",
    itemName: "Doxivet Pow 100gm",
    quantity: 4,
    rate: 180.00,
    subtotal: 720.00,
    discount: 0,
    total: 720.00,
    payment: 0,
    balance: 720.00,
    category: "Medicine",
    wholesaleRate: "৳149.93",
    totalInvestment: "৳599.72",
  },
  {
    id: "8",
    invoice: "1104",
    date: "2025-09-13",
    farmerName: "Tarek",
    itemName: "Urinex 500ml Sol.",
    quantity: 1,
    rate: 1250.00,
    subtotal: 1250.00,
    discount: 0,
    total: 1250.00,
    payment: 1250.00,
    balance: 0.00,
    category: "Medicine",
    wholesaleRate: "৳1,100.00",
    totalInvestment: "৳1,100.00",
  },
  {
    id: "9",
    invoice: "1105",
    date: "2025-09-15",
    farmerName: "Saikat Mia",
    itemName: "Broiler Chicks",
    quantity: 600,
    rate: 57.00,
    subtotal: 34200.00,
    discount: 0,
    total: 37110.00,
    payment: 0,
    balance: 37110.00,
    category: "Chicks",
    wholesaleRate: "৳45.00",
    totalInvestment: "৳27,000.00",
  }
];


// ==========================================
// Make Payment Modal
// ==========================================

function PaymentFarmer () {
  return (
    <div>
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
            <form onSubmit={handleSaveNewExpense}>
                <DialogHeader>
                    <DialogTitle>Make Payment to Farmer</DialogTitle>
                </DialogHeader>
                <DialogDescription className="flex flex-col gap-4 py-4 text-foreground">
                    <input 
                        type="date" 
                        name="date" 
                        className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                        value={newExpense.date} 
                        onChange={handleModalInputChange} 
                    />
                    
                    <input 
                        type="text" 
                        name="farmerName" 
                        list="farmer-options" 
                        className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                        placeholder="Farmer's Name" 
                        value={newExpense.farmerName} 
                        onChange={handleModalInputChange} 
                        autoComplete="off"
                    />
                    <datalist id="farmer-options">
                        {farmers.map((farmer, index) => (
                            <option key={index} value={farmer} />
                        ))}
                    </datalist>

                    <input 
                        type="text" 
                        name="category" 
                        list="category-options" 
                        className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                        placeholder="Cycle ID" 
                        value={newExpense.category} 
                        onChange={handleModalInputChange} 
                        autoComplete="off"
                    />
                    <datalist id="category-options">
                        {categories.map((category, index) => (
                            <option key={index} value={category} />
                        ))}
                    </datalist>

                    <input 
                        type="number" 
                        name="amount" 
                        className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                        placeholder="Expense Amount (৳)" 
                        value={newExpense.amount} 
                        onChange={handleModalInputChange} 
                        required
                    />
                    <input 
                        type="text" 
                        name="remarks" 
                        className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                        placeholder="Remarks" 
                        value={newExpense.remarks} 
                        onChange={handleModalInputChange} 
                    />
                </DialogDescription>
                <DialogFooter>
                    <Button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        variant="default"
                        className="bg-cancelBtn hover:bg-cancelHoverBtn text-white border-0"
                    >
                        Cancel
                    </Button>
                    <Button 
                        type="submit" 
                        className="bg-okBtn hover:bg-okHoverBtn text-white"
                    >
                        Save
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
    </div>
  )
}


// ==========================================
// SEARCHABLE DROPDOWN COMPONENT (DARK THEME)
// ==========================================
function SearchableSelect({ options, value, onChange, placeholder = "Select or search..." }) {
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
      option.toLowerCase().includes(query)
    );
  }, [options, value]);

  return (
    <div className="relative w-full min-w-[140px]" ref={dropdownRef}>
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder={placeholder}
          className="w-full px-2 py-1 pr-6 text-sm rounded bg-[#27272a] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
          value={value || ""}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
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

      {isOpen && (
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
        </div>
      )}
    </div>
  );
}


// ==========================================
// MAIN COMPONENT
// ==========================================
export default function FarmerLedgers() {
  const [lastUpdated, setLastUpdated] = useState("");
  const [data, setData] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  // Search input state vs active filter state
  const [searchParams, setSearchParams] = useState({ name: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ name: "", from: "", to: "" });

  // 1. Fetch & Initialize Data
  const fetchData = async () => {
    // TODO: Replace with Supabase GET request later
    setData(initialDummyData);
    handleUpdateDate();
  };

  useEffect(() => {
    fetchData(); // Load data initially on mount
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
    console.log("Syncing database...");
    // TODO: Await Supabase refetch
    await fetchData(); 
  };

  // 3. Extrapolate dynamic searchable dropdown data
  const uniqueFarmers = useMemo(() => {
    const names = data.map((d) => d.farmerName).filter(Boolean);
    return Array.from(new Set(names));
  }, [data]);

  const uniqueItems = useMemo(() => {
    const items = data.map((d) => d.itemName).filter(Boolean);
    return Array.from(new Set(items));
  }, [data]);

  // 4. Handle Edit mode calculations and state tracking
  const handleRowChange = (id, field, value) => {
    setData((prevData) =>
      prevData.map((row) => {
        if (row.id === id) {
          const updatedRow = { ...row, [field]: value };
          
          // Auto-calculate Subtotal, Total, Balance in real-time
          if (["quantity", "rate", "discount", "payment"].includes(field)) {
            const qty = parseFloat(updatedRow.quantity) || 0;
            const rate = parseFloat(updatedRow.rate) || 0;
            const discountPct = parseFloat(updatedRow.discount) || 0; 
            const payment = parseFloat(updatedRow.payment) || 0;

            const sub = qty * rate;
            const discAmt = sub * (discountPct / 100);
            const tot = sub - discAmt;
            const bal = tot - payment;

            updatedRow.subtotal = sub;
            updatedRow.total = tot;
            updatedRow.balance = bal;
          }
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleRemoveRow = (id) => {
    // TODO: Connect mapped Supabase row deletion logic 
    setData((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSave = () => {
    // TODO: Add Supabase bulkUpsert request here
    console.log("Saving records to DB...", data);
    setIsEditing(false);
  };

  const handleSearchSubmit = () => {
    setActiveSearch(searchParams);
  };

  // 5. Active Filtering
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      let matchName = true;
      let matchFrom = true;
      let matchTo = true;

      if (activeSearch.name) {
        matchName = item.farmerName === activeSearch.name;
      }
      if (activeSearch.from) {
        matchFrom = new Date(item.date) >= new Date(activeSearch.from);
      }
      if (activeSearch.to) {
        matchTo = new Date(item.date) <= new Date(activeSearch.to);
      }

      return matchName && matchFrom && matchTo;
    });
  }, [data, activeSearch]);

  return (
    <div className="space-y-4 max-w-[98%] mx-auto pb-10">
      <div className="flex items-center justify-between max-w-[98%] mx-auto">
        <div className="flex flex-col text-white">
          <span className="text-xl font-bold">Farmer Ledgers</span>
          <span className="text-sm font-normal text-gray-500 select-none">
            Updated: {lastUpdated}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AnimatedIconButton 
            icon={SyncIcon} 
            title="Sync Database"
            animationClass="anim-spin-once"
            className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
            onClick={handleSync}
          />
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
      
      <Card className="w-full bg-[#18181b] border border-gray-800 text-gray-100 shadow-md overflow-visible rounded-xl">
        <CardContent className="p-2 items-center">
          <div className="grid grid-cols-2 md:flex md:flex-row gap-2 items-end w-full">
            
            {/* Searchable Dropdown Name Field */}
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                Farmer Name
              </label>
              <SearchableSelect 
                options={uniqueFarmers}
                value={searchParams.name}
                onChange={(val) => setSearchParams((prev) => ({ ...prev, name: val }))}
                placeholder="Select or search farmer..."
              />
            </div>

            {/* Cycle ID Searchable Name Field */}
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                Cycle ID
              </label>
              <SearchableSelect 
                options={uniqueFarmers}
                value={searchParams.name}
                onChange={(val) => setSearchParams((prev) => ({ ...prev, name: val }))}
                placeholder="Select or search Cycle ID..."
              />
            </div>

            {/* From Date Filter */}
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label htmlFor="pl-from" className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                From Date
              </label>
              <input 
                type="date" 
                id="pl-from" 
                className="w-full px-3 py-1 text-sm rounded-lg bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all [color-scheme:dark]"
                value={searchParams.from}
                onChange={(e) => setSearchParams((prev) => ({ ...prev, from: e.target.value }))}
              />
            </div>

            {/* To Date Filter */}
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label htmlFor="pl-to" className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                To Date
              </label>
              <input 
                type="date" 
                id="pl-to" 
                className="w-full px-3 py-1 text-sm rounded-lg bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all [color-scheme:dark]"
                value={searchParams.to}
                onChange={(e) => setSearchParams((prev) => ({ ...prev, to: e.target.value }))}
              />
            </div>

            {/* Search Submission Button */}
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
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {isEditing && <TableHead className="w-[50px] text-center">Act</TableHead>}
              <TableHead>Invoice #</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Farmer Name</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Payment Received</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Payment Made</TableHead>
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
                        variant="secondary"
                        className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white mx-auto"
                        size="icon"
                        animationClass="anim-shake"
                        animationDuration={300}
                        onClick={() => handleRemoveRow(row.id)}
                        aria-label="Remove Entry"
                      />
                    </TableCell>
                  )}
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="text" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
                        value={row.invoice} 
                        onChange={(e) => handleRowChange(row.id, "invoice", e.target.value)} 
                      />
                    ) : (
                      row.invoice
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="date" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50 [color-scheme:dark]" 
                        value={row.date} 
                        onChange={(e) => handleRowChange(row.id, "date", e.target.value)} 
                      />
                    ) : (
                      row.date
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <SearchableSelect 
                        options={uniqueFarmers} 
                        value={row.farmerName} 
                        onChange={(val) => handleRowChange(row.id, "farmerName", val)} 
                        placeholder="Farmer Name" 
                      />
                    ) : (
                      row.farmerName
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <SearchableSelect 
                        options={uniqueItems} 
                        value={row.itemName} 
                        onChange={(val) => handleRowChange(row.id, "itemName", val)} 
                        placeholder="Item Name" 
                      />
                    ) : (
                      row.itemName
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
                        value={row.quantity} 
                        onChange={(e) => handleRowChange(row.id, "quantity", e.target.value)} 
                      />
                    ) : (
                      row.quantity
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
                        value={row.rate} 
                        onChange={(e) => handleRowChange(row.id, "rate", e.target.value)} 
                      />
                    ) : (
                      row.rate
                    )}
                  </TableCell>
                  <TableCell>{Number(row.subtotal).toFixed(2)}</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
                        value={row.discount} 
                        onChange={(e) => handleRowChange(row.id, "discount", e.target.value)}
                        placeholder="%"
                      />
                    ) : (
                      row.discount
                    )}
                  </TableCell>
                  <TableCell>{Number(row.total).toFixed(2)}</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
                        value={row.payment} 
                        onChange={(e) => handleRowChange(row.id, "payment", e.target.value)} 
                      />
                    ) : (
                      row.payment
                    )}
                  </TableCell>
                  <TableCell>{Number(row.balance).toFixed(2)}</TableCell>
                  <TableCell>{row.category}</TableCell>
                  <TableCell>{row.wholesaleRate}</TableCell>
                  <TableCell>{row.totalInvestment}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={isEditing ? 15 : 14} className="text-center py-6 text-gray-500 font-medium">
                  No matching ledger records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}