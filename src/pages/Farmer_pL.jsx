import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { PaymentFarmerModal } from "@/components/layout/Payment_farmer_modal";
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

// ==========================================
// DUMMY INITIAL DATA 
// ==========================================
const initialDummyData = [
  {
    id: "Saikat_Cy_25_15_09",
    farmerName: "Saikat Mia",
    startDate: "2025-09-15",
    closingDate: "2025-10-13",
    duration: 28,
    chicks: 27000.00,
    feed: 75375.00,
    medicine: 7904.81,
    supplies: 1100.00,
    farmerSpecific: 1350.00,
    totalInvestment: 112729.81,
    totalReceivable: 127270.00,
    revenueCollected: 0.00,
    paidToFarmer: 0.00,
    netPL: -112729.81,
    rolledOverRevenue: 0.00,
    closingMonthGroup: "October 2025",
    remarks: "Cycle completed with pending receivables",
  },
  {
    id: "Jobayer_Cy_25_13_12",
    farmerName: "Jobayer Ahmed Rana",
    startDate: "2025-12-13",
    closingDate: "2026-01-20",
    duration: 38,
    chicks: 32000.00,
    feed: 81200.00,
    medicine: 6400.00,
    supplies: 1500.00,
    farmerSpecific: 800.00,
    totalInvestment: 121900.00,
    totalReceivable: 145000.00,
    revenueCollected: 110000.00,
    paidToFarmer: 15000.00,
    netPL: 3100.00,
    rolledOverRevenue: 35000.00,
    closingMonthGroup: "January 2026",
    remarks: "Good feed efficiency ratio",
  },
  {
    id: "Musa_Cy_25_14_10",
    farmerName: "Musa",
    startDate: "2025-10-14",
    closingDate: "2025-11-22",
    duration: 39,
    chicks: 25000.00,
    feed: 68000.00,
    medicine: 5200.00,
    supplies: 950.00,
    farmerSpecific: 500.00,
    totalInvestment: 99650.00,
    totalReceivable: 118000.00,
    revenueCollected: 118000.00,
    paidToFarmer: 12000.00,
    netPL: 6350.00,
    rolledOverRevenue: 0.00,
    closingMonthGroup: "November 2025",
    remarks: "Full settlement received",
  },
  {
    id: "Mojammel_Cy_25_02_12",
    farmerName: "Mojammel",
    startDate: "2025-12-02",
    closingDate: "2026-01-10",
    duration: 39,
    chicks: 29000.00,
    feed: 78000.00,
    medicine: 6100.00,
    supplies: 1300.00,
    farmerSpecific: 700.00,
    totalInvestment: 115100.00,
    totalReceivable: 132000.00,
    revenueCollected: 95000.00,
    paidToFarmer: 10000.00,
    netPL: -10100.00,
    rolledOverRevenue: 37000.00,
    closingMonthGroup: "January 2026",
    remarks: "Partial payment collected",
  }
];

