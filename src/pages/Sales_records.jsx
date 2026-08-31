import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { supabase } from "@/lib/supabase";
import { SyncIcon, AddIcon, SearchIcon, GoToIcon } from "../components/layout/Icons";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";

export default function SalesRecords() {
    const [salesData, setSalesData] = useState([]);
    const [lastUpdated, setLastUpdated] = useState("dd-mmm-yyyy");
    
    // Filtering States
    const [searchCategory, setSearchCategory] = useState("");
    const [searchFarmer, setSearchFarmer] = useState("");
    const [searchFromDate, setSearchFromDate] = useState("");
    const [searchToDate, setSearchToDate] = useState("");
    
    // Dropdowns
    const [categories, setCategories] = useState([]);
    const [farmers, setFarmers] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchSalesData();
        handleUpdateDate();
    }, []);

    const handleUpdateDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = today.toLocaleString('en-US', { month: 'short' });
        setLastUpdated(`${day}-${month}-${today.getFullYear()}`);
    };

    const fetchSalesData = async () => {
        try {
            let query = supabase.from('view_sales_records').select('*');

            if (searchCategory) query = query.ilike('category', `%${searchCategory}%`);
            if (searchFarmer) query = query.ilike('farmer_name', `%${searchFarmer}%`);
            if (searchFromDate) query = query.gte('date', searchFromDate);
            if (searchToDate) query = query.lte('date', searchToDate);
            
            query = query.order('invoice_no', { ascending: false });
            const { data, error } = await query;
            if (error) throw error;
            
            if (data) {
                setSalesData(data);
                const uniqueCategories = [...new Set(data.map(item => item.category))].filter(Boolean);
                const uniqueFarmers = [...new Set(data.map(item => item.farmer_name))].filter(Boolean);
                setCategories(uniqueCategories);
                setFarmers(uniqueFarmers);
            }
        } catch (error) {
            console.error('Error fetching sales records:', error.message);
        }
    };

    const renderStockCheck = (status) => {
        if (status && status.includes('OK')) return <span className="sr-stock-ok">✅ {status}</span>;
        return <span className="sr-stock-low">⚠️ {status}</span>;
    };

    return (
        <div className="space-y-4 max-w-[98%] mx-auto">
            <div>
                <div className="flex justify-between items-center w-full px-2">
                    <div className="flex flex-col text-xl font-bold text-foreground">
                        <span>Sales Records</span>
                        <span className="text-sm text-gray-500">Updated: {lastUpdated}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-end gap-1">
                        <div className="flex gap-1 justify-end">
                            <AnimatedIconButton icon={SyncIcon} title="Sync Database" className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white" onClick={fetchSalesData} />
                            <AnimatedIconButton icon={AddIcon} title="Go to POS" className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white" onClick={() => navigate("/pos")} />
                        </div>
                        <AnimatedIconButton icon={GoToIcon} title="Process Return" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => navigate("/returns_refunds")}>Process Return</AnimatedIconButton>
                    </div>
                </div>

                <Card className="w-full p-2 mt-2">
                    <div className="grid grid-cols-2 md:flex gap-4 items-end">
                        <div className="flex flex-col flex-1">
                            <label className="text-sm font-medium mb-1">Category</label>
                            <input list="cat-opts" className="border rounded-md h-7 px-1 w-full bg-background" value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)} placeholder="All Categories" />
                            <datalist id="cat-opts">{categories.map((c, i) => <option key={i} value={c} />)}</datalist>
                        </div>
                        <div className="flex flex-col flex-1">
                            <label className="text-sm font-medium mb-1">Farmer</label>
                            <input list="far-opts" className="border rounded-md h-7 px-1 w-full bg-background" value={searchFarmer} onChange={(e) => setSearchFarmer(e.target.value)} placeholder="All Farmers" />
                            <datalist id="far-opts">{farmers.map((f, i) => <option key={i} value={f} />)}</datalist>
                        </div>
                        <div className="flex flex-col flex-1">
                            <label className="text-sm font-medium mb-1">From</label>
                            <input type="date" className="border rounded-md h-7 px-1 w-full bg-background" value={searchFromDate} onChange={(e) => setSearchFromDate(e.target.value)} />
                        </div>
                        <div className="flex flex-col flex-1">
                            <label className="text-sm font-medium mb-1">To</label>
                            <input type="date" className="border rounded-md h-7 px-1 w-full bg-background" value={searchToDate} onChange={(e) => setSearchToDate(e.target.value)} />
                        </div>
                        <AnimatedIconButton icon={SearchIcon} title="Search" className="bg-searchBtn hover:bg-searchHoverBtn text-black px-6 py-2" onClick={fetchSalesData} />
                    </div>
                </Card>
            </div>

            <Table className="sales-table mt-4">
                <TableHeader className="bg-muted">
                    <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Farmer</TableHead>
                        <TableHead>Item Name</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Rate</TableHead>
                        <TableHead>Sub-Total</TableHead>
                        <TableHead>Discount</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead>Stock Status</TableHead>
                        <TableHead>Category</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {salesData.map((row, i) => (
                        <TableRow key={i}>
                            <TableCell>{row.invoice_no}</TableCell>
                            <TableCell>{row.date}</TableCell>
                            <TableCell>{row.farmer_name}</TableCell>
                            <TableCell>{row.item_name}</TableCell>
                            <TableCell className="text-right">{row.qty}</TableCell>
                            <TableCell className="text-right">{row.rate}</TableCell>
                            <TableCell className="text-right font-bold">{row.sub_total}</TableCell>
                            <TableCell className="text-right">{row.discount_total}</TableCell>
                            <TableCell className="text-right">{row.grand_total}</TableCell>
                            <TableCell className="text-right">{row.payment_received}</TableCell>
                            <TableCell className="text-right">{row.balance}</TableCell>
                            <TableCell>{renderStockCheck(row.stock_check)}</TableCell>
                            <TableCell>{row.category}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}