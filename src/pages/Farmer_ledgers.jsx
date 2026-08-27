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
  ChevronDownIcon,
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
  CardFooter,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

// ==========================================
// DUMMY INITIAL DATA 
// ==========================================
const initialDummyData = [
  {
    id: "1",
    invoice: "1101",
    date: "2025-09-12",
    farmerName: "Tarek",
    total: 450.00,
    paymentReceived: 450.00,
    balance: 0.00,
    cycleId: "CYC-001",
    paymentMade: 0,
    note: "Paid in full",
  },
  {
    id: "2",
    invoice: "1001",
    date: "2025-11-06",
    farmerName: "Jobayer Ahmed Rana",
    total: 1220.00,
    paymentReceived: 0,
    balance: 1220.00,
    cycleId: "CYC-001",
    paymentMade: 0,
    note: "Pending clearance",
  },
  {
    id: "3",
    invoice: "1002",
    date: "2025-11-06",
    farmerName: "Jobayer Ahmed Rana",
    total: 230.00,
    paymentReceived: 0,
    balance: 230.00,
    cycleId: "CYC-002",
    paymentMade: 0,
    note: "",
  },
  {
    id: "4",
    invoice: "1004",
    date: "2025-11-09",
    farmerName: "Jobayer Ahmed Rana",
    total: 1270.00,
    paymentReceived: 0,
    balance: 1270.00,
    cycleId: "CYC-002",
    paymentMade: 0,
    note: "Partial discount applied",
  },
  {
    id: "5",
    invoice: "1005",
    date: "2025-11-09",
    farmerName: "Jobayer Ahmed Rana",
    total: 550.00,
    paymentReceived: 0,
    balance: 550.00,
    cycleId: "CYC-003",
    paymentMade: 0,
    note: "",
  },
  {
    id: "6",
    invoice: "1102",
    date: "2025-09-13",
    farmerName: "Shahjahan",
    total: 720.00,
    paymentReceived: 0,
    balance: 720.00,
    cycleId: "CYC-001",
    paymentMade: 0,
    note: "Medicine batch purchase",
  },
  {
    id: "7",
    invoice: "1104",
    date: "2025-09-13",
    farmerName: "Tarek",
    total: 1250.00,
    paymentReceived: 1250.00,
    balance: 0.00,
    cycleId: "CYC-002",
    paymentMade: 0,
    note: "Cleared",
  },
  {
    id: "8",
    invoice: "1105",
    date: "2025-09-15",
    farmerName: "Saikat Mia",
    total: 37110.00,
    paymentReceived: 0,
    balance: 37110.00,
    cycleId: "CYC-004",
    paymentMade: 0,
    note: "Chicks shipment",
  }
];

