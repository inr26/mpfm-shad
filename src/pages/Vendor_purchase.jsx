import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { supabase } from "@/lib/supabase"; 

import { 
  SyncIcon, 
  AddIcon, 
  EditIcon, 
  SaveIcon, 
  SearchIcon 
} from "../components/layout/Icons";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Card } from "@/components/ui/card";

// Dummy Data Fallback
const dummyPurchases = [
  {
    id: "VP-1001",
    date: "2026-08-15",
    invoice: "INV-2026-001",
    supplier: "Meghna Corporation",
    category: "Audit Supplies",
    itemName: "Standard Ledger Books",
    quantity: 50,
    bonus: 5,
    wholesale: 1500,
    vatTotal: 225,
    discount: 100,
    totalAmount: 1625,
    amountPaid: 1625,
    balanceOwed: 0,
    status: "Paid",
    paymentMethod: "Bank Transfer",
    purchaseCostPerUnit: 29.54
  }
];

export default function VendorPurchase() {
    const navigate = useNavigate();
    
    const [purchases, setPurchases] = useState([]);
    const [editData, setEditData] = useState([]);
    
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [lastUpdated, setLastUpdated] = useState("dd-mmm-yyyy");

    // Filtering States
    const [searchCategory, setSearchCategory] = useState("");
    const [searchSupplier, setSearchSupplier] = useState("");
    const [searchFromDate, setSearchFromDate] = useState("");
    const [searchToDate, setSearchToDate] = useState("");

    // Dropdown Data States
    const [categories, setCategories] = useState([]);
    const [suppliers, setSuppliers] = useState([]);

    useEffect(() => {
        fetchPurchasesData();
        handleUpdateDate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleUpdateDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = today.toLocaleString('en-US', { month: 'short' });
        const year = today.getFullYear();
        setLastUpdated(`${day}-${month}-${year}`);
    };

    const fetchPurchasesData = async () => {
        try {
            if (!supabase) {
                console.warn("Supabase client not connected. Using fallback data.");
                setPurchases(dummyPurchases);
                return;
            }
            
            // 1. Fetch Line Items and Join the Parent Invoice Header
            let query = supabase
                .from('vendor_purchase_items')
                .select(`
                    *,
                    vendor_invoices!inner (
                        date,
                        invoice_no,
                        supplier,
                        payment_method,
                        grand_total,
                        amount_paid,
                        balance_owed,
                        status
                    )
                `)
                .order('created_at', { ascending: false });

            // Apply Filters (filtering on joined table requires specific syntax)
            if (searchCategory) query = query.eq('category', searchCategory);
            if (searchSupplier) query = query.eq('vendor_invoices.supplier', searchSupplier);
            if (searchFromDate) query = query.gte('vendor_invoices.date', searchFromDate);
            if (searchToDate) query = query.lte('vendor_invoices.date', searchToDate);
            
            const { data, error } = await query;
            
            if (error) throw error;
            
            if (data && data.length > 0) {
                // Flatten relational data for the UI Table
                const formattedData = data.map(item => ({
                    id: item.id,
                    invoice_id: item.invoice_id,
                    date: item.vendor_invoices.date,
                    invoice: item.vendor_invoices.invoice_no,
                    supplier: item.vendor_invoices.supplier,
                    category: item.category,
                    itemName: item.item_name,
                    quantity: item.qty_unit,
                    bonus: item.bonus_unit,
                    wholesale: item.wholesale_price,
                    vatTotal: item.allocated_vat,
                    discount: item.allocated_discount,
                    totalAmount: item.line_total,
                    amountPaid: item.vendor_invoices.amount_paid,
                    balanceOwed: item.vendor_invoices.balance_owed,
                    purchaseCostPerUnit: item.purchase_cost_per_unit, // <-- FIXED THIS LINE
                    status: item.vendor_invoices.status,
                    paymentMethod: item.vendor_invoices.payment_method
                }));
                
                setPurchases(formattedData);

                // Populate dynamic dropdowns from fetched data
                setCategories([...new Set(formattedData.map(item => item.category))]);
                setSuppliers([...new Set(formattedData.map(item => item.supplier))]);
            } else {
                setPurchases([]); 
            }
        } catch (error) {
            console.error('Error fetching relational data:', error.message);
            setPurchases(dummyPurchases);
        }
    };

    const toggleEditMode = async () => {
        if (isEditing) {
            setIsSaving(true);
            try {
                // Warning: Inline editing on relational data requires complex recalculations.
                // Currently, this only saves changes locally for preview. 
                // To update Supabase safely, you must trigger a full proration recalculation 
                // or restrict editing to non-calculated fields (like item_name or category).
                setPurchases(editData);
                handleUpdateDate();
            } catch (err) {
                console.error("Save failed:", err.message);
            } finally {
                setIsSaving(false);
            }
        } else {
            setEditData([...purchases]);
        }
        setIsEditing(!isEditing);
    };

    const handleInputChange = (e, id, field) => {
        const value = e.target.value;
        setEditData((prevEditData) =>
            prevEditData.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    };

    const baseInputStyle = "w-full bg-transparent border-b focus:border-border hover:border-border/50 focus:outline-none px-1 py-0.5 transition-colors";
    const numInputStyle = `${baseInputStyle} text-right w-20`;

    return (
        <div className="space-y-4 max-w-[98%] mx-auto">
            <div>
                <div className="flex justify-between items-center w-full px-2">
                    <div className="flex flex-col text-xl font-bold text-foreground">
                        <span>Vendor Purchases</span>
                        <span className="text-sm text-gray-500 select-none">
                            Updated: {lastUpdated}
                        </span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-1">
                        <div className="flex flex-row sm:flex-row gap-1">
                            <AnimatedIconButton 
                                icon={SyncIcon} 
                                title="Sync Database"
                                animationClass="anim-spin-once"
                                className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                                onClick={(e) => {
                                    const btn = e.currentTarget;
                                    btn.classList.add('running');
                                    setTimeout(() => btn.classList.remove('running'), 1200);
                                    fetchPurchasesData();
                                    handleUpdateDate();
                                }}
                            />
                            <AnimatedIconButton 
                                icon={AddIcon} 
                                title="Add Purchase"
                                variant="secondary"
                                className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white"
                                animationClass="anim-pop"
                                animationDuration={300}
                                onClick={() => navigate("/purchase_entry")}
                            />
                        </div>

                        <AnimatedIconButton 
                            icon={isEditing ? SaveIcon : EditIcon} 
                            title={isEditing ? 'Save' : 'Edit'}
                            variant={isEditing ? "default" : "default"}
                            disabled={isSaving}
                            className={isEditing ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"}
                            animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
                            animationDuration={isEditing ? 300 : 400}
                            onClick={toggleEditMode}
                        />
                    </div>
                </div>
                
                <Card className="w-full p-2 mt-2">
                    <div className="grid grid-cols-2 md:flex md:flex-row gap-4 items-end w-full">
                        <div className="flex flex-col flex-1 w-full">
                            <label htmlFor="search-category" className="text-sm font-medium text-gray-600 mb-1">Category</label>
                            <select 
                                id="search-category" 
                                className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full"
                                value={searchCategory}
                                onChange={(e) => setSearchCategory(e.target.value)}
                            >
                                <option value="">All Categories</option>
                                {categories.map((cat, index) => (
                                    <option key={index} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="flex flex-col flex-1 w-full">
                            <label htmlFor="search-supplier" className="text-sm font-medium text-gray-600 mb-1">Supplier</label>
                            <select 
                                id="search-supplier" 
                                className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full"
                                value={searchSupplier}
                                onChange={(e) => setSearchSupplier(e.target.value)}
                            >
                                <option value="">All Suppliers</option>
                                {suppliers.map((supplier, index) => (
                                    <option key={index} value={supplier}>{supplier}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="flex flex-col flex-1 w-full">
                            <label htmlFor="search-from" className="text-sm font-medium text-gray-600 mb-1">From</label>
                            <input 
                                id="search-from"
                                className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full" 
                                type="date" 
                                value={searchFromDate} 
                                onChange={(e) => setSearchFromDate(e.target.value)} 
                            />
                        </div>
                        
                        <div className="flex flex-col flex-1 w-full">
                            <label htmlFor="search-to" className="text-sm font-medium text-gray-600 mb-1">To</label>
                            <input 
                                id="search-to"
                                className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full" 
                                type="date" 
                                value={searchToDate} 
                                onChange={(e) => setSearchToDate(e.target.value)} 
                            />
                        </div>
                        
                        <div className="col-span-2 md:col-span-1 md:w-auto mt-2 md:mt-0 flex ">
                            <AnimatedIconButton 
                                icon={SearchIcon} 
                                title="Search"
                                variant="default"
                                className="bg-searchBtn hover:bg-searchHoverBtn text-black px-6 py-2"
                                size="icon"
                                animationClass="anim-pop"
                                animationDuration={300}
                                onClick={fetchPurchasesData}
                                aria-label="Search"
                            />
                        </div>
                    </div>
                </Card>
            </div>
            
            <div className="vendor-purchase-container table-container mt-4">
                <Table className="vendor-purchase-table table-body">
                    <TableHeader className="bg-muted rounded-md">
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Invoice #</TableHead>
                            <TableHead>Supplier</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Item name</TableHead>
                            <TableHead className="text-right">Qty / Unit</TableHead>
                            <TableHead className="text-right">Bonus Unit</TableHead>
                            <TableHead className="text-right">Wholesale ৳</TableHead>
                            <TableHead className="text-right">VAT (Total)</TableHead>
                            <TableHead className="text-right">Discount</TableHead>
                            <TableHead className="text-right">Total Amount</TableHead>
                            <TableHead className="text-right">Amount Paid</TableHead>
                            <TableHead className="text-right">Balance Owed</TableHead>
                            <TableHead className="text-right text-wrap">Purchase Cost/Unit</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Payment Method</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {purchases.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan="16" className="text-center py-4 text-muted-foreground">
                                No purchases found.
                            </TableCell>
                        </TableRow>
                        ) : (
                        purchases.map((row) => {
                            const activeData = isEditing ? editData.find((d) => d.id === row.id) : row;
                            if (!activeData) return null;

                            return (
                            <TableRow key={row.id}>
                                {/* Header Fields (Locked for data integrity during inline edits) */}
                                <TableCell>{activeData.date}</TableCell>
                                <TableCell>{activeData.invoice}</TableCell>
                                <TableCell>{activeData.supplier}</TableCell>

                                {/* Line Item Fields (Editable) */}
                                <TableCell>
                                {isEditing ? (
                                    <input type="text" className={baseInputStyle} value={activeData.category} onChange={(e) => handleInputChange(e, row.id, "category")} />
                                ) : (
                                    activeData.category
                                )}
                                </TableCell>
                                <TableCell>
                                {isEditing ? (
                                    <input type="text" className={baseInputStyle} value={activeData.itemName} onChange={(e) => handleInputChange(e, row.id, "itemName")} />
                                ) : (
                                    activeData.itemName
                                )}
                                </TableCell>
                                <TableCell className="text-right">
                                {isEditing ? (
                                    <input type="number" className={numInputStyle} value={activeData.quantity} onChange={(e) => handleInputChange(e, row.id, "quantity")} />
                                ) : (
                                    activeData.quantity
                                )}
                                </TableCell>
                                <TableCell className="text-right">
                                {isEditing ? (
                                    <input type="number" className={numInputStyle} value={activeData.bonus} onChange={(e) => handleInputChange(e, row.id, "bonus")} />
                                ) : (
                                    activeData.bonus
                                )}
                                </TableCell>
                                <TableCell className="text-right">
                                {isEditing ? (
                                    <input type="number" className={numInputStyle} value={activeData.wholesale} onChange={(e) => handleInputChange(e, row.id, "wholesale")} />
                                ) : (
                                    Number(activeData.wholesale).toFixed(2)
                                )}
                                </TableCell>
                                
                                <TableCell className="text-right">{Number(activeData.vatTotal).toFixed(2)}</TableCell>
                                <TableCell className="text-right">{Number(activeData.discount).toFixed(2)}</TableCell>
                                <TableCell className="text-right font-semibold">{Number(activeData.totalAmount).toFixed(2)}</TableCell>
                                
                                {/* Header Fields (Locked) */}
                                <TableCell className="text-right">{Number(activeData.amountPaid).toFixed(2)}</TableCell>
                                <TableCell className="text-right">{Number(activeData.balanceOwed).toFixed(2)}</TableCell>
                                
                                <TableCell className="text-right font-bold text-blue-600 dark:text-blue-400">
                                    {Number(activeData.purchaseCostPerUnit).toFixed(2)}
                                </TableCell>
                                
                                <TableCell className={`font-semibold ${
                                    activeData.status?.toLowerCase() === 'paid' ? 'text-green-600 dark:text-green-400' : 
                                    activeData.status?.toLowerCase() === 'due' ? 'text-red-600 dark:text-red-400' : 
                                    'text-gray-600 dark:text-gray-400'
                                }`}>
                                    {activeData.status}
                                </TableCell>
                                <TableCell>{activeData.paymentMethod}</TableCell>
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