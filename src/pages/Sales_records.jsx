import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { SyncIcon, AddIcon, EditIcon, SaveIcon, RemoveIcon, UpdateIcon } from "../components/layout/Icons";
import { supabase } from "@/lib/supabase"; // Ensure path matches your Supabase client setup

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const dummySalesRecords = [
  { id: '1035-1', invoice: '1035', date: '06/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Ativet 60ml', quantity: 1, rate: 150.00, subTotal: '150.00', discount: '', total: '', payment: '0.00', balance: '', notes: '', stockCheck: 'OK', category: 'Medicine', wholesaleRate: '131.84', totalInvestCost: '131.84' },
  { id: '1036-1', invoice: '1036', date: '07/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Vushi (ভুষি)', quantity: 10, rate: 300.00, subTotal: '3,000.00', discount: '', total: '3,000.00', payment: '3,000.00', balance: '', notes: '', stockCheck: 'LOW STOCK: Only 0 remaining', category: 'Supplies', wholesaleRate: '300.00', totalInvestCost: '3,000.00' },
  { id: '1038-1', invoice: '1038', date: '12/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Dmeria Vet Solution 100ml', quantity: 1, rate: 650.00, subTotal: '650.00', discount: '', total: '1,115.00', payment: '1,115.00', balance: '', notes: '', stockCheck: 'OK', category: 'Medicine', wholesaleRate: '550.00', totalInvestCost: '550.00' },
  { id: '1038-2', invoice: '1038', date: '12/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Renamox 30% Powder 100gm', quantity: 1, rate: 245.00, subTotal: '245.00', discount: '', total: '', payment: '0.00', balance: '', notes: '', stockCheck: 'OK', category: 'Medicine', wholesaleRate: '198.65', totalInvestCost: '198.65' },
  { id: '1038-3', invoice: '1038', date: '12/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Renaflox Pow. 100gm', quantity: 1, rate: 220.00, subTotal: '220.00', discount: '', total: '', payment: '0.00', balance: '', notes: '', stockCheck: 'OK', category: 'Medicine', wholesaleRate: '182.62', totalInvestCost: '182.62' },
  { id: '1039-1', invoice: '1039', date: '13/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Dmeria Vet Solution 100ml', quantity: 1, rate: 650.00, subTotal: '650.00', discount: '', total: '870.00', payment: '870.00', balance: '', notes: '', stockCheck: 'OK', category: 'Medicine', wholesaleRate: '550.00', totalInvestCost: '550.00' },
  { id: '1039-2', invoice: '1039', date: '13/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Renaflox Pow. 100gm', quantity: 1, rate: 220.00, subTotal: '220.00', discount: '', total: '', payment: '0.00', balance: '', notes: '', stockCheck: 'OK', category: 'Medicine', wholesaleRate: '182.62', totalInvestCost: '182.62' },
  { id: '1041-1', invoice: '1041', date: '13/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Protimin Vet 500ml', quantity: 1, rate: 500.00, subTotal: '500.00', discount: '', total: '900.00', payment: '900.00', balance: '', notes: '', stockCheck: 'LOW STOCK: Only 5 remaining', category: 'Medicine', wholesaleRate: '435.00', totalInvestCost: '435.00' },
  { id: '1041-2', invoice: '1041', date: '13/01/2026', farmerName: 'Jobayer Ahmed Rai', itemName: 'Ativet 60ml', quantity: 1, rate: 150.00, subTotal: '150.00', discount: '', total: '', payment: '0.00', balance: '', notes: '', stockCheck: 'LOW STOCK: Only 0 remaining', category: 'Medicine', wholesaleRate: '131.84', totalInvestCost: '131.84' },
];

