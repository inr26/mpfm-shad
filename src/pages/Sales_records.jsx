import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  AddIcon, 
  EditIcon, 
  SaveIcon, 
  SearchIcon,
  GoToIcon,
  RemoveIcon 
} from "../components/layout/Icons";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";

export default function SalesRecords() {
    const navigate = useNavigate();

    // Data States
    const [salesData, setSalesData] = useState([]);
    const [originalData, setOriginalData] = useState([]);
    const [lastUpdated, setLastUpdated] = useState("dd-mmm-yyyy");
    
    // Filtering States
    const [searchCategory, setSearchCategory] = useState("");
    const [searchFarmer, setSearchFarmer] = useState("");
    const [searchFromDate, setSearchFromDate] = useState("");
    const [searchToDate, setSearchToDate] = useState("");
    const [dateSortOrder, setDateSortOrder] = useState('desc');
    
    // Dropdowns
    const [categories, setCategories] = useState([]);
    const [farmers, setFarmers] = useState([]);

    // UI States
    const [isEditing, setIsEditing] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        fetchDropdownData();
        handleUpdateDate();
    }, []);

    // Ensure table data is fetched after dropdown options are loaded
    useEffect(() => {
        if (farmers.length > 0 || categories.length > 0) {
            fetchSalesData();
        }
    }, [farmers, categories]);

    const handleUpdateDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = today.toLocaleString('en-US', { month: 'short' });
        setLastUpdated(`${day}-${month}-${today.getFullYear()}`);
    };

    const fetchDropdownData = async () => {
        try {
            const { data: catData, error: catError } = await supabase
                .from('dropdown_options')
                .select('dropdown_value')
                .eq('dropdown_category', 'product_category');
            if (catError) throw catError;
            if (catData) setCategories(catData.map(c => c.dropdown_value));

            const { data: farmerData, error: farmerError } = await supabase
                .from('farmers')
                .select('id, name');
            if (farmerError) throw farmerError;
            if (farmerData) setFarmers(farmerData);

        } catch (error) {
            console.error('Error fetching dropdowns:', error.message);
        }
    };

    const fetchSalesData = async (overrideFilters = null) => {
        try {
            const category = overrideFilters ? overrideFilters.category : searchCategory;
            const farmer = overrideFilters ? overrideFilters.farmer : searchFarmer;
            const fromDate = overrideFilters ? overrideFilters.fromDate : searchFromDate;
            const toDate = overrideFilters ? overrideFilters.toDate : searchToDate;

            let query = supabase.from('view_sales_ledger').select('*');

            // Filters matching view columns
            if (category) query = query.ilike('Category', `%${category}%`);
            if (farmer) query = query.ilike('Farmer', `%${farmer}%`);
            if (fromDate) query = query.gte('Date', fromDate);
            if (toDate) query = query.lte('Date', toDate);
            
            // Execute query
            const { data, error } = await query;
            if (error) throw error;
            
            if (data) {
                setSalesData(data);
                setOriginalData(JSON.parse(JSON.stringify(data)));
                handleUpdateDate();
            }
        } catch (error) {
            console.error('Error fetching sales records:', error.message);
        }
    };

    // Reset search inputs and refresh all table data
    const handleSync = () => {
        setSearchCategory("");
        setSearchFarmer("");
        setSearchFromDate("");
        setSearchToDate("");
        fetchSalesData({ category: "", farmer: "", fromDate: "", toDate: "" });
    };

    // ------------- EDIT & SAVE LOGIC -------------

    const handleCellChange = (index, field, value) => {
        const newData = [...salesData];
        newData[index][field] = value;
        setSalesData(newData);
    };

    const handleSave = async () => {
        setIsUpdating(true);
        try {
            for (let i = 0; i < salesData.length; i++) {
                const current = salesData[i];
                const original = originalData[i];

                // 1. Update Invoice Table (sales_invoices)
                if (
                    current['Invoice Number'] !== original['Invoice Number'] ||
                    current['Date'] !== original['Date'] ||
                    current.farmer_id !== original.farmer_id ||
                    current['Discount'] !== original['Discount'] ||
                    current['Payment'] !== original['Payment']
                ) {
                    await supabase.from('sales_invoices')
                        .update({
                            invoice_no: current['Invoice Number'],
                            date: current['Date'],
                            farmer_id: current.farmer_id === "" ? null : current.farmer_id,
                            discount: parseFloat(current['Discount']) || 0,
                            amount_paid: parseFloat(current['Payment']) || 0
                        })
                        .eq('id', current.invoice_id);
                }

                // 2. Update Items Table (sales_items)
                if (
                    current['Quantity'] !== original['Quantity']
                ) {
                    await supabase.from('sales_items')
                        .update({
                            qty: parseFloat(current['Quantity']) || 0
                        })
                        .eq('id', current.sales_item_id);
                }
            }
            
            await fetchSalesData();
            setIsEditing(false);
            alert("Data successfully saved!");
        } catch (error) {
            console.error("Error saving data:", error.message);
            alert("Failed to save changes. Check console for details.");
        }
        setIsUpdating(false);
    };

    const handleDeleteRow = async (itemId) => {
        if (!window.confirm("Are you sure you want to delete this row?")) return;
        
        try {
            const { error } = await supabase.from('sales_items').delete().eq('id', itemId);
            if (error) throw error;
            
            fetchSalesData();
        } catch (error) {
            console.error("Error deleting row:", error.message);
        }
    };

    // ------------- HELPER RENDERERS -------------

    const renderStockCheck = (status) => {
        if (status === 'OK') return <span className="text-green-600 font-bold">✅ In Stock</span>;
        if (status === 'Low') return <span className="text-yellow-600 font-bold">⚠️ Low Stock</span>;
        if (status === 'Out') return <span className="text-red-500 font-bold">❌ Out of Stock</span>;
        return <span>{status}</span>;
    };
    
    // Sort logic prior to render
    const sortedSalesData = [...salesData].sort((a, b) => {
        const dateA = new Date(a['Date'] || 0).getTime() || 0;
        const dateB = new Date(b['Date'] || 0).getTime() || 0;
        return dateSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    return (
        <div className="space-y-4 max-w-[98%] mx-auto">
            <div>
                <div className="flex justify-between items-center w-full px-2">
                    <div className="flex flex-col text-xl font-bold text-foreground">
                        <span>Sales Ledger</span>
                        <span className="text-sm text-gray-500">Updated: {lastUpdated}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-end gap-1">
                        <div className="flex gap-1 justify-end">
                            <AnimatedIconButton 
                                icon={SyncIcon} 
                                title="Sync Database"
                                animationClass="anim-spin-once"
                                className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                                onClick={handleSync}
                            />
                            <AnimatedIconButton 
                                icon={AddIcon} 
                                title="Go to POS"
                                variant="secondary"
                                className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white"
                                animationClass="anim-pop"
                                animationDuration={300}
                                onClick={() => navigate("/pos")}
                            />
                            {/* Toggle Edit Mode or Save Data */}
                            {isEditing ? (
                                <AnimatedIconButton 
                                    icon={SaveIcon} 
                                    title="Save Updates"
                                    className="bg-okBtn hover:bg-okHoverBtn hover:text-white" 
                                    onClick={handleSave}
                                    disabled={isUpdating}
                                />
                            ) : (
                                <AnimatedIconButton 
                                    icon={EditIcon} 
                                    title="Edit Data"
                                    className="bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white" 
                                    onClick={() => setIsEditing(true)}
                                />
                            )}
                        </div>
                        <AnimatedIconButton 
                            icon={GoToIcon} 
                            title="Process Return" 
                            className="bg-blue-600 hover:bg-blue-700 text-white" 
                            onClick={() => navigate("/returns_refunds")}
                        >
                            Process Return
                        </AnimatedIconButton>
                    </div>
                </div>

                <Card className="w-full p-3 mt-3 shadow-sm border-gray-200">
                    <div className="grid grid-cols-2 md:flex gap-4 items-end">
                        <div className="flex flex-col flex-1">
                            <label className="text-sm font-medium mb-1">Category</label>
                            <input list="cat-opts" className="border rounded-md h-8 px-2 w-full bg-background" value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)} placeholder="All Categories" />
                            <datalist id="cat-opts">{categories.map((c, i) => <option key={i} value={c} />)}</datalist>
                        </div>
                        <div className="flex flex-col flex-1">
                            <label className="text-sm font-medium mb-1">Farmer</label>
                            <input list="far-opts" className="border rounded-md h-8 px-2 w-full bg-background" value={searchFarmer} onChange={(e) => setSearchFarmer(e.target.value)} placeholder="All Farmers" />
                            <datalist id="far-opts">{farmers.map((f, i) => <option key={i} value={f.name} />)}</datalist>
                        </div>
                        <div className="flex flex-col flex-1">
                            <label className="text-sm font-medium mb-1">From</label>
                            <input type="date" className="border rounded-md h-8 px-2 w-full bg-background" value={searchFromDate} onChange={(e) => setSearchFromDate(e.target.value)} />
                        </div>
                        <div className="flex flex-col flex-1">
                            <label className="text-sm font-medium mb-1">To</label>
                            <input type="date" className="border rounded-md h-8 px-2 w-full bg-background" value={searchToDate} onChange={(e) => setSearchToDate(e.target.value)} />
                        </div>
                        <AnimatedIconButton 
                            icon={SearchIcon} 
                            title="Search" 
                            className="bg-searchBtn hover:bg-searchHoverBtn text-black" 
                            onClick={() => fetchSalesData()} 
                        />
                    </div>
                </Card>
            </div>

            <div className="overflow-x-auto rounded-md border mt-4">
                <Table className="sales-table min-w-[1200px]">
                    <TableHeader className="bg-muted">
                        <TableRow>
                            {isEditing && <TableHead className="w-12 text-center">Action</TableHead>}
                            <TableHead>Invoice #</TableHead>
                            <TableHead 
                                onClick={() => setDateSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} 
                                className="cursor-pointer hover:bg-muted/80 select-none"
                            >
                                Date {dateSortOrder === 'asc' ? '↑' : '↓'}
                            </TableHead>
                            <TableHead>Farmer</TableHead>
                            <TableHead>Item Name</TableHead>
                            <TableHead className="text-right">Qty</TableHead>
                            <TableHead className="text-right">Rate</TableHead>
                            <TableHead className="text-right">Sub-Total</TableHead>
                            <TableHead className="text-right">Discount</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="text-right">Payment</TableHead>
                            <TableHead className="text-right">Balance</TableHead>
                            <TableHead className="text-center">Stock Status</TableHead>
                            <TableHead>Category</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedSalesData.map((row) => {
                            const originalIndex = salesData.indexOf(row);
                            return (
                                <TableRow key={row.sales_item_id}>
                                    {isEditing && (
                                        <TableCell className="text-center">
                                            <AnimatedIconButton 
                                                icon={RemoveIcon} 
                                                title="Remove Entry" 
                                                variant="secondary" 
                                                className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white" 
                                                size="icon" 
                                                animationClass="anim-shake" 
                                                animationDuration={300} 
                                                onClick={() => handleDeleteRow(row.sales_item_id)} 
                                                aria-label="Remove Entry"
                                            />
                                        </TableCell>
                                    )}

                                    {/* Invoice No */}
                                    <TableCell>
                                        {isEditing ? (
                                            <input className="w-24 border rounded p-1" value={row['Invoice Number'] || ''} onChange={(e) => handleCellChange(originalIndex, 'Invoice Number', e.target.value)} />
                                        ) : row['Invoice Number']}
                                    </TableCell>
                                    
                                    {/* Date */}
                                    <TableCell>
                                        {isEditing ? (
                                            <input type="date" className="w-32 border rounded p-1" value={row['Date'] || ''} onChange={(e) => handleCellChange(originalIndex, 'Date', e.target.value)} />
                                        ) : row['Date']}
                                    </TableCell>
                                    
                                    {/* Farmer */}
                                    <TableCell>
                                        {isEditing ? (
                                            <select 
                                                className="w-36 border rounded p-1" 
                                                value={row.farmer_id || ''} 
                                                onChange={(e) => handleCellChange(originalIndex, 'farmer_id', e.target.value)}
                                            >
                                                <option value="">Walk-in Customer</option>
                                                {farmers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                                            </select>
                                        ) : row['Farmer']}
                                    </TableCell>
                                    
                                    {/* Item Name */}
                                    <TableCell>
                                        {row['Item Name']}
                                    </TableCell>
                                    
                                    {/* Quantity */}
                                    <TableCell className="text-right">
                                        {isEditing ? (
                                            <input type="number" className="w-16 border rounded p-1 text-right" value={row['Quantity'] || 0} onChange={(e) => handleCellChange(originalIndex, 'Quantity', e.target.value)} />
                                        ) : row['Quantity']}
                                    </TableCell>
                                    
                                    {/* Rate & Sub-Total (Read Only) */}
                                    <TableCell className="text-right">{row['Rate']}</TableCell>
                                    <TableCell className="text-right font-bold">{row['Sub-Total']}</TableCell>
                                    
                                    {/* Discount */}
                                    <TableCell className="text-right">
                                        {isEditing ? (
                                            <input type="number" className="w-20 border rounded p-1 text-right" value={row['Discount'] || 0} onChange={(e) => handleCellChange(originalIndex, 'Discount', e.target.value)} />
                                        ) : row['Discount']}
                                    </TableCell>
                                    
                                    {/* Total (Read Only) */}
                                    <TableCell className="text-right">{row['Total']}</TableCell>
                                    
                                    {/* Payment */}
                                    <TableCell className="text-right">
                                        {isEditing ? (
                                            <input type="number" className="w-20 border rounded p-1 text-right" value={row['Payment'] || 0} onChange={(e) => handleCellChange(originalIndex, 'Payment', e.target.value)} />
                                        ) : row['Payment']}
                                    </TableCell>
                                    
                                    {/* Balance, Stock Status, Category (Read Only) */}
                                    <TableCell className="text-right font-semibold text-red-600">{row['Balance']}</TableCell>
                                    <TableCell className="text-center">{renderStockCheck(row['Stock Status'])}</TableCell>
                                    <TableCell>{row['Category']}</TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}