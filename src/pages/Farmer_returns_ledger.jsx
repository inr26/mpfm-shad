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

export default function FarmerReturnsLedger() {
    const navigate = useNavigate();

    // UI & Action States
    const [isEditing, setIsEditing] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [dateSortOrder, setDateSortOrder] = useState('desc');
    
    // Data States
    const [records, setRecords] = useState([]);
    const [editedRows, setEditedRows] = useState({});

    // Dropdown Datalist Options
    const [invoiceOptions, setInvoiceOptions] = useState([]);
    const [farmerOptions, setFarmerOptions] = useState([]);
    const [productOptions, setProductOptions] = useState([]);

    // Search Card Filter States
    const [searchInvoice, setSearchInvoice] = useState("");
    const [searchFarmer, setSearchFarmer] = useState("");
    const [searchProduct, setSearchProduct] = useState("");
    const [searchFrom, setSearchFrom] = useState("");
    const [searchTo, setSearchTo] = useState("");

    // ==========================================
    // INITIAL LOAD & DROPDOWN DATA FETCHING
    // ==========================================
    useEffect(() => {
        fetchDropdownOptions();
        fetchData();
    }, []);

    const fetchDropdownOptions = async () => {
        try {
            // Fetch Invoices
            const { data: invData } = await supabase
                .from('sales_invoices')
                .select('invoice_no')
                .order('invoice_no', { ascending: false });
            if (invData) setInvoiceOptions([...new Set(invData.map(i => i.invoice_no))]);

            // Fetch Farmers / Customers
            const { data: farmerData } = await supabase
                .from('farmers')
                .select('name')
                .order('name', { ascending: true });
            if (farmerData) setFarmerOptions([...new Set(farmerData.map(f => f.name))]);

            // Fetch Products
            const { data: prodData } = await supabase
                .from('products')
                .select('item_name')
                .order('item_name', { ascending: true });
            if (prodData) setProductOptions([...new Set(prodData.map(p => p.item_name))]);

        } catch (err) {
            console.error("Error fetching search dropdown options:", err);
        }
    };

    // ==========================================
    // FETCH & SEARCH DATA
    // ==========================================
    const fetchData = async () => {
        setIsSearching(true);
        try {
            let query = supabase.from('view_farmer_returns_detail').select('*');

            // Corrected to match SQL View column aliases
            if (searchInvoice.trim()) {
                query = query.ilike('InvoiceID', `%${searchInvoice.trim()}%`);
            }
            if (searchFarmer.trim()) {
                query = query.ilike('FarmerName', `%${searchFarmer.trim()}%`);
            }
            if (searchProduct.trim()) {
                query = query.ilike('ProductName', `%${searchProduct.trim()}%`);
            }
            if (searchFrom) {
                query = query.gte('Date', searchFrom);
            }
            if (searchTo) {
                query = query.lte('Date', searchTo);
            }

            query = query.order('Date', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;
            
            setRecords(data || []);
            setEditedRows({}); // Clear inline edits on sync/search
        } catch (error) {
            console.error("Error fetching farmer returns ledger:", error.message);
            alert("Failed to load records: " + error.message);
        } finally {
            setIsSearching(false);
        }
    };

    // ==========================================
    // SYNC DATABASE & RESET FILTERS
    // ==========================================
    const handleSync = () => {
        setSearchInvoice("");
        setSearchFarmer("");
        setSearchProduct("");
        setSearchFrom("");
        setSearchTo("");
        fetchData();
    };

    // ==========================================
    // EDIT & SAVE HANDLERS
    // ==========================================
    const handleEditChange = (returnItemId, field, value) => {
        setEditedRows(prev => ({
            ...prev,
            [returnItemId]: {
                ...prev[returnItemId],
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
            for (const [returnItemId, updates] of Object.entries(editedRows)) {
                const row = records.find(r => r.ReturnItemID === returnItemId);
                if (!row) continue;

                // 1. Update farmer_return_items (Item-level changes)
                const itemUpdates = {};
                if (updates.ReturnedQuantity !== undefined) itemUpdates.qty_returned = Number(updates.ReturnedQuantity);
                if (updates.TotalReturnValue !== undefined) itemUpdates.refund_value = Number(updates.TotalReturnValue);
                if (updates.ReturnReason !== undefined) itemUpdates.inventory_action = updates.ReturnReason;

                if (Object.keys(itemUpdates).length > 0) {
                    const { error: itemErr } = await supabase
                        .from('farmer_return_items')
                        .update(itemUpdates)
                        .eq('id', row.ReturnItemID);
                    
                    if (itemErr) throw itemErr;
                }

                // 2. Update farmer_returns (Header-level changes)
                const headerUpdates = {};
                if (updates.AdjustmentMethod !== undefined) headerUpdates.compensation_method = updates.AdjustmentMethod;
                if (updates.Note !== undefined) headerUpdates.notes = updates.Note;

                if (Object.keys(headerUpdates).length > 0) {
                    const { error: headErr } = await supabase
                        .from('farmer_returns')
                        .update(headerUpdates)
                        .eq('id', row.ReturnID); // Corrected to ReturnID matching SQL view
                    
                    if (headErr) throw headErr;
                }
            }

            alert("Data updated successfully!");
            setIsEditing(false);
            fetchData(); // Refresh view
        } catch (error) {
            console.error("Error saving return edits:", error);
            alert("Error saving edits: " + error.message);
        } finally {
            setIsUpdating(false);
        }
    };

    // ==========================================
    // ROW DELETION
    // ==========================================
    const handleRemoveRow = async (returnItemId) => {
        if (!window.confirm("Are you sure you want to permanently delete this return record?")) return;

        try {
            const { error } = await supabase
                .from('farmer_return_items')
                .delete()
                .eq('id', returnItemId);

            if (error) throw error;

            alert("Record deleted successfully.");
            fetchData();
        } catch (err) {
            console.error("Delete failed:", err);
            alert("Error deleting record: " + err.message);
        }
    };
    
    // Sort logic prior to render
    const sortedRecords = [...records].sort((a, b) => {
        const dateA = new Date(a.Date || 0).getTime() || 0;
        const dateB = new Date(b.Date || 0).getTime() || 0;
        return dateSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    return (
        <div className="relative w-full min-w-[140px] space-y-4">
            {/* Top Bar Navigation & Actions */}
            <div className="relative flex items-center justify-between pb-1">
                <span className="text-xl font-bold">Products Returned by Customers</span>
                <div className="flex gap-1 flex-col sm:flex-row">
                    <div className="flex flex-row sm:flex-row gap-1">
                        {/* Sync Button */}
                        <AnimatedIconButton 
                            icon={SyncIcon} 
                            title="Sync Database & Reset Filters"
                            animationClass="anim-spin-once"
                            className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                            onClick={handleSync}
                            disabled={isSearching || isUpdating}
                        />
                        {/* Go to Return Action */}
                        <AnimatedIconButton 
                            icon={GoToIcon} 
                            title="Go to Return Page"
                            variant="default"
                            className="bg-blue-600 hover:bg-blue-700 hover:text-white text-black"
                            animationClass="anim-pop"
                            animationDuration={300}
                            onClick={() => navigate("/returns_refunds")}
                        />
                    </div>
                    <div className="flex justify-end items-center w-full">
                        {/* Toggle: Edit / Save Data */}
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
                    {/* Invoice # */}
                    <div className="flex flex-col w-full">
                        <label htmlFor="search-invoice" className="text-sm font-medium text-foreground mb-1">Invoice #</label>
                        <input 
                            id="search-invoice"
                            list="invoice-datalist"
                            type="text"
                            placeholder="e.g. 1001"
                            value={searchInvoice}
                            onChange={(e) => setSearchInvoice(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                        <datalist id="invoice-datalist">
                            {invoiceOptions.map((inv, idx) => (
                                <option key={idx} value={inv} />
                            ))}
                        </datalist>
                    </div>
        
                    {/* Customer / Farmer Name */}
                    <div className="flex flex-col w-full">
                        <label htmlFor="search-farmer" className="text-sm font-medium text-foreground mb-1">Customer / Farmer</label>
                        <input 
                            id="search-farmer"
                            list="farmer-datalist"
                            type="text"
                            placeholder="e.g. Rahim..."
                            value={searchFarmer}
                            onChange={(e) => setSearchFarmer(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                        <datalist id="farmer-datalist">
                            {farmerOptions.map((farmer, idx) => (
                                <option key={idx} value={farmer} />
                            ))}
                        </datalist>
                    </div>
        
                    {/* Product Name */}
                    <div className="flex flex-col w-full">
                        <label htmlFor="search-product" className="text-sm font-medium text-foreground mb-1">Product</label>
                        <input 
                            id="search-product"
                            list="product-datalist"
                            type="text"
                            placeholder="e.g. Renamox..."
                            value={searchProduct}
                            onChange={(e) => setSearchProduct(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                        <datalist id="product-datalist">
                            {productOptions.map((prod, idx) => (
                                <option key={idx} value={prod} />
                            ))}
                        </datalist>
                    </div>
        
                    {/* From Date */}
                    <div className="flex flex-col w-full">
                        <label htmlFor="search-from" className="text-sm font-medium text-foreground mb-1">From</label>
                        <input 
                            id="search-from"
                            type="date"
                            value={searchFrom}
                            onChange={(e) => setSearchFrom(e.target.value)}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                    </div>
        
                    {/* To Date */}
                    <div className="flex flex-col w-full">
                        <label htmlFor="search-to" className="text-sm font-medium text-foreground mb-1">To</label>
                        <input 
                            id="search-to"
                            type="date"
                            value={searchTo}
                            onChange={(e) => setSearchTo(e.target.value)}
                            className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                    </div>
        
                    {/* Search Button */}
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
            
            {/* Table Area */}
            <div className="overflow-x-auto w-full border border-border rounded-md">
                <Table className="w-full whitespace-nowrap">
                    <TableHeader className="bg-muted/30">
                        <TableRow>
                            {isEditing && <TableHead className="w-[50px] text-center">Act</TableHead>}
                            <TableHead 
                                onClick={() => setDateSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} 
                                className="cursor-pointer hover:bg-muted/80 select-none"
                            >
                                Date {dateSortOrder === 'asc' ? '↑' : '↓'}
                            </TableHead>
                            <TableHead>Invoice #</TableHead>
                            <TableHead>Customer / Farmer</TableHead>
                            <TableHead>Product Name</TableHead>
                            <TableHead className="text-center">Original Inv Qty</TableHead>
                            <TableHead className="text-center bg-orange-50/20">Returned Quantity</TableHead>
                            <TableHead className="text-center">Remaining Quantity</TableHead>
                            <TableHead className="text-right">Unit Price</TableHead>
                            <TableHead className="text-right bg-blue-50/20">Total Return Value</TableHead>
                            <TableHead>Return Reason</TableHead>
                            <TableHead>Adjustment Method</TableHead>            
                            <TableHead>Note</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedRecords.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={isEditing ? 13 : 12} className="text-center py-6 text-muted-foreground font-medium">
                                    No matching return records found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedRecords.map((row) => {
                                const editState = editedRows[row.ReturnItemID] || {};
                                
                                // Map variables accurately to the SQL view aliases
                                const currentRetQty = editState.ReturnedQuantity !== undefined ? editState.ReturnedQuantity : row.ReturnedQuantity;
                                const currentReturnValue = editState.TotalReturnValue !== undefined ? editState.TotalReturnValue : row.TotalRefundValue;
                                const currentReason = editState.ReturnReason !== undefined ? editState.ReturnReason : row.InventoryAction;
                                const currentAdjMethod = editState.AdjustmentMethod !== undefined ? editState.AdjustmentMethod : row.CompensationMethod;
                                const currentNote = editState.Note !== undefined ? editState.Note : row.Notes;
                                
                                // Live recalculation of remaining quantity during editing
                                const liveRemainingQty = (Number(row.OriginalSalesQuantity) || 0) - (Number(currentRetQty) || 0);

                                return (
                                    <TableRow key={row.ReturnItemID}>
                                        {/* Action Column for Deletion */}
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
                                                    onClick={() => handleRemoveRow(row.ReturnItemID)}
                                                />
                                            </TableCell>
                                        )}
                                        <TableCell>{row.Date}</TableCell>
                                        <TableCell className="font-medium">{row.InvoiceID}</TableCell>
                                        <TableCell>{row.FarmerName}</TableCell>
                                        <TableCell className="font-medium text-primary">{row.ProductName}</TableCell>
                                        <TableCell className="text-center">{row.OriginalSalesQuantity}</TableCell>
                                        
                                        {/* Returned Quantity Cell */}
                                        <TableCell className="bg-orange-50/10 text-center">
                                            {isEditing ? (
                                                <input 
                                                    type="number" 
                                                    min="0"
                                                    max={row.OriginalSalesQuantity}
                                                    value={currentRetQty}
                                                    onChange={(e) => handleEditChange(row.ReturnItemID, 'ReturnedQuantity', e.target.value)}
                                                    className="w-16 border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary text-center mx-auto"
                                                />
                                            ) : (
                                                <span className="font-bold">{row.ReturnedQuantity}</span>
                                            )}
                                        </TableCell>

                                        {/* Remaining Quantity (Calculated) */}
                                        <TableCell className="text-center font-medium">{liveRemainingQty}</TableCell>
                                        
                                        {/* Unit Price */}
                                        <TableCell className="text-right">৳{Number(row.UnitPrice).toFixed(2)}</TableCell>
                                        
                                        {/* Total Return Value Cell */}
                                        <TableCell className="bg-blue-50/10 text-right">
                                            {isEditing ? (
                                                <input 
                                                    type="number" 
                                                    step="0.01"
                                                    value={currentReturnValue}
                                                    onChange={(e) => handleEditChange(row.ReturnItemID, 'TotalReturnValue', e.target.value)}
                                                    className="w-24 border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary text-right ml-auto"
                                                />
                                            ) : (
                                                <span className="font-bold">৳{Number(row.TotalRefundValue).toFixed(2)}</span>
                                            )}
                                        </TableCell>

                                        {/* Return Reason Cell */}
                                        <TableCell>
                                            {isEditing ? (
                                                <select 
                                                    value={currentReason || ""}
                                                    onChange={(e) => handleEditChange(row.ReturnItemID, 'ReturnReason', e.target.value)}
                                                    className="w-full min-w-[130px] border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary bg-background"
                                                >
                                                    <option value="restock">Restock to Inventory</option>
                                                    <option value="damaged">Damaged / Discard</option>
                                                    <option value="expired">Expired</option>
                                                </select>
                                            ) : (
                                                row.InventoryAction
                                            )}
                                        </TableCell>

                                        {/* Adjustment Method Cell */}
                                        <TableCell>
                                            {isEditing ? (
                                                <select 
                                                    value={currentAdjMethod || ""}
                                                    onChange={(e) => handleEditChange(row.ReturnItemID, 'AdjustmentMethod', e.target.value)}
                                                    className="w-full min-w-[140px] border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary bg-background"
                                                >
                                                    <option value="cash_refund">Cash Refund</option>
                                                    <option value="adjust_ledger">Adjust Customer Ledger</option>
                                                    <option value="credit_note">Store Credit / Note</option>
                                                </select>
                                            ) : (
                                                row.CompensationMethod
                                            )}
                                        </TableCell>

                                        {/* Note Cell */}
                                        <TableCell>
                                            {isEditing ? (
                                                <input 
                                                    type="text" 
                                                    value={currentNote || ""}
                                                    onChange={(e) => handleEditChange(row.ReturnItemID, 'Note', e.target.value)}
                                                    className="w-full min-w-[120px] border border-input rounded p-1 text-sm focus:ring-1 focus:ring-primary"
                                                    placeholder="Remarks..."
                                                />
                                            ) : (
                                                row.Notes
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}