export default function SalesRecords() {
    const [salesData, setSalesData] = useState(dummySalesRecords);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [lastUpdated, setLastUpdated] = useState("dd-mmm-yyyy");
    const navigate = useNavigate();

    // Formats current date as dd-mmm-yyyy
    const handleUpdateDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = today.toLocaleString('en-US', { month: 'short' });
        const year = today.getFullYear();
        setLastUpdated(`${day}-${month}-${year}`);
    };

    // Blueprint for fetching initial data from Supabase
    useEffect(() => {
        /*
        const fetchSalesData = async () => {
            try {
                if (!supabase) return;
                const { data, error } = await supabase
                    .from('sales_records') // Match your future table name here
                    .select('*')
                    .order('invoice', { ascending: false });
                
                if (error) throw error;
                if (data && data.length > 0) setSalesData(data);
            } catch (error) {
                console.error('Error fetching sales records from Supabase:', error.message);
            }
        };
        fetchSalesData();
        */
    }, []);

    const toggleEditMode = async () => {
        if (isEditing) {
            // User clicked 'Save Cycle Data'
            setIsSaving(true);
            try {
                if (supabase) {
                    /* Uncomment this block when your Supabase 'sales_records' table is created
                    const { error } = await supabase
                        .from('sales_records')
                        .upsert(salesData, { onConflict: 'id' });

                    if (error) throw error;
                    */
                    console.log("Successfully saved updated sales records!");
                    handleUpdateDate(); // Update sync timestamp on successful save
                }
            } catch (err) {
                console.error("Supabase request failed:", err.message);
            } finally {
                setIsSaving(false);
            }
        }
        
        setIsEditing(!isEditing);
    };

    const handleInputChange = (id, field, value) => {
        setSalesData(prevData =>
            prevData.map(row => (row.id === id ? { ...row, [field]: value } : row))
        );
    };

    // Helper to render OK (green) or Low Stock (orange) badges
    const renderStockCheck = (status) => {
        if (status === 'OK') {
            return <span className="sr-stock-ok">✅ {status}</span>;
        }
        return <span className="sr-stock-low">⚠️ {status}</span>;
    };

    // Common styling for the inline edit inputs
    const baseInputStyle = "w-full bg-transparent border-b focus:border-border hover:border-border/50 focus:outline-none px-1 py-0.5 transition-colors";
    const numInputStyle = `${baseInputStyle} text-right`;

    return (
        <div className="space-y-4 max-w-[98%] mx-auto">
            <div className="flex justify-between items-center w-full px-2">
                <div className="flex flex-col text-xl font-bold text-foreground">
                    <span>
                        Sales Records
                    </span>
                    <span className="text-sm text-gray-500 select-none">
                        Updated: {lastUpdated}
                    </span>
                </div>
                <div className="flex items-center gap-2">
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
                            console.log("Syncing Data...");
                            handleUpdateDate();
                        }}
                    />

                    {/* Add - Routes to POS */}
                    <AnimatedIconButton 
                        icon={AddIcon} 
                        title="Open POS"
                        variant="secondary"
                        className="bg-icnAddBtn hover:bg-icnAddHoverBtn text-black hover:text-white"
                        animationClass="anim-pop"
                        animationDuration={300}
                        onClick={() => navigate("/pos")}
                    />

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
            <div>
                <Table className="sales-table table-body">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Invoice #</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Farmer Name</TableHead>
                            <TableHead>Item Name</TableHead>
                            <TableHead>Quantity</TableHead>
                            <TableHead>Rate</TableHead>
                            <TableHead>Sub-Total</TableHead>
                            <TableHead>Discount %</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Payment Received</TableHead>
                            <TableHead>Balance</TableHead>
                            <TableHead>Notes</TableHead>
                            <TableHead>Stock Check</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead className="text-right">Wholesale Rate</TableHead>
                            <TableHead className="text-right">Total Invest. Cost</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {salesData.map((row) => (
                            <TableRow key={row.id}>
                                {/* Editable fields */}
                                <TableCell>{isEditing ? <input type="text" className={baseInputStyle} value={row.invoice} onChange={(e) => handleInputChange(row.id, 'invoice', e.target.value)} /> : row.invoice}</TableCell>
                                <TableCell>{isEditing ? <input type="text" className={baseInputStyle} value={row.date} onChange={(e) => handleInputChange(row.id, 'date', e.target.value)} /> : row.date}</TableCell>
                                <TableCell>{isEditing ? <input type="text" className={baseInputStyle} value={row.farmerName} onChange={(e) => handleInputChange(row.id, 'farmerName', e.target.value)} /> : row.farmerName}</TableCell>
                                <TableCell>{isEditing ? <input type="text" className={baseInputStyle} value={row.itemName} onChange={(e) => handleInputChange(row.id, 'itemName', e.target.value)} /> : row.itemName}</TableCell>
                                <TableCell className="text-right">{isEditing ? <input type="number" className={numInputStyle} value={row.quantity} onChange={(e) => handleInputChange(row.id, 'quantity', e.target.value)} /> : row.quantity}</TableCell>
                                <TableCell className="text-right">{isEditing ? <input type="number" step="0.01" className={numInputStyle} value={row.rate} onChange={(e) => handleInputChange(row.id, 'rate', e.target.value)} /> : row.rate}</TableCell>
                                
                                {/* Non-editable fields calculated down the line */}
                                <TableCell className="text-right sr-font-bold">{row.subTotal}</TableCell>
                                
                                {/* Editable fields */}
                                <TableCell>{isEditing ? <input type="text" className={numInputStyle} value={row.discount} onChange={(e) => handleInputChange(row.id, 'discount', e.target.value)} /> : row.discount}</TableCell>
                                
                                {/* Non-editable fields */}
                                <TableCell className="text-right">{row.total}</TableCell>
                                
                                {/* Editable fields */}
                                <TableCell className="text-right sr-payment-text">{isEditing ? <input type="number" step="0.01" className={numInputStyle} value={row.payment} onChange={(e) => handleInputChange(row.id, 'payment', e.target.value)} /> : row.payment}</TableCell>
                                
                                {/* Non-editable fields */}
                                <TableCell>{row.balance}</TableCell>
                                <TableCell>{row.notes}</TableCell>
                                <TableCell>{renderStockCheck(row.stockCheck)}</TableCell>
                                <TableCell>{row.category}</TableCell>
                                <TableCell className="text-right">৳{row.wholesaleRate}</TableCell>
                                <TableCell className="text-right sr-font-bold">৳{row.totalInvestCost}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}