// ==========================================
// SEARCHABLE DROPDOWN COMPONENT (DARK THEME)
// ==========================================
function SearchableFarmerSelect({ options, value, onChange }) {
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
    <div className="relative w-full" ref={dropdownRef}>
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder="Select or search farmer..."
          className="w-full px-3 py-1.5 pr-8 text-sm rounded-lg bg-[#27272a] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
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
            className="absolute right-2 text-gray-400 hover:text-white text-xs p-1"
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
        <div className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto bg-[#18181b] border border-gray-700 rounded-md shadow-xl py-1">
          <div
            className="px-3 py-1.5 text-xs text-blue-400 hover:bg-[#27272a] cursor-pointer font-medium"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            -- All Farmers --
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
            <div className="px-3 py-1.5 text-xs text-gray-500">No matching farmer</div>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// MAIN FARMER CYCLE P&L COMPONENT
// ==========================================
export default function FarmerCycleP_L() {
  const [data, setData] = useState([]);
  const [draftData, setDraftData] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Search input state vs active filter state
  const [searchParams, setSearchParams] = useState({ name: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ name: "", from: "", to: "" });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // SUPABASE INTEGRATION:
    // const { data: supabaseData, error } = await supabase.from('farmer_pl').select('*');
    // if (!error) setData(supabaseData);
    setData(initialDummyData);
    handleUpdateDate();
  };

  const handleSyncSupabase = async () => {
    console.log("Synchronizing data with Supabase backend...");
    // SUPABASE INTEGRATION:
    // await supabase.from('farmer_pl').upsert(data);
    handleUpdateDate();
  };

  const handleUpdateDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = today.toLocaleString('en-US', { month: 'short' });
    const year = today.getFullYear();
    setLastUpdated(`${day}-${month}-${year}`);
  };

  const handleRefreshList = async () => {
    console.log("Refreshing data list...");
    await fetchData();
  };

  // Unique list of farmers for searchable dropdown
  const uniqueFarmers = useMemo(() => {
    const names = data.map((d) => d.farmerName).filter(Boolean);
    return Array.from(new Set(names));
  }, [data]);

  // Unique list of cycle IDs for the modal
  const uniqueCycleIds = useMemo(() => {
    const cycles = data.map((d) => d.id).filter(Boolean);
    return Array.from(new Set(cycles));
  }, [data]);

  // Edit / Save Toggle Logic
  const handleToggleEditSave = async () => {
    if (isEditing) {
      // Save state
      setData(draftData);
      console.log("Saving updated rows to state/Supabase...", draftData);
      // SUPABASE INTEGRATION:
      // await supabase.from('farmer_pl').upsert(draftData);
    } else {
      // Enter edit mode
      setDraftData(JSON.parse(JSON.stringify(data)));
    }
    setIsEditing(!isEditing);
  };

  const handleDraftFieldChange = (id, field, value) => {
    let formattedValue = value;
    if (field === "revenueCollected" || field === "paidToFarmer") {
      formattedValue = value === "" ? "" : Number(value);
    }

    setDraftData((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          const updatedRow = { ...row, [field]: formattedValue };
          
          // Auto recalculate duration if dates change
          if ((field === "startDate" || field === "closingDate") && updatedRow.startDate && updatedRow.closingDate) {
            const start = new Date(updatedRow.startDate);
            const end = new Date(updatedRow.closingDate);
            const diffTime = Math.abs(end - start);
            updatedRow.duration = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          }

          // Auto recalculate Net Profit / Loss
          if (field === "revenueCollected" || field === "paidToFarmer") {
            const rev = Number(updatedRow.revenueCollected) || 0;
            const inv = Number(updatedRow.totalInvestment) || 0;
            updatedRow.netPL = rev - inv;
          }

          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleDeleteRow = (id) => {
    const confirmed = window.confirm(`Remove cycle record ${id}?`);
    if (!confirmed) return;
    setDraftData((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSearchSubmit = () => {
    setActiveSearch(searchParams);
  };

  // Add the paid amount to the specific cycle in the active data set
  const handleSaveNewPayment = (paymentData) => {
    const amountNum = parseFloat(paymentData.amount) || 0;
    
    if (!paymentData.cycleId) {
      alert("Please select a valid Cycle ID to apply this payment.");
      return;
    }

    const applyPayment = (prevData) => 
      prevData.map((row) => {
        if (row.id === paymentData.cycleId) {
          const currentPaid = parseFloat(row.paidToFarmer) || 0;
          return { ...row, paidToFarmer: currentPaid + amountNum };
        }
        return row;
      });

    setData(applyPayment);
    if (isEditing) {
      setDraftData(applyPayment);
    }
  };

  const activeDataList = isEditing ? draftData : data;

  // Multi-criteria filtering engine
  const filteredData = useMemo(() => {
    return activeDataList.filter((row) => {
      // Name Search (Searchable Dropdown or typed substring match)
      const nameMatch = activeSearch.name
        ? row.farmerName.toLowerCase().includes(activeSearch.name.toLowerCase())
        : true;

      // Date Range Search
      const rowDate = new Date(row.startDate);
      const fromMatch = activeSearch.from
        ? rowDate >= new Date(activeSearch.from)
        : true;
      const toMatch = activeSearch.to
        ? rowDate <= new Date(activeSearch.to)
        : true;

      return nameMatch && fromMatch && toMatch;
    });
  }, [activeDataList, activeSearch]);

  return (
    <div className="min-h-screen text-gray-100 p-2 font-sans">
      <div className="space-y-6 max-w-[98%] mx-auto pb-10">
        
        {/* Header Controls */}
        <div className="flex justify-between items-center">
  
          {/* Title & Date Metadata */}
          <div className="flex flex-col text-white">
            <span className="text-xl sm:text-2xl font-bold tracking-tight">Farmer Cycle P&L</span>
            <span className="text-xs sm:text-sm font-normal text-gray-400 select-none mt-0.5">
              Updated: {lastUpdated}
            </span>
          </div>

          {/* Button Group (Placed side-by-side on sm+ screens) */}
          <div className="flex flex-col sm:flex-row gap-1">
            <div className="flex items-end gap-1">
              {/* Sync Button */}
              <AnimatedIconButton 
                icon={SyncIcon} 
                title="Sync Database with Supabase"
                animationClass="anim-spin-once"
                className="bg-blue-600 hover:bg-blue-500 text-white"
                onClick={handleSyncSupabase}
              />

              {/* Refresh / Update Button */}
              <AnimatedIconButton 
                icon={UpdateIcon} 
                title="Refresh List"
                variant="secondary"
                className="bg-indigo-600 hover:bg-indigo-500 text-white"
                animationClass="anim-pop"
                animationDuration={400}
                onClick={handleRefreshList}
              />            
            </div>
            <div className="flex items-center gap-1">
              {/* Make Payment Button */}
              <AnimatedIconButton 
                icon={PaymentIcon} 
                title="Make Payment"
                variant="default"
                className="bg-okBtn hover:bg-okHoverBtn text-white"
                animationClass="anim-pop"
                animationDuration={300}
                onClick={() => setIsModalOpen(true)}
              />

              {/* Save / Edit Toggle Button */}
              <AnimatedIconButton 
                icon={isEditing ? SaveIcon : EditIcon} 
                title={isEditing ? "Save Cycle Data" : "Edit Cycle Data"}
                variant="default"
                className={
                  isEditing 
                    ? "bg-green-600 hover:bg-green-500 text-white" 
                    : "bg-amber-600 hover:bg-amber-500 text-white"
                }
                animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
                animationDuration={isEditing ? 300 : 400}
                onClick={handleToggleEditSave}
              />
            </div>
          </div>

        </div>

        {/* Enhanced Search Panel Card */}
        <Card className="w-full bg-[#18181b] border border-gray-800 text-gray-100 shadow-md overflow-visible rounded-xl">
          <CardContent className="p-2 items-center">
            <div className="grid grid-cols-2 md:flex md:flex-row gap-2 items-end w-full">
              
              {/* Searchable Dropdown Name Field */}
              <div className="flex flex-col w-full space-y-2 md:flex-1">
                <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                  Farmer Name
                </label>
                <SearchableFarmerSelect 
                  options={uniqueFarmers}
                  value={searchParams.name}
                  onChange={(val) => setSearchParams((prev) => ({ ...prev, name: val }))}
                />
              </div>

              {/* From Date Filter */}
              <div className="flex flex-col w-full space-y-2 md:flex-1">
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
              <div className="flex flex-col w-full space-y-2 md:flex-1">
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

        {/* Data Table Container */}
        <div className="rounded-lg border border-gray-800 overflow-x-auto bg-[#18181b]">
          <Table className="w-full text-sm whitespace-nowrap">
            <TableHeader className="bg-[#27272a] border-b border-gray-800 bg-muted/50">
              
              {/* Category Grouping Row */}
              <TableRow className="border-b border-gray-800 hover:bg-transparent">
                {isEditing && <TableHead className="w-[50px] border-r border-gray-700 text-center text-red-400">Remove</TableHead>}
                <TableHead colSpan={2} className="border-r border-gray-700"></TableHead>
                <TableHead colSpan={3} className="text-center border-r border-gray-700 text-gray-300 font-semibold uppercase text-xs tracking-wider">Cycle</TableHead>
                <TableHead colSpan={5} className="text-center border-r border-gray-700 text-gray-300 font-semibold uppercase text-xs tracking-wider">Costs by Category</TableHead>
                <TableHead colSpan={6} className="text-center border-r border-gray-700 text-gray-300 font-semibold uppercase text-xs tracking-wider">Profit & Loss Calculation</TableHead>
                <TableHead colSpan={2}></TableHead>
              </TableRow>

              {/* Column Names Row */}
              <TableRow className="border-b border-gray-800 hover:bg-transparent">
                {isEditing && <TableHead className="w-[50px] text-center">Action</TableHead>}
                <TableHead className="text-gray-300 font-medium">Cycle ID</TableHead>
                <TableHead className="text-gray-300 font-medium">Farmer Name</TableHead>
                <TableHead className="text-gray-300 font-medium bg-blue-950/30">Start Date</TableHead>
                <TableHead className="text-gray-300 font-medium bg-blue-950/30">Closing Date</TableHead>
                <TableHead className="text-gray-300 font-medium text-center">Duration (Days)</TableHead>
                <TableHead className="text-gray-300 font-medium">Chicks</TableHead>
                <TableHead className="text-gray-300 font-medium">Feed</TableHead>
                <TableHead className="text-gray-300 font-medium">Medicine</TableHead>
                <TableHead className="text-gray-300 font-medium">Supplies</TableHead>
                <TableHead className="text-gray-300 font-medium">Farmer-Specific</TableHead>
                <TableHead className="text-gray-300 font-medium">Total Investment</TableHead>
                <TableHead className="text-gray-300 font-medium">Total Receivable</TableHead>
                <TableHead className="text-gray-300 font-medium bg-blue-950/30">Revenue Collected</TableHead>
                <TableHead className="text-gray-300 font-medium bg-blue-950/30">Paid to Farmer</TableHead>
                <TableHead className="text-gray-300 font-medium">Net Profit & Loss</TableHead>
                <TableHead className="text-gray-300 font-medium">Rolled Over Revenue</TableHead>
                <TableHead className="text-gray-300 font-medium">Closing Mth Grp</TableHead>
                <TableHead className="text-gray-300 font-medium bg-blue-950/30">Remarks</TableHead>
              </TableRow>

            </TableHeader>

            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((row) => (
                  <TableRow key={row.id} className="border-b border-gray-800 hover:bg-[#27272a]/50 transition-colors">
                    
                    {/* Delete Action Column */}
                    {isEditing && (
                      <TableCell className="w-[50px] text-center">
                        <AnimatedIconButton
                          icon={RemoveIcon}
                          title="Delete Record"
                          variant="destructive"
                          className="!bg-red-600 hover:!bg-red-500 text-white h-7 w-7 p-0 flex items-center justify-center rounded mx-auto"
                          size="icon"
                          animationClass="anim-shake"
                          animationDuration={300}
                          onClick={() => handleDeleteRow(row.id)}
                        />
                      </TableCell>
                    )}

                    <TableCell className="font-mono text-xs text-blue-400">{row.id}</TableCell>
                    <TableCell className="font-medium text-gray-200">{row.farmerName}</TableCell>

                    {/* Editable Start Date */}
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? (
                        <input 
                          type="date"
                          value={row.startDate}
                          onChange={(e) => handleDraftFieldChange(row.id, 'startDate', e.target.value)}
                          className="px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700 text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]"
                        />
                      ) : (
                        row.startDate
                      )}
                    </TableCell>

                    {/* Editable Closing Date */}
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? (
                        <input 
                          type="date"
                          value={row.closingDate}
                          onChange={(e) => handleDraftFieldChange(row.id, 'closingDate', e.target.value)}
                          className="px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700 text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]"
                        />
                      ) : (
                        row.closingDate
                      )}
                    </TableCell>

                    <TableCell className="text-center font-mono">{row.duration}</TableCell>
                    <TableCell>৳ {Number(row.chicks).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.feed).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.medicine).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.supplies).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.farmerSpecific).toLocaleString()}</TableCell>
                    <TableCell className="font-semibold">৳ {Number(row.totalInvestment).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.totalReceivable).toLocaleString()}</TableCell>

                    {/* Editable Revenue Collected */}
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? (
                        <input 
                          type="number"
                          value={row.revenueCollected}
                          onChange={(e) => handleDraftFieldChange(row.id, 'revenueCollected', e.target.value)}
                          className="w-28 px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700 text-white focus:outline-none focus:border-blue-500"
                        />
                      ) : (
                        `৳ ${Number(row.revenueCollected).toLocaleString()}`
                      )}
                    </TableCell>

                    {/* Editable Paid to Farmer */}
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? (
                        <input 
                          type="number"
                          value={row.paidToFarmer}
                          onChange={(e) => handleDraftFieldChange(row.id, 'paidToFarmer', e.target.value)}
                          className="w-28 px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700 text-white focus:outline-none focus:border-blue-500"
                        />
                      ) : (
                        `৳ ${Number(row.paidToFarmer).toLocaleString()}`
                      )}
                    </TableCell>

                    <TableCell className={`font-semibold ${row.netPL >= 0 ? "text-green-400" : "text-red-400"}`}>
                      ৳ {Number(row.netPL).toLocaleString()}
                    </TableCell>
                    
                    <TableCell>৳ {Number(row.rolledOverRevenue).toLocaleString()}</TableCell>
                    <TableCell>{row.closingMonthGroup}</TableCell>

                    {/* Editable Remarks */}
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? (
                        <input 
                          type="text"
                          value={row.remarks || ""}
                          placeholder="Enter remarks..."
                          onChange={(e) => handleDraftFieldChange(row.id, 'remarks', e.target.value)}
                          className="w-44 px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700 text-white focus:outline-none focus:border-blue-500"
                        />
                      ) : (
                        <span className="text-gray-400 italic text-xs">{row.remarks || "--"}</span>
                      )}
                    </TableCell>

                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={isEditing ? 19 : 18} className="text-center py-10 text-gray-500">
                    No matching farmer cycle records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

      </div>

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