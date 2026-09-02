import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { PaymentFarmerModal } from "@/components/layout/Payment_farmer_modal";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { 
  SyncIcon, EditIcon, SaveIcon, RemoveIcon, UpdateIcon,
  SearchIcon, PaymentIcon, AddIcon, CollectPaymentIcon,
} from "../components/layout/Icons";

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog"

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
  const [lastUpdated, setLastUpdated] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useState({ name: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ name: "", from: "", to: "" });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: supabaseData, error } = await supabase
        .from('view_farmer_cycle_pl')
        .select('*');
      
      if (error) throw error;
      setData(supabaseData || []);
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
  const uniqueCycleIds = useMemo(() => Array.from(new Set(data.map((d) => d.cycle_id).filter(Boolean))), [data]);

  const handleToggleEditSave = async () => {
    if (isEditing) {
      try {
        const updates = draftData.map(row => ({
          id: row.id, 
          start_date: row.start_date,
          closing_date: row.closing_date,
          revenue_collected: row.revenue_collected,
          paid_to_farmer: row.paid_to_farmer,
          remarks: row.remarks
        }));

        const { error } = await supabase.from('farmer_cycles').upsert(updates);
        if (error) throw error;
        
        await fetchData(); 
      } catch (error) {
        console.error("Failed to save updates", error);
        alert("Failed to save changes.");
      }
    } else {
      setDraftData(JSON.parse(JSON.stringify(data)));
    }
    setIsEditing(!isEditing);
  };

  const handleDraftFieldChange = (id, field, value) => {
    const formattedValue = (field === "revenue_collected" || field === "paid_to_farmer") 
      ? (value === "" ? 0 : Number(value)) 
      : value;

    setDraftData((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          const updatedRow = { ...row, [field]: formattedValue };
          
          if ((field === "start_date" || field === "closing_date") && updatedRow.start_date && updatedRow.closing_date) {
            const diffTime = Math.abs(new Date(updatedRow.closing_date) - new Date(updatedRow.start_date));
            updatedRow.duration_days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          }

          if (field === "revenue_collected" || field === "paid_to_farmer") {
            updatedRow.net_p_and_l = Number(updatedRow.revenue_collected) - (Number(updatedRow.total_investment) + Number(updatedRow.paid_to_farmer));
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
    if (!error) setDraftData((prev) => prev.filter((row) => row.id !== id));
  };

  const activeDataList = isEditing ? draftData : data;
  const filteredData = useMemo(() => {
    return activeDataList.filter((row) => {
      const nameMatch = activeSearch.name ? row.farmer_name.toLowerCase().includes(activeSearch.name.toLowerCase()) : true;
      const rowDate = new Date(row.start_date);
      const fromMatch = activeSearch.from ? rowDate >= new Date(activeSearch.from) : true;
      const toMatch = activeSearch.to ? rowDate <= new Date(activeSearch.to) : true;
      return nameMatch && fromMatch && toMatch;
    });
  }, [activeDataList, activeSearch]);

  return (
    <div className="min-h-screen text-gray-100 p-2 font-sans">
      <div className="space-y-6 max-w-[98%] mx-auto pb-10">
        <div className="flex justify-between items-center">
          <div className="flex flex-col text-white">
            <span className="text-xl sm:text-2xl font-bold tracking-tight">Farmer Cycle P&L</span>
            <span className="text-xs sm:text-sm font-normal text-gray-400 select-none mt-0.5">Updated: {lastUpdated}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-1">
            <div className="flex items-end gap-1">
              <AnimatedIconButton icon={SyncIcon} title="Sync Database" className="bg-blue-600 hover:bg-blue-500 text-white" onClick={fetchData} />
              <AnimatedIconButton 
                icon={CollectPaymentIcon} 
                title="Collect Payment"
                variant="default"
                className="bg-cartBtn hover:bg-cartHoverBtn text-white"
                animationClass="anim-bounce-click"
                animationDuration={300}
                onClick={() => console.log("Collecting payment...")}
              />
            </div>
            <div className="flex items-center gap-1">
              
              <AnimatedIconButton icon={PaymentIcon} title="Make Payment" className="bg-okBtn hover:bg-okHoverBtn text-white" onClick={() => setIsModalOpen(true)} />
              <AnimatedIconButton 
                icon={isEditing ? SaveIcon : EditIcon} 
                title={isEditing ? "Save Cycle Data" : "Edit Cycle Data"}
                className={isEditing ? "bg-green-600 hover:bg-green-500 text-white" : "bg-amber-600 hover:bg-amber-500 text-white"}
                onClick={handleToggleEditSave}
              />
            </div>
          </div>
        </div>

        <Card className="w-full bg-[#18181b] border border-gray-800 text-gray-100 shadow-md overflow-visible rounded-xl">
          <CardContent className="p-2 items-center">
            <div className="grid grid-cols-2 md:flex md:flex-row gap-2 items-end w-full">
              <div className="flex flex-col w-full space-y-2 md:flex-1">
                <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">Farmer Name</label>
                <SearchableFarmerSelect options={uniqueFarmers} value={searchParams.name} onChange={(val) => setSearchParams((prev) => ({ ...prev, name: val }))} />
              </div>
              <div className="flex flex-col w-full space-y-2 md:flex-1">
                <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">From Date</label>
                <input type="date" className="w-full px-3 py-1 text-sm rounded-lg bg-[#27272a] border border-gray-700 text-white" value={searchParams.from} onChange={(e) => setSearchParams((prev) => ({ ...prev, from: e.target.value }))} />
              </div>
              <div className="flex flex-col w-full space-y-2 md:flex-1">
                <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">To Date</label>
                <input type="date" className="w-full px-3 py-1 text-sm rounded-lg bg-[#27272a] border border-gray-700 text-white" value={searchParams.to} onChange={(e) => setSearchParams((prev) => ({ ...prev, to: e.target.value }))} />
              </div>
              <AnimatedIconButton icon={SearchIcon} title="Search" className="bg-searchBtn hover:bg-searchHoverBtn text-black" size="icon" onClick={() => setActiveSearch(searchParams)} />
            </div>
          </CardContent>
        </Card>

        <div className="rounded-lg border border-gray-800 overflow-x-auto bg-[#18181b]">
          <Table className="w-full text-sm whitespace-nowrap">
            <TableHeader className="bg-muted border-b border-gray-800">
              <TableRow className="border-b border-gray-800 hover:bg-transparent">
                {isEditing && <TableHead className="w-[50px] border-r border-gray-700 text-center text-red-400">Remove</TableHead>}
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
                  <TableRow key={row.id} className="border-b border-gray-800 hover:bg-[#27272a]/50">
                    {isEditing && (
                      <TableCell className="w-[50px] text-center">
                        <AnimatedIconButton icon={RemoveIcon} variant="destructive" className="!bg-red-600 hover:!bg-red-500 text-white h-7 w-7 p-0 rounded mx-auto" size="icon" onClick={() => handleDeleteRow(row.id)} />
                      </TableCell>
                    )}
                    <TableCell className="font-mono text-xs text-blue-400">{row.cycle_id}</TableCell>
                    <TableCell className="font-medium text-gray-200">{row.farmer_name}</TableCell>
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? <input type="date" value={row.start_date} onChange={(e) => handleDraftFieldChange(row.id, 'start_date', e.target.value)} className="px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700" /> : row.start_date}
                    </TableCell>
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? <input type="date" value={row.closing_date || ""} onChange={(e) => handleDraftFieldChange(row.id, 'closing_date', e.target.value)} className="px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700" /> : row.closing_date}
                    </TableCell>
                    <TableCell className="text-center font-mono">{row.duration_days}</TableCell>
                    <TableCell>৳ {Number(row.chicks_investment).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.feed_investment).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.medicine_investment).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.supplies_investment).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.farmer_specific).toLocaleString()}</TableCell>
                    <TableCell className="font-semibold">৳ {Number(row.total_investment).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.total_receivable).toLocaleString()}</TableCell>
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? <input type="number" value={row.revenue_collected} onChange={(e) => handleDraftFieldChange(row.id, 'revenue_collected', e.target.value)} className="w-28 px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700" /> : `৳ ${Number(row.revenue_collected).toLocaleString()}`}
                    </TableCell>
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? <input type="number" value={row.paid_to_farmer} onChange={(e) => handleDraftFieldChange(row.id, 'paid_to_farmer', e.target.value)} className="w-28 px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700" /> : `৳ ${Number(row.paid_to_farmer).toLocaleString()}`}
                    </TableCell>
                    <TableCell className={`font-semibold ${row.net_p_and_l >= 0 ? "text-green-400" : "text-red-400"}`}>৳ {Number(row.net_p_and_l).toLocaleString()}</TableCell>
                    <TableCell>৳ {Number(row.rolled_over_revenue).toLocaleString()}</TableCell>
                    <TableCell>{row.closing_mth_grp}</TableCell>
                    <TableCell className="bg-blue-950/10">
                      {isEditing ? <input type="text" value={row.remarks || ""} onChange={(e) => handleDraftFieldChange(row.id, 'remarks', e.target.value)} className="w-44 px-2 py-1 text-xs rounded bg-[#09090b] border border-gray-700" /> : <span className="text-gray-400 italic text-xs">{row.remarks || "--"}</span>}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={19} className="text-center py-10 text-gray-500">No matching records found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      <PaymentFarmerModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} farmers={uniqueFarmers} cycleIds={uniqueCycleIds} />
      
      <Dialog>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment Receipt</DialogTitle>
            <span>Record payment received from poultry sales</span>
          </DialogHeader>
          <DialogDescription>
            <div>
              <label>Date</label>
              <input type="date" />
            </div>
            <div>
              <label htmlFor="">Farmer Name</label>
              <input type="text" name="" id="" />
            </div>
            <div>
              <label htmlFor="">Cycle ID</label>
              <input type="text" />
            </div>
            <div>
              <label htmlFor="">Received Amount<span>(After Sales)</span></label>
              <input type="number" name="" id="" />
            </div>
            <div>
              <label htmlFor="">Note</label>
              <input type="text" name="" id="" />
            </div>
          </DialogDescription>
          <DialogFooter className="flex flex-row justify-end">
            <Button 
              type="button" 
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
        </DialogContent>


        
      </Dialog>
    </div>
  );
}