import React, { useState, useEffect, useMemo, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { ReceivePaymentModal, PayFarmerModal } from "@/components/layout/Payment_farmer_modal";


import { 
  SyncIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  SearchIcon,
  PaymentIcon,
  CollectPaymentIcon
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
      option.label.toLowerCase().includes(query)
    );
  }, [options, value]);

  const selectedOption = options.find((opt) => opt.value === value || opt.label === value);

  return (
    <div className="relative w-full min-w-[140px]" ref={dropdownRef}>
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder={placeholder}
          className="w-full px-2 py-1 pr-6 text-sm rounded bg-[#27272a] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
          value={selectedOption ? selectedOption.label : value || ""}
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
export default function FarmerLedgers() {
  const [lastUpdated, setLastUpdated] = useState("");
  const [data, setData] = useState([]);
  const [farmersList, setFarmersList] = useState([]);
  const [cyclesList, setCyclesList] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [dateSortOrder, setDateSortOrder] = useState('desc');
  
  // Modal states
  const [isMakePaymentOpen, setIsMakePaymentOpen] = useState(false);
  const [isCollectPaymentOpen, setIsCollectPaymentOpen] = useState(false);

  const [searchParams, setSearchParams] = useState({ farmerId: "", cycleId: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ farmerId: "", cycleId: "", from: "", to: "" });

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
      // 1. Fetch Farmers
      const { data: farmersData, error: farmersErr } = await supabase
        .from('farmers')
        .select('id, farmer_custom_id, name, contact, address, status, starting_date')
        .order('name');
      if (farmersErr) console.error("Error fetching farmers:", farmersErr);

      // 2. Fetch Cycles
      const { data: cyclesData, error: cyclesErr } = await supabase
        .from('farmer_cycles')
        .select('id, farmer_id, cycle_custom_id, start_date, end_date, opening_debt')
        .order('start_date', { ascending: false });
      if (cyclesErr) console.error("Error fetching cycles:", cyclesErr);

      // 3. Fetch Sales Invoices
      const { data: salesInvoicesData, error: salesErr } = await supabase
        .from('sales_invoices')
        .select('*')
        .order('date', { ascending: false });
      if (salesErr) console.error("Error fetching sales invoices:", salesErr);

      // 4. Fetch Sales Items
      const { data: salesItemsData, error: salesItemsErr } = await supabase
        .from('sales_items')
        .select('id, invoice_id, product_id, qty, unit_price, line_total');
      if (salesItemsErr) console.error("Error fetching sales items:", salesItemsErr);

      // 5. Fetch Farmer Payments
      const { data: farmerPaymentsData, error: paymentsErr } = await supabase
        .from('farmer_payments')
        .select('id, date, farmer_id, cycle_id, received_after_sales, paid_amount, notes')
        .order('date', { ascending: false });
      if (paymentsErr) console.error("Error fetching farmer payments:", paymentsErr);

      // 6. Fetch Farmer Returns & Farmer Return Items
      const { data: farmerReturnsData, error: returnsErr } = await supabase
        .from('farmer_returns')
        .select('*');
      if (returnsErr) console.error("Error fetching farmer returns:", returnsErr);

      const { data: farmerReturnItemsData, error: returnItemsErr } = await supabase
        .from('farmer_return_items')
        .select('id, return_id, sales_item_id, product_id, qty_returned, refund_value, inventory_action, created_at');
      if (returnItemsErr) console.error("Error fetching farmer return items:", returnItemsErr);

      setFarmersList(farmersData || []);
      setCyclesList(cyclesData || []);

      // Build maps for cross-referencing tables
      const farmerMap = {};
      (farmersData || []).forEach((f) => { farmerMap[f.id] = f; });

      const cycleMap = {};
      (cyclesData || []).forEach((c) => { cycleMap[c.id] = c; });

      const salesInvoiceMap = {};
      (salesInvoicesData || []).forEach((si) => { salesInvoiceMap[si.id] = si; });

      const salesItemMap = {};
      (salesItemsData || []).forEach((item) => { salesItemMap[item.id] = item; });

      const returnHeaderMap = {};
      (farmerReturnsData || []).forEach((ret) => { returnHeaderMap[ret.id] = ret; });

      const combinedLedger = [];

      // A. Incorporate Sales Invoices (Linked with Sales Items & Farmers/Cycles)
      (salesInvoicesData || []).forEach((si) => {
        const farmer = farmerMap[si.farmer_id];
        const cycle = cycleMap[si.cycle_id];
        const grandTotal = Number(si.grand_total || 0);
        const paid = Number(si.amount_paid || 0);

        combinedLedger.push({
          id: si.id,
          sourceTable: 'sales_invoices',
          invoice: si.invoice_no || `INV-${si.id.substring(0, 8)}`,
          date: si.date || (si.created_at ? si.created_at.split('T')[0] : ''),
          farmerId: si.farmer_id || '',
          farmerName: farmer ? farmer.name : 'N/A',
          total: grandTotal,
          paymentReceived: paid,
          paymentMade: 0,
          balance: grandTotal - paid,
          cycleId: si.cycle_id || '',
          cycleCustomId: cycle ? cycle.cycle_custom_id : 'N/A',
          note: si.notes || 'Sales Invoice',
        });
      });

      // B. Incorporate Farmer Payments
      (farmerPaymentsData || []).forEach((fp) => {
        const farmer = farmerMap[fp.farmer_id];
        const cycle = cycleMap[fp.cycle_id];
        const rec = Number(fp.received_after_sales || 0);
        const paid = Number(fp.paid_amount || 0);

        combinedLedger.push({
          id: fp.id,
          sourceTable: 'farmer_payments',
          invoice: `PAY-${fp.id.substring(0, 8)}`,
          date: fp.date || (fp.created_at ? fp.created_at.split('T')[0] : ''),
          farmerId: fp.farmer_id || '',
          farmerName: farmer ? farmer.name : 'N/A',
          total: 0,
          paymentReceived: rec,
          paymentMade: paid,
          balance: 0 - rec + paid,
          cycleId: fp.cycle_id || '',
          cycleCustomId: cycle ? cycle.cycle_custom_id : 'N/A',
          note: fp.notes || (rec > 0 ? 'Payment Received' : 'Payment Disbursed'),
        });
      });

      // C. Incorporate Farmer Return Items & Returns
      (farmerReturnItemsData || []).forEach((fri) => {
        const parentReturn = returnHeaderMap[fri.return_id];
        const salesItem = salesItemMap[fri.sales_item_id];
        const salesInvoice = salesItem ? salesInvoiceMap[salesItem.invoice_id] : null;

        const farmerId = salesInvoice ? salesInvoice.farmer_id : '';
        const cycleId = salesInvoice ? salesInvoice.cycle_id : '';
        const farmer = farmerMap[farmerId];
        const cycle = cycleMap[cycleId];
        const refundVal = Number(fri.refund_value || 0);
        const retDate = parentReturn?.return_date || fri.created_at?.split('T')[0] || new Date().toISOString().split('T')[0];

        combinedLedger.push({
          id: fri.id,
          sourceTable: 'farmer_return_items',
          invoice: `RET-${fri.id.substring(0, 8)}`,
          date: retDate,
          farmerId: farmerId,
          farmerName: farmer ? farmer.name : 'N/A',
          total: -refundVal,
          paymentReceived: 0,
          paymentMade: 0,
          balance: -refundVal,
          cycleId: cycleId,
          cycleCustomId: cycle ? cycle.cycle_custom_id : 'N/A',
          note: `Return (${fri.qty_returned} qty) - ${fri.inventory_action || 'Refund'}`,
        });
      });

      // D. Incorporate Opening Debts from Farmer Cycles
      (cyclesData || []).forEach((fc) => {
        const openingDebt = Number(fc.opening_debt || 0);
        if (openingDebt > 0) {
          const farmer = farmerMap[fc.farmer_id];
          combinedLedger.push({
            id: fc.id,
            sourceTable: 'farmer_cycles',
            invoice: `OPEN-${fc.cycle_custom_id}`,
            date: fc.start_date || '',
            farmerId: fc.farmer_id || '',
            farmerName: farmer ? farmer.name : 'N/A',
            total: openingDebt,
            paymentReceived: 0,
            paymentMade: 0,
            balance: openingDebt,
            cycleId: fc.id,
            cycleCustomId: fc.cycle_custom_id,
            note: 'Cycle Opening Balance / Debt',
          });
        }
      });

      setData(combinedLedger);
      updateTimestamp();
    } catch (err) {
      console.error("Database sync failed:", err);
    }
  };

  useEffect(() => {
    fetchDatabase();
  }, []);

  const farmerOptions = useMemo(() => {
    return farmersList.map((f) => ({ value: f.id, label: `${f.name} (${f.farmer_custom_id})` }));
  }, [farmersList]);

  const cycleOptions = useMemo(() => {
    return cyclesList.map((c) => ({ value: c.id, label: c.cycle_custom_id }));
  }, [cyclesList]);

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

  const handleRemoveRow = async (row) => {
    if (!window.confirm("Are you sure you want to delete this ledger entry?")) return;

    try {
      if (row.sourceTable === 'sales_invoices') {
        await supabase.from('sales_invoices').delete().eq('id', row.id);
      } else if (row.sourceTable === 'farmer_payments') {
        await supabase.from('farmer_payments').delete().eq('id', row.id);
      } else if (row.sourceTable === 'farmer_return_items') {
        await supabase.from('farmer_return_items').delete().eq('id', row.id);
      } else if (row.sourceTable === 'farmer_cycles') {
        await supabase.from('farmer_cycles').update({ opening_debt: 0 }).eq('id', row.id);
      }
      fetchDatabase();
    } catch (err) {
      console.error("Error removing entry:", err);
    }
  };

  const handleSave = async () => {
    try {
      const updatePromises = data.map((row) => {
        if (row.sourceTable === 'sales_invoices') {
          return supabase
            .from('sales_invoices')
            .update({
              date: row.date,
              farmer_id: row.farmerId || null,
              cycle_id: row.cycleId || null,
              grand_total: row.total,
              amount_paid: row.paymentReceived,
              notes: row.note,
            })
            .eq('id', row.id);
        } else if (row.sourceTable === 'farmer_payments') {
          return supabase
            .from('farmer_payments')
            .update({
              date: row.date,
              farmer_id: row.farmerId || null,
              cycle_id: row.cycleId || null,
              received_after_sales: row.paymentReceived,
              paid_amount: row.paymentMade,
              notes: row.note,
            })
            .eq('id', row.id);
        } else if (row.sourceTable === 'farmer_return_items') {
          return supabase
            .from('farmer_return_items')
            .update({
              refund_value: Math.abs(Number(row.total || 0)),
            })
            .eq('id', row.id);
        } else if (row.sourceTable === 'farmer_cycles') {
          return supabase
            .from('farmer_cycles')
            .update({
              opening_debt: row.total,
              start_date: row.date
            })
            .eq('id', row.id);
        }
        return Promise.resolve();
      });

      await Promise.all(updatePromises);
      setIsEditing(false);
      fetchDatabase();
    } catch (err) {
      console.error("Error saving ledger updates:", err);
    }
  };

  const filteredData = useMemo(() => {
    const filtered = data.filter((item) => {
      let matchFarmer = true;
      let matchCycle = true;
      let matchFrom = true;
      let matchTo = true;

      if (activeSearch.farmerId) matchFarmer = item.farmerId === activeSearch.farmerId;
      if (activeSearch.cycleId) matchCycle = item.cycleId === activeSearch.cycleId;
      if (activeSearch.from) matchFrom = new Date(item.date) >= new Date(activeSearch.from);
      if (activeSearch.to) matchTo = new Date(item.date) <= new Date(activeSearch.to);

      return matchFarmer && matchCycle && matchFrom && matchTo;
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
        acc.totalSales += row.total;
        acc.totalReceived += row.paymentReceived;
        acc.totalPaid += row.paymentMade;
        acc.netBalance += row.balance;
        return acc;
      },
      { totalSales: 0, totalReceived: 0, totalPaid: 0, netBalance: 0 }
    );
  }, [filteredData]);

  return (
    <div className="space-y-4 max-w-[98%] mx-auto pb-10">
      
      {/* HEADER & ACTIONS */}
      <div className="flex items-center justify-between max-w-[98%] mx-auto">
        <div className="flex flex-col text-white">
          <span className="text-xl font-bold">Farmer Ledgers & Accounting</span>
          <span className="text-sm font-normal text-gray-400 select-none">
            Updated: {lastUpdated}
          </span>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-1">
          <div className="flex items-center gap-1">
            
            <AnimatedIconButton 
              icon={SyncIcon} 
              title="Sync Database"
              animationClass="anim-spin-once"
              className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
              onClick={fetchDatabase}
            />
            
            <AnimatedIconButton 
              icon={CollectPaymentIcon} 
              title="Collect Payment"
              variant="default"
              className="bg-cartBtn hover:bg-cartHoverBtn hover:text-white text-black"
              animationClass="anim-bounce-click"
              animationDuration={300}
              onClick={() => setIsCollectPaymentOpen(true)}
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
              onClick={() => setIsMakePaymentOpen(true)} 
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
      </div>

      {/* SUMMARY KPI CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#18181b] border border-gray-800 rounded-lg p-3 text-white">
          <div className="text-xs text-gray-400 font-semibold uppercase">Total Sales</div>
          <div className="text-lg font-bold text-blue-400 mt-1">
            ৳{summary.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-[#18181b] border border-gray-800 rounded-lg p-3 text-white">
          <div className="text-xs text-gray-400 font-semibold uppercase">Payment Received</div>
          <div className="text-lg font-bold text-green-400 mt-1">
            ৳{summary.totalReceived.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-[#18181b] border border-gray-800 rounded-lg p-3 text-white">
          <div className="text-xs text-gray-400 font-semibold uppercase">Payment Made</div>
          <div className="text-lg font-bold text-red-400 mt-1">
            ৳{summary.totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-[#18181b] border border-gray-800 rounded-lg p-3 text-white">
          <div className="text-xs text-gray-400 font-semibold uppercase">Net Balance</div>
          <div className="text-lg font-bold text-amber-400 mt-1">
            ৳{summary.netBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>
      
      {/* SEARCH CARD */}
      <Card className="w-full bg-[#18181b] border border-gray-800 text-gray-100 shadow-md overflow-visible rounded-xl">
        <CardContent className="p-3 items-center">
          <div className="grid grid-cols-2 md:flex md:flex-row gap-3 items-end w-full">
            
            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                Farmer Name
              </label>
              <SearchableSelect 
                options={farmerOptions}
                value={searchParams.farmerId}
                onChange={(val) => setSearchParams((prev) => ({ ...prev, farmerId: val }))}
                placeholder="Search farmer..."
              />
            </div>

            <div className="flex flex-col w-full space-y-1 md:flex-1">
              <label className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                Cycle ID
              </label>
              <SearchableSelect 
                options={cycleOptions}
                value={searchParams.cycleId}
                onChange={(val) => setSearchParams((prev) => ({ ...prev, cycleId: val }))}
                placeholder="Search Cycle ID..."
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
              <TableHead>Invoice #</TableHead>
              <TableHead 
                onClick={() => setDateSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} 
                className="cursor-pointer hover:bg-muted/80 select-none"
              >
                Date {dateSortOrder === 'asc' ? '↑' : '↓'}
              </TableHead>
              <TableHead>Farmer Name</TableHead>
              <TableHead>Total (৳)</TableHead>
              <TableHead>Payment Received (৳)</TableHead>
              <TableHead>Balance (৳)</TableHead>
              <TableHead>Cycle ID</TableHead>
              <TableHead>Payment Made (৳)</TableHead>
              <TableHead>Note</TableHead>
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
                        options={farmerOptions} 
                        value={row.farmerId} 
                        onChange={(val) => handleRowChange(row.id, "farmerId", val)} 
                        placeholder="Farmer Name" 
                      />
                    ) : (
                      row.farmerName
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing && (row.sourceTable === 'sales_invoices' || row.sourceTable === 'farmer_cycles') ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm" 
                        value={row.total} 
                        onChange={(e) => handleRowChange(row.id, "total", e.target.value)} 
                      />
                    ) : (
                      `৳${Number(row.total).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    )}
                  </TableCell>
                  <TableCell className="text-green-500 font-medium">
                    {isEditing && (row.sourceTable === 'sales_invoices' || row.sourceTable === 'farmer_payments') ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm" 
                        value={row.paymentReceived} 
                        onChange={(e) => handleRowChange(row.id, "paymentReceived", e.target.value)} 
                      />
                    ) : (
                      `৳${Number(row.paymentReceived).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    )}
                  </TableCell>
                  <TableCell className="font-bold text-amber-400">
                    ৳{Number(row.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <SearchableSelect 
                        options={cycleOptions} 
                        value={row.cycleId} 
                        onChange={(val) => handleRowChange(row.id, "cycleId", val)} 
                        placeholder="Cycle ID" 
                      />
                    ) : (
                      row.cycleCustomId
                    )}
                  </TableCell>
                  <TableCell className="text-red-400 font-medium">
                    {isEditing && row.sourceTable === 'farmer_payments' ? (
                      <input 
                        type="number" 
                        className="w-full bg-[#27272a] text-white px-2 py-1 rounded text-sm" 
                        value={row.paymentMade} 
                        onChange={(e) => handleRowChange(row.id, "paymentMade", e.target.value)} 
                      />
                    ) : (
                      `৳${Number(row.paymentMade).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    )}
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
                <TableCell colSpan={isEditing ? 10 : 9} className="text-center py-6 text-gray-500 font-medium">
                  No ledger records found matching the active criteria.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* MAKE PAYMENT MODAL INSTANCE */}
      <PayFarmerModal 
        isOpen={isMakePaymentOpen}
        onClose={() => setIsMakePaymentOpen(false)}
        onSaveSuccess={fetchDatabase}
        farmers={farmersList}
        cycles={cyclesList}
      />

      {/* COLLECT PAYMENT RECEIPT MODAL INSTANCE */}
      <ReceivePaymentModal
        isOpen={isCollectPaymentOpen}
        onClose={() => setIsCollectPaymentOpen(false)}
        onSaveSuccess={fetchDatabase}
        farmers={farmersList}
        cycles={cyclesList}
      />
    </div>
  );
}