import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { ReceivePaymentModal, PayFarmerModal } from "@/components/layout/Payment_farmer_modal";
import { supabase } from "@/lib/supabase";
import { 
  SyncIcon, EditIcon, SaveIcon, RemoveIcon, 
  SearchIcon, PaymentIcon, CollectPaymentIcon,
} from "../components/layout/Icons";

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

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
    return options.filter((option) => option.toLowerCase().includes(query));
  }, [options, value]);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder="Select or search farmer..."
          className="w-full px-3 py-1.5 pr-8 text-sm rounded-lg bg-[#27272a] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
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
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); onChange(""); setIsOpen(false); }}
          >✕</button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto bg-[#18181b] border border-gray-700 rounded-md shadow-xl py-1">
          <div
            className="px-3 py-1.5 text-xs text-blue-400 hover:bg-[#27272a] cursor-pointer"
            onClick={() => { onChange(""); setIsOpen(false); }}
          >-- All Farmers --</div>
          {filteredOptions.map((option, idx) => (
            <div
              key={idx}
              className="px-3 py-1.5 text-sm text-gray-200 hover:bg-blue-600 hover:text-white cursor-pointer transition-colors"
              onClick={() => { onChange(option); setIsOpen(false); }}
            >{option}</div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FarmerCycleP_L() {
  const [data, setData] = useState([]);
  const [draftData, setDraftData] = useState([]);
  
  // Data lists for the standalone modals
  const [farmers, setFarmers] = useState([]);
  const [cycles, setCycles] = useState([]);

  const [lastUpdated, setLastUpdated] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  
  // Split modal states
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  
  const [searchParams, setSearchParams] = useState({ name: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ name: "", from: "", to: "" });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // 1. Fetch main P&L view
      const { data: supabaseData, error: plError } = await supabase
        .from('view_farmer_cycle_pl')
        .select('*');
      if (plError) throw plError;

      // 2. Fetch farmers for dropdowns in modals
      const { data: farmersData, error: fError } = await supabase
        .from('farmers')
        .select('id, name, farmer_custom_id');
      if (fError) throw fError;

      // 3. Fetch cycles for dropdowns in modals
      const { data: cyclesData, error: cError } = await supabase
        .from('farmer_cycles')
        .select('id, farmer_id, cycle_custom_id');
      if (cError) throw cError;

      // Calculate duration days dynamically to keep data state accurate
      const enrichedData = (supabaseData || []).map(row => {
        const endDateVal = row.end_date ? new Date(row.end_date) : new Date();
        const startDateVal = new Date(row.start_date);
        const diffTime = endDateVal - startDateVal;
        const duration_days = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
        return { ...row, duration_days };
      });

      setData(enrichedData);
      setFarmers(farmersData || []);
      setCycles(cyclesData || []);
      handleUpdateDate();
    } catch (error) {
      console.error("Error fetching P&L data:", error);
    }
  };

  const handleUpdateDate = () => {
    const today = new Date();
    setLastUpdated(`${String(today.getDate()).padStart(2, '0')}-${today.toLocaleString('en-US', { month: 'short' })}-${today.getFullYear()}`);
  };

  const uniqueFarmers = useMemo(() => Array.from(new Set(data.map((d) => d.farmer_name).filter(Boolean))), [data]);

  const handleToggleEditSave = async () => {
    if (isEditing) {
      try {
        for (const row of draftData) {
          // 1. Update cycle start and end dates on farmer_cycles table
          const { error: cycleErr } = await supabase
            .from('farmer_cycles')
            .update({
              start_date: row.start_date,
              end_date: row.end_date || null
            })
            .eq('id', row.cycle_id);

          if (cycleErr) throw cycleErr;

          // 2. Check if a payment record exists for this cycle to update collected/paid/remarks
          const { data: existingPayments } = await supabase
            .from('farmer_payments')
            .select('id, farmer_id')
            .eq('cycle_id', row.cycle_id);

          if (existingPayments && existingPayments.length > 0) {
            const { error: payErr } = await supabase
              .from('farmer_payments')
              .update({
                // To safely calculate generated "received_after_sales", we assign the 
                // revenue into price_per_kg and set chicken_sold_kg to 1.
                chicken_sold_kg: 1, 
                price_per_kg: row.total_harvest_revenue || 0,
                paid_amount: row.total_paid_amount || 0,
                notes: row.remarks || null
              })
              .eq('id', existingPayments[0].id);

            if (payErr) throw payErr;
          } else if (row.total_harvest_revenue > 0 || row.total_paid_amount > 0 || row.remarks) {
            // Get farmer_id from cycle table if creating new payment
            const { data: cycleData } = await supabase
              .from('farmer_cycles')
              .select('farmer_id')
              .eq('id', row.cycle_id)
              .single();

            if (cycleData?.farmer_id) {
              const { error: payErr } = await supabase
                .from('farmer_payments')
                .insert({
                  farmer_id: cycleData.farmer_id,
                  cycle_id: row.cycle_id,
                  chicken_sold_kg: 1,
                  price_per_kg: row.total_harvest_revenue || 0,
                  paid_amount: row.total_paid_amount || 0,
                  notes: row.remarks || null,
                  date: row.end_date || row.start_date || new Date().toISOString().split('T')[0]
                });

              if (payErr) throw payErr;
            }
          }
        }

        await fetchData(); 
      } catch (error) {
        console.error("Failed to save updates:", error);
        alert("Failed to save changes: " + (error.message || "Unknown error"));
        return;
      }
    } else {
      setDraftData(JSON.parse(JSON.stringify(data)));
    }
    setIsEditing(!isEditing);
  };

  const handleDraftFieldChange = (id, field, value) => {
    const formattedValue = (field === "total_harvest_revenue" || field === "total_paid_amount") 
      ? (value === "" ? 0 : Number(value)) 
      : value;

    setDraftData((prev) =>
      prev.map((row) => {
        if (row.cycle_id === id) {
          const updatedRow = { ...row, [field]: formattedValue };
          
          if ((field === "start_date" || field === "end_date") && updatedRow.start_date) {
            const endDateVal = updatedRow.end_date ? new Date(updatedRow.end_date) : new Date();
            const startDateVal = new Date(updatedRow.start_date);
            const diffTime = endDateVal - startDateVal;
            updatedRow.duration_days = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
          }

          if (field === "total_harvest_revenue" || field === "total_paid_amount") {
            const opening = Number(updatedRow.opening_debt || 0);
            const totalInv = Number(updatedRow.total_supplies_invoiced || 0);
            const paid = Number(updatedRow.total_paid_amount || 0);
            const rev = Number(updatedRow.total_harvest_revenue || 0);
            updatedRow.net_cycle_balance = (opening + totalInv) - (rev + paid);
          }
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleDeleteRow = async (id) => {
    if (!window.confirm(`Remove cycle record?`)) return;
    const { error } = await supabase.from('farmer_cycles').delete().eq('id', id);
    if (!error) {
      setDraftData((prev) => prev.filter((row) => row.cycle_id !== id));
      setData((prev) => prev.filter((row) => row.cycle_id !== id));
    } else {
      alert("Error deleting record: " + error.message);
    }
  };

  const activeDataList = isEditing ? draftData : data;
  const filteredData = useMemo(() => {
    return activeDataList.filter((row) => {
      const nameMatch = activeSearch.name 
        ? row.farmer_name?.toLowerCase().includes(activeSearch.name.toLowerCase()) 
        : true;
      const rowDate = row.start_date ? new Date(row.start_date) : null;
      const fromMatch = activeSearch.from && rowDate ? rowDate >= new Date(activeSearch.from) : true;
      const toMatch = activeSearch.to && rowDate ? rowDate <= new Date(activeSearch.to) : true;
      return nameMatch && fromMatch && toMatch;
    });
  }, [activeDataList, activeSearch]);

  return (
    <div className="min-h-screen text-gray-100 p-2 font-sans">
      <div className="space-y-6 max-w-[98%] mx-auto pb-10">
        
        {/* Header Section */}
        <div className="flex justify-between items-center">
          <div className="flex flex-col text-white">
            <span className="text-xl sm:text-2xl font-bold tracking-tight">Farmer Cycle P&L</span>
            <span className="text-xs sm:text-sm font-normal text-gray-400 select-none mt-0.5">Updated: {lastUpdated}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-1">
            <div className="flex items-end gap-1">
              <AnimatedIconButton 
                icon={SyncIcon} 
                title="Sync Database"
                animationClass="anim-spin-once"
                className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                onClick={fetchData}
              />
              <AnimatedIconButton 
                icon={CollectPaymentIcon} 
                title="Collect Payment"
                variant="default"
                className="bg-cartBtn hover:bg-cartHoverBtn hover:text-white text-black"
                animationClass="anim-bounce-click"
                animationDuration={300}
                onClick={() => setIsReceiveModalOpen(true)}
              />
            </div>
            <div className="flex items-center gap-1">
              <AnimatedIconButton 
                icon={PaymentIcon} 
                title="Make Payment"
                variant="default"
                className="bg-okBtn hover:bg-okHoverBtn hover:text-white"
                animationClass="anim-pop"
                animationDuration={300}
                onClick={() => setIsPayModalOpen(true)} 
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
                onClick={handleToggleEditSave}
              />
            </div>
          </div>
        </div>

        {/* Filters */}
        <Card className="w-full bg-[#18181b] border border-gray-800 text-gray-100 shadow-md overflow-visible rounded-xl">
          <CardContent className="p-3 items-center">
            <div className="grid grid-cols-2 md:flex md:flex-row gap-4 items-end w-full">
              <div className="flex flex-col w-full space-y-1.5 md:flex-1">
                <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">Farmer Name</label>
                <SearchableFarmerSelect options={uniqueFarmers} value={searchParams.name} onChange={(val) => setSearchParams((prev) => ({ ...prev, name: val }))} />
              </div>
              <div className="flex flex-col w-full space-y-1.5 md:flex-1">
                <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">From Date</label>
                <input type="date" className="w-full px-3 py-1.5 text-sm rounded-lg bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:border-blue-500/50" value={searchParams.from} onChange={(e) => setSearchParams((prev) => ({ ...prev, from: e.target.value }))} />
              </div>
              <div className="flex flex-col w-full space-y-1.5 md:flex-1">
                <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">To Date</label>
                <input type="date" className="w-full px-3 py-1.5 text-sm rounded-lg bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:border-blue-500/50" value={searchParams.to} onChange={(e) => setSearchParams((prev) => ({ ...prev, to: e.target.value }))} />
              </div>
              <div className="w-full md:w-auto">
                <AnimatedIconButton 
                  icon={SearchIcon} 
                  title="Search"
                  variant="default"
                  className="bg-searchBtn hover:bg-searchHoverBtn text-black"
                  size="icon"
                  animationClass="anim-pop"
                  animationDuration={300}
                  onClick={() => setActiveSearch(searchParams)}
                  aria-label="Search"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table Section */}
        <div className="rounded-xl border border-gray-800 shadow-lg overflow-x-auto bg-[#18181b]">
          <Table className="w-full text-sm whitespace-nowrap border-collapse">
            <TableHeader className="bg-muted">
              
              {/* Row 1: High-Level Groupings */}
              <TableRow className="h-10 border-b border-gray-700 hover:bg-transparent">
                <TableHead colSpan={isEditing ? 3 : 2} className="border-r border-gray-700/60 text-center text-xs font-semibold uppercase text-gray-400 tracking-wider py-2">Record Info</TableHead>
                <TableHead colSpan={3} className="border-r border-gray-700/60 text-center text-xs font-semibold uppercase text-gray-400 tracking-wider py-2">Cycle Timeline</TableHead>
                <TableHead colSpan={10} className="border-r border-gray-700/60 text-center text-xs font-semibold uppercase text-gray-400 tracking-wider py-2">Cycle Investment & Cost (By Category)</TableHead>
                <TableHead colSpan={5} className="border-r border-gray-700/60 text-center text-xs font-semibold uppercase text-gray-400 tracking-wider py-2">Profit/Loss p/cycle</TableHead>
                <TableHead colSpan={2} className="text-center text-xs font-semibold uppercase text-gray-400 tracking-wider py-2">Meta</TableHead>
              </TableRow>
              
              {/* Row 2: Parent Category Headers */}
              <TableRow className="bg-[#27272a] border-b border-gray-700 hover:bg-transparent text-xs">
                {isEditing && <TableHead rowSpan={2} className="w-[50px] border-r border-gray-700/60 text-center text-red-400 font-medium px-2">Remove</TableHead>}
                <TableHead rowSpan={2} className="text-gray-300 font-medium px-3 border-r border-gray-700/30">Cycle ID</TableHead>
                <TableHead rowSpan={2} className="border-r border-gray-700/60 text-gray-300 font-medium px-4">Farmer Name</TableHead>
                
                <TableHead rowSpan={2} className="text-gray-300 font-medium px-3 bg-blue-950/20">Start Date</TableHead>
                <TableHead rowSpan={2} className="text-gray-300 font-medium px-3 bg-blue-950/20">Closing Date</TableHead>
                <TableHead rowSpan={2} className="border-r border-gray-700/60 text-center text-gray-300 font-medium px-3">Duration (Days)</TableHead>
                
                <TableHead colSpan={2} className="border-r border-gray-700/30 text-center text-gray-200 font-semibold px-2 py-1 bg-gray-800/40">Chicks</TableHead>
                <TableHead colSpan={2} className="border-r border-gray-700/30 text-center text-gray-200 font-semibold px-2 py-1 bg-gray-800/40">Feed</TableHead>
                <TableHead colSpan={2} className="border-r border-gray-700/30 text-center text-gray-200 font-semibold px-2 py-1 bg-gray-800/40">Medicine</TableHead>
                <TableHead colSpan={2} className="border-r border-gray-700/30 text-center text-gray-200 font-semibold px-2 py-1 bg-gray-800/40">Supplies</TableHead>

                <TableHead rowSpan={2} className="text-right text-gray-300 font-medium px-3 border-r border-gray-700/30">Farmer-Specific</TableHead>
                <TableHead rowSpan={2} className="border-r border-gray-700/60 text-right text-gray-100 font-bold px-3 bg-gray-800/60">Total Investment</TableHead>
                
                <TableHead rowSpan={2} className="text-right text-gray-300 font-medium px-3">Total Receivable</TableHead>
                <TableHead rowSpan={2} className="text-right text-blue-300 font-medium px-3 bg-blue-950/20">Revenue Collected</TableHead>
                <TableHead rowSpan={2} className="text-right text-blue-300 font-medium px-3 bg-blue-950/20">Paid to Farmer</TableHead>
                <TableHead rowSpan={2} className="text-right text-gray-100 font-bold px-3">Net Profit & Loss</TableHead>
                <TableHead rowSpan={2} className="border-r border-gray-700/60 text-right text-gray-300 font-medium px-3">Rolled Over Revenue</TableHead>
                
                <TableHead rowSpan={2} className="text-gray-300 font-medium px-3">Closing Mth Grp</TableHead>
                <TableHead rowSpan={2} className="text-gray-300 font-medium px-4 bg-blue-950/20">Remarks</TableHead>
              </TableRow>

              {/* Row 3: Sub-Headers (Invested / Receivable) */}
              <TableRow className="bg-[#212124] border-b border-gray-700 hover:bg-transparent text-[11px]">
                <TableHead className="text-right text-white font-normal px-2 py-1 border-r border-gray-700/20">Invested</TableHead>
                <TableHead className="text-right text-white font-normal px-2 py-1 border-r border-gray-700/40">Receivable</TableHead>
                
                <TableHead className="text-right text-white font-normal px-2 py-1 border-r border-gray-700/20">Invested</TableHead>
                <TableHead className="text-right text-white font-normal px-2 py-1 border-r border-gray-700/40">Receivable</TableHead>

                <TableHead className="text-right text-white font-normal px-2 py-1 border-r border-gray-700/20">Invested</TableHead>
                <TableHead className="text-right text-white font-normal px-2 py-1 border-r border-gray-700/40">Receivable</TableHead>

                <TableHead className="text-right text-white font-normal px-2 py-1 border-r border-gray-700/20">Invested</TableHead>
                <TableHead className="text-right text-white font-normal px-2 py-1 border-r border-gray-700/40">Receivable</TableHead>
              </TableRow>
            </TableHeader>
            
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((row) => (
                  <TableRow key={row.cycle_id} className="border-b border-gray-800/60 hover:bg-[#27272a]/50 transition-colors">
                    
                    {/* Record Info */}
                    {isEditing && (
                      <TableCell className="text-center px-2 border-r border-gray-800/60">
                        <AnimatedIconButton icon={RemoveIcon} variant="destructive" className="!bg-red-600/80 hover:!bg-red-500 text-white h-7 w-7 p-0 rounded mx-auto" size="icon" onClick={() => handleDeleteRow(row.cycle_id)} />
                      </TableCell>
                    )}
                    <TableCell className="font-mono text-xs text-blue-400/90 px-3">{row.cycle_custom_id}</TableCell>
                    <TableCell className="font-medium text-gray-200 border-r border-gray-800/60 px-4">{row.farmer_name}</TableCell>
                    
                    {/* Timeline */}
                    <TableCell className="px-3 bg-blue-950/10">
                      {isEditing ? <input type="date" value={row.start_date || ""} onChange={(e) => handleDraftFieldChange(row.cycle_id, 'start_date', e.target.value)} className="w-full px-1.5 py-0.5 text-xs rounded bg-[#09090b] border border-gray-600 focus:border-blue-500 outline-none text-gray-200" /> : <span className="text-gray-300">{row.start_date}</span>}
                    </TableCell>
                    <TableCell className="px-3 bg-blue-950/10">
                      {isEditing ? <input type="date" value={row.end_date || ""} onChange={(e) => handleDraftFieldChange(row.cycle_id, 'end_date', e.target.value)} className="w-full px-1.5 py-0.5 text-xs rounded bg-[#09090b] border border-gray-600 focus:border-blue-500 outline-none text-gray-200" /> : <span className="text-gray-300">{row.end_date || "--"}</span>}
                    </TableCell>
                    <TableCell className="text-center font-mono text-gray-400 border-r border-gray-800/60 px-3">{row.duration_days}</TableCell>
                    
                    {/* Chicks */}
                    <TableCell className="text-right text-gray-300 px-2">--</TableCell>
                    <TableCell className="text-right text-gray-400 border-r border-gray-800/40 px-2">--</TableCell>

                    {/* Feed */}
                    <TableCell className="text-right text-gray-300 px-2">--</TableCell>
                    <TableCell className="text-right text-gray-400 border-r border-gray-800/40 px-2">--</TableCell>

                    {/* Medicine */}
                    <TableCell className="text-right text-gray-300 px-2">--</TableCell>
                    <TableCell className="text-right text-gray-400 border-r border-gray-800/40 px-2">--</TableCell>

                    {/* Supplies */}
                    <TableCell className="text-right text-gray-300 px-2">--</TableCell>
                    <TableCell className="text-right text-gray-400 border-r border-gray-800/40 px-2">--</TableCell>

                    {/* Investment Summary */}
                    <TableCell className="text-right text-gray-300 px-3 border-r border-gray-800/40">--</TableCell>
                    <TableCell className="text-right font-semibold text-gray-100 bg-gray-800/20 border-r border-gray-800/60 px-3">
                      ৳ {Number(row.total_supplies_invoiced || 0).toLocaleString()}
                    </TableCell>
                    
                    {/* Financials */}
                    <TableCell className="text-right text-gray-300 px-3">
                      ৳ {Number(row.total_supplies_invoiced || 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right px-3 bg-blue-950/10">
                      {isEditing ? <input type="number" value={row.total_harvest_revenue} onChange={(e) => handleDraftFieldChange(row.cycle_id, 'total_harvest_revenue', e.target.value)} className="w-full min-w-[80px] px-1.5 py-0.5 text-right text-xs rounded bg-[#09090b] border border-gray-600 focus:border-blue-500 outline-none text-blue-200" /> : <span className="text-blue-300 font-medium">৳ {Number(row.total_harvest_revenue || 0).toLocaleString()}</span>}
                    </TableCell>
                    <TableCell className="text-right px-3 bg-blue-950/10">
                      {isEditing ? <input type="number" value={row.total_paid_amount} onChange={(e) => handleDraftFieldChange(row.cycle_id, 'total_paid_amount', e.target.value)} className="w-full min-w-[80px] px-1.5 py-0.5 text-right text-xs rounded bg-[#09090b] border border-gray-600 focus:border-blue-500 outline-none text-blue-200" /> : <span className="text-blue-300 font-medium">৳ {Number(row.total_paid_amount || 0).toLocaleString()}</span>}
                    </TableCell>
                    <TableCell className={`text-right font-semibold px-3 ${row.net_cycle_balance > 0 ? "text-emerald-400" : row.net_cycle_balance < 0 ? "text-red-400" : "text-gray-300"}`}>
                      ৳ {Number(row.net_cycle_balance || 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right text-gray-400 border-r border-gray-800/60 px-3">--</TableCell>
                    
                    {/* Meta */}
                    <TableCell className="text-gray-400 px-3">--</TableCell>
                    <TableCell className="px-4 bg-blue-950/10">
                      {isEditing ? <input type="text" value={row.remarks || ""} onChange={(e) => handleDraftFieldChange(row.cycle_id, 'remarks', e.target.value)} className="w-full min-w-[140px] px-2 py-0.5 text-left text-xs rounded bg-[#09090b] border border-gray-600 focus:border-blue-500 outline-none text-gray-200" placeholder="Notes..." /> : <span className="text-gray-500 italic text-xs truncate block max-w-[180px]">{row.remarks || "--"}</span>}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={isEditing ? 23 : 22} className="text-center py-12 text-gray-500 text-sm">
                    No cycle records found matching your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      
      <ReceivePaymentModal 
        isOpen={isReceiveModalOpen} 
        onClose={() => setIsReceiveModalOpen(false)} 
        onSaveSuccess={fetchData} 
        farmers={farmers}
        cycles={cycles}
      />

      <PayFarmerModal 
        isOpen={isPayModalOpen} 
        onClose={() => setIsPayModalOpen(false)} 
        onSaveSuccess={fetchData} 
        farmers={farmers}
        cycles={cycles}
      />
    </div>
  );
}