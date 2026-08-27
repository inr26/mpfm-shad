import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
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
export default function VendorLedgers() {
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
        <div>
            
        </div>
    )
}
