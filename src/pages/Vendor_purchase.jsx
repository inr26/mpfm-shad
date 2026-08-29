import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { supabase } from "@/lib/supabase"; // Ensure path matches your Supabase client setup

import { 
  SyncIcon, 
  AddIcon, 
  CreateIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  UpdateIcon,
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

// Dummy Data Sheet to simulate future Supabase fetching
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
  },
  {
    id: "VP-1002",
    date: "2026-07-28",
    invoice: "INV-2026-089",
    supplier: "Godagari Health Vendors",
    category: "Medical Hardware",
    itemName: "Security Equipment",
    quantity: 12,
    bonus: 0,
    wholesale: 45000,
    vatTotal: 6750,
    discount: 500,
    totalAmount: 51250,
    amountPaid: 25000,
    balanceOwed: 26250,
    status: "Partial",
    paymentMethod: "e-GP Portal",
  }
];

export default function VendorPurchase() {
    const navigate = useNavigate();
    
    // Main state holding the ledger data
    const [purchases, setPurchases] = useState(dummyPurchases);
    
    // State to hold temporary edits before saving to the "database"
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

    // Initialize dropdowns and load data on mount
    useEffect(() => {
        // Extract unique categories and suppliers
        const uniqueCategories = [...new Set(dummyPurchases.map(item => item.category))];
        const uniqueSuppliers = [...new Set(dummyPurchases.map(item => item.supplier))];
        
        setCategories(uniqueCategories);
        setSuppliers(uniqueSuppliers);
        
        fetchPurchasesData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Formats current date as dd-mmm-yyyy
    const handleUpdateDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = today.toLocaleString('en-US', { month: 'short' });
        const year = today.getFullYear();
        setLastUpdated(`${day}-${month}-${year}`);
    };

    // Supabase fetch with dynamic filtering & Dummy Data Fallback
    const fetchPurchasesData = async () => {
        try {
            if (!supabase) return;
            
            // Build dynamic Supabase query base
            let query = supabase.from('vendor_purchases').select('*');

            if (searchCategory) query = query.eq('category', searchCategory);
            if (searchSupplier) query = query.eq('supplier', searchSupplier);
            if (searchFromDate) query = query.gte('date', searchFromDate);
            if (searchToDate) query = query.lte('date', searchToDate);
            
            query = query.order('id', { ascending: false });
            const { data, error } = await query;
            
            if (error) throw error;
            if (data && data.length > 0) {
                setPurchases(data);
            } else {
                setPurchases([]); 
            }
        } catch (error) {
            console.error('Error fetching purchases from Supabase:', error.message);
            
            // FALLBACK logic: filter dummy data
            let filtered = [...dummyPurchases];
            if (searchCategory) filtered = filtered.filter(item => item.category === searchCategory);
            if (searchSupplier) filtered = filtered.filter(item => item.supplier === searchSupplier);
            if (searchFromDate) filtered = filtered.filter(item => item.date >= searchFromDate);
            if (searchToDate) filtered = filtered.filter(item => item.date <= searchToDate);
            
            setPurchases(filtered);
        }
    };

    // Handle Toggling Edit/Save Mode
    const toggleEditMode = async () => {
        if (isEditing) {
            // User clicked 'Save'
            setIsSaving(true);
            try {
                // Save locally first
                setPurchases(editData);
                console.log("Data saved:", editData);
                
                if (supabase) {
                    /* Uncomment when table is ready
                    const { error } = await supabase
                        .from('vendor_purchases')
                        .upsert(editData, { onConflict: 'id' });
                    if (error) throw error;
                    */
                    handleUpdateDate();
                }
            } catch (err) {
                console.error("Supabase request failed:", err.message);
            } finally {
                setIsSaving(false);
            }
        } else {
            // User clicked 'Edit', populate editData with current table data
            setEditData([...purchases]);
        }
        
        setIsEditing(!isEditing);
    };

    // Handle input changes for the rows currently being edited
    const handleInputChange = (e, id, field) => {
        const value = e.target.value;
        setEditData((prevEditData) =>
            prevEditData.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    };

    // Common styling for the inline edit inputs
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
                            {/* Sync */}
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

                            {/* Add Purchase */}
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

                        {/* Edit/Save Cycle */}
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
                
                {/* Responsive Filter Card */}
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
                            <TableHead className="w-[10px]">#</TableHead>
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
                            <TableHead>Cost/Unit</TableHead>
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
                        purchases.map((row, index) => {
                            // If editing, pull the row's state from editData, otherwise use the saved purchases state
                            const activeData = isEditing ? editData.find((d) => d.id === row.id) : row;

                            // Safety fallback if activeData is undefined during rapid toggles
                            if (!activeData) return null;

                            return (
                            <TableRow key={row.id}>
                                <TableCell>{index + 1}</TableCell>
                                
                                {/* Editable Fields based on requirements */}
                                <TableCell>
                                {isEditing ? (
                                    <input type="date" className={baseInputStyle} value={activeData.date} onChange={(e) => handleInputChange(e, row.id, "date")} />
                                ) : (
                                    activeData.date
                                )}
                                </TableCell>
                                <TableCell>
                                {isEditing ? (
                                    <input type="text" className={baseInputStyle} value={activeData.invoice} onChange={(e) => handleInputChange(e, row.id, "invoice")} />
                                ) : (
                                    activeData.invoice
                                )}
                                </TableCell>
                                <TableCell>
                                {isEditing ? (
                                    <input type="text" className={baseInputStyle} value={activeData.supplier} onChange={(e) => handleInputChange(e, row.id, "supplier")} />
                                ) : (
                                    activeData.supplier
                                )}
                                </TableCell>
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
                                    activeData.wholesale
                                )}
                                </TableCell>
                                <TableCell className="text-right">
                                {isEditing ? (
                                    <input type="number" className={numInputStyle} value={activeData.vatTotal} onChange={(e) => handleInputChange(e, row.id, "vatTotal")} />
                                ) : (
                                    activeData.vatTotal
                                )}
                                </TableCell>
                                <TableCell className="text-right">
                                {isEditing ? (
                                    <input type="number" className={numInputStyle} value={activeData.discount} onChange={(e) => handleInputChange(e, row.id, "discount")} />
                                ) : (
                                    activeData.discount
                                )}
                                </TableCell>
                                
                                {/* Non-Editable Auto-Calculated/Static Fields */}
                                <TableCell className="text-right font-semibold">{activeData.totalAmount}</TableCell>

                                {/* Final Editable Field */}
                                <TableCell className="text-right">
                                {isEditing ? (
                                    <input type="number" className={numInputStyle} value={activeData.amountPaid} onChange={(e) => handleInputChange(e, row.id, "amountPaid")} />
                                ) : (
                                    activeData.amountPaid
                                )}
                                </TableCell>

                                {/* Remaining Static Fields */}
                                <TableCell className="text-right">{activeData.balanceOwed}</TableCell>
                                <TableCell>{activeData.status}</TableCell>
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