// ==========================================
// REUSABLE PAYMENT MODAL COMPONENT
// (Exported for sharing across multiple pages)
// ==========================================
export function PaymentFarmerModal({ 
  isOpen, 
  onClose, 
  onSavePayment, 
  farmers = [], 
  cycleIds = [] 
}) {
  const getTodayDate = () => new Date().toISOString().split("T")[0];

  const [paymentData, setPaymentData] = useState({
    date: getTodayDate(),
    farmerName: "",
    cycleId: "",
    amount: "",
    remarks: "",
  });

  // Automatically set current date whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      setPaymentData({
        date: getTodayDate(),
        farmerName: "",
        cycleId: "",
        amount: "",
        remarks: "",
      });
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSavePayment) {
      onSavePayment(paymentData);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#18181b] border border-gray-800 text-white">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Make Payment to Farmer</DialogTitle>
            <DialogDescription className="text-gray-400">
              Record a new outgoing payment and assign it to a cycle.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            {/* Auto-populated date input (Editable) */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Payment Date</label>
              <input 
                type="date" 
                name="date" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white [color-scheme:dark]"
                value={paymentData.date} 
                onChange={handleChange} 
                required
              />
            </div>
            
            {/* Farmer Name Select */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Farmer Name</label>
              <input 
                type="text" 
                name="farmerName" 
                list="modal-farmer-options" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white"
                placeholder="Farmer's Name" 
                value={paymentData.farmerName} 
                onChange={handleChange} 
                autoComplete="off"
                required
              />
              <datalist id="modal-farmer-options">
                {farmers.map((farmer, index) => (
                  <option key={index} value={farmer} />
                ))}
              </datalist>
            </div>

            {/* Cycle ID Select */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Cycle ID</label>
              <input 
                type="text" 
                name="cycleId" 
                list="modal-cycle-options" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white"
                placeholder="Cycle ID" 
                value={paymentData.cycleId} 
                onChange={handleChange} 
                autoComplete="off"
              />
              <datalist id="modal-cycle-options">
                {cycleIds.map((cycle, index) => (
                  <option key={index} value={cycle} />
                ))}
              </datalist>
            </div>

            {/* Payment Amount */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Payment Amount (৳)</label>
              <input 
                type="number" 
                name="amount" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white"
                placeholder="Expense Amount (৳)" 
                value={paymentData.amount} 
                onChange={handleChange} 
                required
              />
            </div>

            {/* Note / Remarks */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Note / Remarks</label>
              <input 
                type="text" 
                name="remarks" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white"
                placeholder="Remarks / Notes" 
                value={paymentData.remarks} 
                onChange={handleChange} 
              />
            </div>
          </div>
          <DialogFooter className="flex flex-row justify-end">
            <Button 
              type="button" 
              onClick={onClose}
              className="bg-cancelBtn hover:bg-cancelHoverBtn text-white px-4 py-2 rounded-md transition-colors"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="default"
              className="bg-okBtn hover:bg-okHoverBtn text-white px-4 py-2 rounded-md transition-colors"
            >
              Save Payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ==========================================
// SEARCHABLE DROPDOWN COMPONENT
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

  // Reusable Payment Modal visibility state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Search input state vs active filter state
  const [searchParams, setSearchParams] = useState({ name: "", cycleId: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ name: "", cycleId: "", from: "", to: "" });

  const fetchData = async () => {
    setData(initialDummyData);
    handleUpdateDate();
  };

  useEffect(() => {
    fetchData();
  }, []);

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
    await fetchData(); 
  };

  // Extrapolate dynamic searchable dropdown data
  const uniqueFarmers = useMemo(() => {
    const names = data.map((d) => d.farmerName).filter(Boolean);
    return Array.from(new Set(names));
  }, [data]);

  const uniqueCycleIds = useMemo(() => {
    const cycles = data.map((d) => d.cycleId).filter(Boolean);
    return Array.from(new Set(cycles));
  }, [data]);

  // Handle Edit Mode Calculations
  const handleRowChange = (id, field, value) => {
    setData((prevData) =>
      prevData.map((row) => {
        if (row.id === id) {
          const updatedRow = { ...row, [field]: value };
          
          if (["total", "paymentReceived", "paymentMade"].includes(field)) {
            const tot = parseFloat(updatedRow.total) || 0;
            const payRec = parseFloat(updatedRow.paymentReceived) || 0;
            const payMade = parseFloat(updatedRow.paymentMade) || 0;
            
            updatedRow.balance = tot - payRec + payMade; 
          }
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleRemoveRow = (id) => {
    setData((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSave = () => {
    console.log("Saving records to DB...", data);
    setIsEditing(false);
  };

  const handleSearchSubmit = () => {
    setActiveSearch(searchParams);
  };

  // Callback for saving modal data into the main table state
  const handleSaveNewPayment = (paymentData) => {
    const amountNum = parseFloat(paymentData.amount) || 0;

    const newLedgerEntry = {
      id: Date.now().toString(),
      invoice: `PAY-${Math.floor(Math.random() * 10000)}`,
      date: paymentData.date,
      farmerName: paymentData.farmerName,
      total: 0,
      paymentReceived: 0,
      balance: amountNum, 
      cycleId: paymentData.cycleId,
      paymentMade: amountNum,
      note: paymentData.remarks,
    };

    setData((prev) => [...prev, newLedgerEntry]);
  };

  // Active Filtering
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      let matchName = true;
      let matchCycle = true;
      let matchFrom = true;
      let matchTo = true;

      if (activeSearch.name) matchName = item.farmerName === activeSearch.name;
      if (activeSearch.cycleId) matchCycle = item.cycleId === activeSearch.cycleId;
      if (activeSearch.from) matchFrom = new Date(item.date) >= new Date(activeSearch.from);
      if (activeSearch.to) matchTo = new Date(item.date) <= new Date(activeSearch.to);

      return matchName && matchCycle && matchFrom && matchTo;
    });
  }, [data, activeSearch]);

  return (
    <div className="space-y-4 max-w-[98%] mx-auto pb-10">
      
      {/* HEADER & ACTIONS */}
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
            icon={PaymentIcon} 
            title="Make Payment"
            variant="default"
            className="bg-okBtn hover:bg-okHoverBtn text-white"
            animationClass="anim-pop"
            animationDuration={300}
            onClick={() => setIsModalOpen(true)}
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
      
      {/* SEARCH CARD */}
      <Card className="w-full bg-[#18181b] border border-gray-800 text-gray-100 shadow-md overflow-visible rounded-xl">
        <CardContent className="p-2 items-center">
          <div className="grid grid-cols-2 md:flex md:flex-row gap-2 items-end w-full">
            
            {/* Farmer Name Field */}
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                Farmer Name
              </label>
              <SearchableSelect 
                options={uniqueFarmers}
                value={searchParams.name}
                onChange={(val) => setSearchParams((prev) => ({ ...prev, name: val }))}
                placeholder="Search farmer..."
              />
            </div>

            {/* Cycle ID Field */}
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                Cycle ID
              </label>
              <SearchableSelect 
                options={uniqueCycleIds}
                value={searchParams.cycleId}
                onChange={(val) => setSearchParams((prev) => ({ ...prev, cycleId: val }))}
                placeholder="Search Cycle ID..."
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

            {/* Search Submission */}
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
      
      {/* DATA TABLE */}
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
              <TableHead>Cycle ID</TableHead>
              <TableHead>Payment Made</TableHead>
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
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
                        value={row.total} 
                        onChange={(e) => handleRowChange(row.id, "total", e.target.value)} 
                      />
                    ) : (
                      Number(row.total).toFixed(2)
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
                        value={row.paymentReceived} 
                        onChange={(e) => handleRowChange(row.id, "paymentReceived", e.target.value)} 
                      />
                    ) : (
                      Number(row.paymentReceived).toFixed(2)
                    )}
                  </TableCell>
                  <TableCell>{Number(row.balance).toFixed(2)}</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <SearchableSelect 
                        options={uniqueCycleIds} 
                        value={row.cycleId} 
                        onChange={(val) => handleRowChange(row.id, "cycleId", val)} 
                        placeholder="Cycle ID" 
                      />
                    ) : (
                      row.cycleId
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
                        value={row.paymentMade} 
                        onChange={(e) => handleRowChange(row.id, "paymentMade", e.target.value)} 
                      />
                    ) : (
                      Number(row.paymentMade).toFixed(2)
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <input 
                        type="text" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm focus:ring-1 focus:ring-blue-500/50" 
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
                <TableCell colSpan={isEditing ? 10 : 9} className="text-center py-6 text-gray-500 font-medium">
                  No matching ledger records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* REUSABLE PAYMENT MODAL INSTANCE */}
      <PaymentFarmerModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSavePayment={handleSaveNewPayment}
        farmers={uniqueFarmers}
        cycleIds={uniqueCycleIds}
      />
    </div>
  );
}