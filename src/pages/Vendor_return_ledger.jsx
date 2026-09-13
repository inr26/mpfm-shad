import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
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
  SyncIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  SearchIcon,
  GoToIcon
} from "../components/layout/Icons";

export default function VendorReturnsLedger() {
    const navigate = useNavigate();

    // UI States
    const [isEditing, setIsEditing] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    
    // Data States
    const [records, setRecords] = useState([]);
    const [editedRows, setEditedRows] = useState({});

    // Search Filters
    const [searchBill, setSearchBill] = useState("");
    const [searchVendor, setSearchVendor] = useState("");
    const [searchProduct, setSearchProduct] = useState("");
    const [searchFrom, setSearchFrom] = useState("");
    const [searchTo, setSearchTo] = useState("");

    // ==========================================
    // FETCH & SYNC DATA
    // ==========================================
    const fetchData = async () => {
        setIsSearching(true);
        try {
            let query = supabase.from('view_vendor_returns_detail').select('*');

            if (searchBill) query = query.ilike('InvoiceID', `%${searchBill}%`);
            if (searchVendor) query = query.ilike('CompanyName', `%${searchVendor}%`);
            if (searchProduct) query = query.ilike('ProductName', `%${searchProduct}%`);
            if (searchFrom) query = query.gte('Date', searchFrom);
            if (searchTo) query = query.lte('Date', searchTo);

            query = query.order('Date', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;
            
            setRecords(data || []);
            setEditedRows({});
        } catch (error) {
            console.error("Error fetching ledger data:", error.message);
            alert("Failed to sync data: " + error.message);
        } finally {
            setIsSearching(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // ==========================================
    // EDIT & SAVE HANDLERS
    // ==========================================
    const handleEditChange = (index, field, value) => {
        setEditedRows(prev => ({
            ...prev,
            [index]: {
                ...prev[index],
                [field]: value
            }
        }));
    };

    const handleSaveData = async () => {
        if (Object.keys(editedRows).length === 0) {
            setIsEditing(false);
            return;
        }

        setIsUpdating(true);
        try {
            for (const [indexStr, updates] of Object.entries(editedRows)) {
                const index = parseInt(indexStr, 10);
                const row = records[index];

                // 1. Update Vendor Return Items Table using direct primary key
                const itemUpdates = {};
                if (updates.ReturnedQuantity !== undefined) itemUpdates.qty_returned = updates.ReturnedQuantity;
                if (updates.ReturnedBonusQuantity !== undefined) itemUpdates.bonus_qty_returned = updates.ReturnedBonusQuantity;
                if (updates.TotalReturnValue !== undefined) itemUpdates.debit_value = updates.TotalReturnValue;
                if (updates.ReturnReason !== undefined) itemUpdates.return_reason = updates.ReturnReason;

                if (Object.keys(itemUpdates).length > 0) {
                    const { error: itemErr } = await supabase
                        .from('vendor_return_items')
                        .update(itemUpdates)
                        .eq('id', row.ReturnItemID); // Highly efficient direct update
                    
                    if (itemErr) throw itemErr;
                }

                // 2. Update Vendor Returns (Header) Table using direct parent key
                const headerUpdates = {};
                if (updates.AdjustmentMethod !== undefined) headerUpdates.adjustment_method = updates.AdjustmentMethod;
                if (updates.ReturnRemarksOrCourierInfo !== undefined) headerUpdates.remarks = updates.ReturnRemarksOrCourierInfo;

                if (Object.keys(headerUpdates).length > 0) {
                    const { error: vrErr } = await supabase
                        .from('vendor_returns')
                        .update(headerUpdates)
                        .eq('id', row.ReturnID);
                    
                    if (vrErr) throw vrErr;
                }
            }

            alert("Data saved successfully!");
            setIsEditing(false);
            fetchData(); 

        } catch (error) {
            console.error("Error saving updates:", error);
            alert("Error saving updates: " + error.message);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleRemoveRow = async (index) => {
        if (!window.confirm("Are you sure you want to permanently delete this return item?")) return;
        
        const row = records[index];
        try {
            // Delete the specific item using the exact UUID from the view
            const { error: delErr } = await supabase
                .from('vendor_return_items')
                .delete()
                .eq('id', row.ReturnItemID);
                
            if (delErr) throw delErr;
            
            alert("Row successfully deleted.");
            fetchData(); 
        } catch (err) {
            console.error("Delete failed:", err);
            alert("Error deleting data: " + err.message);
        }
    };

    return (
        <div className="relative w-full min-w-[140px] space-y-4">
            {/* Header Actions */}
            <div className="relative flex items-center justify-between pb-1">
                <span className="text-xl font-bold">Products Returned to Suppliers/Vendors</span>
                <div className="flex flex-col sm:flex-row justify-end items-end sm:items-center gap-2 w-full">
                    <div className="flex flex-row sm:flex-row gap-1">
                        <AnimatedIconButton 
                            icon={SyncIcon} 
                            title="Sync Database"
                            animationClass="anim-spin-once"
                            className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                            onClick={fetchData}
                            disabled={isSearching || isUpdating}
                        />
                        <AnimatedIconButton 
                            icon={GoToIcon} 
                            title="Go to Returns Page"
                            variant="default"
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            animationClass="anim-pop"
                            animationDuration={300}
                            onClick={() => navigate("/vendor_returns")}
                        />
                    </div>
                    <div className="flex flex-row items-center gap-2">
                        <AnimatedIconButton 
                            icon={isEditing ? SaveIcon : EditIcon} 
                            title={isEditing ? (isUpdating ? "Saving..." : "Save Data") : "Edit Data"}
                            variant="default"
                            className={
                                isEditing 
                                ? "bg-okBtn hover:bg-okHoverBtn hover:text-white px-4" 
                                : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"
                            }
                            animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
                            animationDuration={isEditing ? 300 : 400}
                            onClick={() => {
                                if (isEditing) handleSaveData();
                                else setIsEditing(true);
                            }}
                            disabled={isUpdating || isSearching}
                        />                        
                    </div>
                </div>
            </div>

            {/* Search Filter Card */}
            <Card className="p-2">
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[repeat(5,minmax(0,1fr))_auto] gap-2 items-end w-full pb-2">
                    <div className="flex flex-col w-full">
                        <label className="text-sm font-medium text-foreground mb-1">Purchase Bill #</label>
                        <input 
                            type="text"
                            placeholder="e.g. PB-2026-101"
                            value={searchBill}
                            onChange={(e) => setSearchBill(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                    </div>
        
                    <div className="flex flex-col w-full">
                        <label className="text-sm font-medium text-foreground mb-1">Vendor Name</label>
                        <input 
                            type="text"
                            placeholder="e.g. Square Pharma..."
                            value={searchVendor}
                            onChange={(e) => setSearchVendor(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                    </div>
        
                    <div className="flex flex-col w-full">
                        <label className="text-sm font-medium text-foreground mb-1">Product</label>
                        <input 
                            type="text"
                            placeholder="e.g. Renamox..."
                            value={searchProduct}
                            onChange={(e) => setSearchProduct(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                    </div>
        
                    <div className="flex flex-col w-full">
                        <label className="text-sm font-medium text-foreground mb-1">From</label>
                        <input 
                            type="date"
                            value={searchFrom}
                            onChange={(e) => setSearchFrom(e.target.value)}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                    </div>
        
                    <div className="flex flex-col w-full">
                        <label className="text-sm font-medium text-foreground mb-1">To</label>
                        <input 
                            type="date"
                            value={searchTo}
                            onChange={(e) => setSearchTo(e.target.value)}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                    </div>
        
                    <div className="flex w-fit justify-end">
                        <AnimatedIconButton 
                            icon={isSearching ? SyncIcon : SearchIcon} 
                            title={isSearching ? "Searching..." : "Search"}
                            variant="default"
                            className="bg-searchBtn hover:bg-searchHoverBtn text-black"
                            animationClass={isSearching ? "anim-spin" : "anim-pop"}
                            animationDuration={300}
                            onClick={fetchData}
                            disabled={isSearching}
                        />
                    </div>
                </CardContent>
            </Card>
            
            {/* Ledger Table */}
            <div className="overflow-x-auto w-full border border-border rounded-md">
                <Table className="w-full whitespace-nowrap">
                    <TableHeader className="bg-muted/30">
                        <TableRow>
                            {isEditing && <TableHead className="w-[50px] text-center">Act</TableHead>}
                            <TableHead>Date</TableHead>
                            <TableHead>Invoice #</TableHead>
                            <TableHead>Product Name</TableHead>
                            <TableHead>Company Name</TableHead>
                            <TableHead className="text-center">Original Inv Qty</TableHead>
                            <TableHead className="text-center">Original Bonus Units</TableHead>
                            <TableHead className="text-center bg-orange-50/20">Returned Qty</TableHead>
                            <TableHead className="text-center bg-orange-50/20">Returned Bonus</TableHead>
                            <TableHead className="text-center">Remaining Qty</TableHead>
                            <TableHead className="text-right">Unit Price</TableHead>
                            <TableHead className="text-right bg-blue-50/20">Total Return Value</TableHead>
                            <TableHead>Return Reason</TableHead>
                            <TableHead>Adjustment Method</TableHead>            
                            <TableHead>Note</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {records.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={isEditing ? 15 : 14} className="text-center py-6 text-muted-foreground font-medium">
                                    No matching ledger records found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            records.map((row, index) => {
                                const editState = editedRows[index] || {};
                                
                                const currentRetQty = editState.ReturnedQuantity !== undefined ? editState.ReturnedQuantity : row.ReturnedQuantity;
                                const currentRetBonus = editState.ReturnedBonusQuantity !== undefined ? editState.ReturnedBonusQuantity : row.ReturnedBonusQuantity;
                                const currentTotalVal = editState.TotalReturnValue !== undefined ? editState.TotalReturnValue : row.TotalReturnValue;
                                const currentReason = editState.ReturnReason !== undefined ? editState.ReturnReason : row.ReturnReason;
                                const currentAdjMethod = editState.AdjustmentMethod !== undefined ? editState.AdjustmentMethod : row.AdjustmentMethod;
                                const currentNote = editState.ReturnRemarksOrCourierInfo !== undefined ? editState.ReturnRemarksOrCourierInfo : row.ReturnRemarksOrCourierInfo;
                                
                                const liveRemainingQty = row.OriginalPurchaseQuantity - currentRetQty;

                                // The specific fix for the React Key error resides here
                                return (
                                    <TableRow key={row.ReturnItemID || index}>
                                        {isEditing && (
                                            <TableCell className="text-center bg-red-50/10">
                                                <AnimatedIconButton
                                                    icon={RemoveIcon}
                                                    title="Remove Entry"
                                                    variant="secondary"
                                                    className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white mx-auto h-7 w-7"
                                                    size="icon"
                                                    animationClass="anim-shake"
                                                    animationDuration={300}
                                                    onClick={() => handleRemoveRow(index)}
                                                />
                                            </TableCell>
                                        )}
                                        <TableCell>{row.Date}</TableCell>
                                        <TableCell className="font-medium">{row.InvoiceID}</TableCell>
                                        <TableCell className="font-medium text-primary">{row.ProductName}</TableCell>
                                        <TableCell>{row.CompanyName}</TableCell>
                                        <TableCell className="text-center">{row.OriginalPurchaseQuantity}</TableCell>
                                        <TableCell className="text-center text-blue-600">{row.BonusUnits}</TableCell>
                                        
                                        <TableCell className="bg-orange-50/10 text-center">
                                            {isEditing ? (
                                                <input 
                                                    type="number" 
                                                    min="0"
                                                    value={currentRetQty}
                                                    onChange={(e) => handleEditChange(index, 'ReturnedQuantity', parseFloat(e.target.value) || 0)}
                                                    className="w-16 border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary text-center mx-auto"
                                                />
                                            ) : <span className="font-bold">{row.ReturnedQuantity}</span>}
                                        </TableCell>

                                        <TableCell className="bg-orange-50/10 text-center">
                                            {isEditing ? (
                                                <input 
                                                    type="number" 
                                                    min="0"
                                                    value={currentRetBonus}
                                                    onChange={(e) => handleEditChange(index, 'ReturnedBonusQuantity', parseFloat(e.target.value) || 0)}
                                                    className="w-16 border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary text-center mx-auto"
                                                />
                                            ) : <span className="font-bold text-amber-600">{row.ReturnedBonusQuantity}</span>}
                                        </TableCell>

                                        <TableCell className="text-center">{liveRemainingQty}</TableCell>
                                        <TableCell className="text-right">৳{Number(row.UnitPrice).toFixed(2)}</TableCell>
                                        
                                        <TableCell className="bg-blue-50/10 text-right">
                                            {isEditing ? (
                                                <input 
                                                    type="number" 
                                                    step="0.01"
                                                    value={currentTotalVal}
                                                    onChange={(e) => handleEditChange(index, 'TotalReturnValue', parseFloat(e.target.value) || 0)}
                                                    className="w-24 border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary text-right ml-auto"
                                                />
                                            ) : <span className="font-bold">৳{Number(row.TotalReturnValue).toFixed(2)}</span>}
                                        </TableCell>

                                        <TableCell>
                                            {isEditing ? (
                                                <select 
                                                    value={currentReason || ""}
                                                    onChange={(e) => handleEditChange(index, 'ReturnReason', e.target.value)}
                                                    className="w-full min-w-[130px] border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary bg-background"
                                                >
                                                    <option value="damaged_supplier">Damaged / Defective</option>
                                                    <option value="near_expiry">Near Expiry Date</option>
                                                    <option value="wrong_item">Incorrect Item Delivered</option>
                                                    <option value="excess_stock">Excess Inventory</option>
                                                </select>
                                            ) : row.ReturnReason}
                                        </TableCell>

                                        <TableCell>
                                            {isEditing ? (
                                                <select 
                                                    value={currentAdjMethod || ""}
                                                    onChange={(e) => handleEditChange(index, 'AdjustmentMethod', e.target.value)}
                                                    className="w-full min-w-[150px] border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary bg-background"
                                                >
                                                    <option value="vendor_ledger">Deduct from Vendor Payable</option>
                                                    <option value="vendor_cash">Direct Cash Refund</option>
                                                    <option value="replacement">Replacement / Exchange</option>
                                                    <option value="adjust_next_bill">Adjust with Next Bill</option>
                                                </select>
                                            ) : row.AdjustmentMethod}
                                        </TableCell>

                                        <TableCell>
                                            {isEditing ? (
                                                <input 
                                                    type="text" 
                                                    value={currentNote || ""}
                                                    onChange={(e) => handleEditChange(index, 'ReturnRemarksOrCourierInfo', e.target.value)}
                                                    className="w-full min-w-[120px] border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary"
                                                    placeholder="Remarks..."
                                                />
                                            ) : row.ReturnRemarksOrCourierInfo}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}