import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { supabase } from "@/lib/supabase"; 
import { useNavigate } from "react-router-dom";
import { SyncIcon, UpdateIcon, SearchIcon, GoToIcon } from "../components/layout/Icons";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card"

export default function Inventory() {
  const [inventoryItems, setInventoryItems] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("dd-mmm-yyyy");
  const navigate = useNavigate();

  // Search and Filter States
  const [searchCategory, setSearchCategory] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [stockFilter, setStockFilter] = useState("overall"); // Added Dropdown State
  
  // Dropdown options
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const handleUpdateDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = today.toLocaleString('en-US', { month: 'short' });
    setLastUpdated(`${day}-${month}-${today.getFullYear()}`);
  };

  useEffect(() => {
    fetchInventoryData();
    handleUpdateDate();
  }, [stockFilter]); // Re-fetch when stock dropdown changes

  const fetchInventoryData = async () => {
    try {
      let query = supabase.from('view_inventory_summary').select('*');

      if (searchCategory) query = query.eq('category', searchCategory);
      if (searchProduct) query = query.ilike('item_name', `%${searchProduct}%`);

      // Apply New Stock Status Filters
      if (stockFilter === "current") {
        query = query.gt('closing_stock', 0);
      } else if (stockFilter === "out") {
        query = query.lte('closing_stock', 0);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      if (data) {
        setInventoryItems(data);
        const uniqueCategories = [...new Set(data.map(item => item.category))].filter(Boolean);
        const uniqueProducts = [...new Set(data.map(item => item.item_name))].filter(Boolean);
        if(!searchCategory) setCategories(uniqueCategories);
        if(!searchProduct) setProducts(uniqueProducts);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error.message);
    }
  };

  const formatCurrency = (val) => {
    if (val === null || val === undefined || val === '') return '';
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formattedString = absVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return isNegative ? `-৳${formattedString}` : `৳${formattedString}`;
  };

  return (
    <div className="space-y-4 max-w-[98%] mx-auto">
      <div className="inventory-header">
        <div className="flex justify-between items-center w-full px-2">
          <div className="flex flex-col text-xl font-bold text-foreground w-full">
            <span>Shop Inventory</span>
            <span className="text-sm text-gray-500">Updated: {lastUpdated}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 justify-end items-end sm:items-center w-full">
            <AnimatedIconButton 
              icon={SyncIcon} 
              title="Sync Database"
              animationClass="anim-spin-once"
              className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
              onClick={fetchInventoryData}
              size="icon"
            />
            <AnimatedIconButton 
              icon={GoToIcon} 
              title="Go to Vendor Purchase" 
              className="bg-blue-600 hover:bg-blue-700 text-white" 
              onClick={() => navigate("/vendor_purchase")}
              >
                Vendor Purchase
            </AnimatedIconButton>
          </div>
        </div>
      </div>

      <Card className="w-full p-2 mt-2">
        <div className="grid grid-cols-2 md:flex gap-4 items-end w-full">
            <div className="flex flex-col flex-1 w-full">
                <label className="text-sm font-medium mb-1">Category</label>
                <select className="border rounded-md h-7 px-1 w-full bg-background" value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                </select>
            </div>
            <div className="flex flex-col flex-1 w-full">
                <label className="text-sm font-medium mb-1">Product</label>
                <input list="prod-opts" className="border rounded-md h-7 px-1 w-full bg-background" value={searchProduct} onChange={(e) => setSearchProduct(e.target.value)} placeholder="Type or select..." />
                <datalist id="prod-opts">{products.map((p, i) => <option key={i} value={p} />)}</datalist>
            </div>

            {/* New Stock Dropdown Feature */}
            <div className="flex flex-col flex-1 w-full">
                <label className="text-sm font-medium mb-1">Stock Status</label>
                <select className="border rounded-md h-7 px-1 w-full bg-background" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
                    <option value="overall">Overall Stock (All listed)</option>
                    <option value="current">Current Stock (&gt; 0)</option>
                    <option value="out">Out of Stock (= 0)</option>
                </select>
            </div>
            
            <AnimatedIconButton size="icon" icon={SearchIcon} title="Search" className="bg-searchBtn hover:bg-searchHoverBtn text-black px-6 py-2" onClick={fetchInventoryData} />
        </div>
      </Card>

      <Table className="w-full">
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead>Item Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-center">Total In (Purchased)</TableHead>
            <TableHead className="text-center">Total Out (Sold)</TableHead>
            <TableHead className="text-center">Closing Stock</TableHead>
            <TableHead className="text-center">Reorder Level</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Est. Wholesale ৳</TableHead>
            <TableHead className="text-right">Total Stock Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inventoryItems.length === 0 ? (
            <TableRow><TableCell colSpan="9" className="text-center py-6 text-muted-foreground">No inventory items found.</TableCell></TableRow>
          ) : (
            inventoryItems.map((row, index) => (
                <TableRow key={index}>
                  <TableCell className="text-left font-medium">{row.item_name}</TableCell>
                  <TableCell className="text-left">{row.category}</TableCell>
                  <TableCell className="text-center">{row.total_purchased}</TableCell>
                  <TableCell className="text-center">{row.total_sold}</TableCell>
                  <TableCell className="text-center font-bold">{row.closing_stock}</TableCell>
                  <TableCell className="text-center">{row.reorder_level}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded text-sm ${row.status === "OK" ? "bg-okBtn text-black" : row.status === "Low" ? "bg-yellow-300 text-black" : "bg-cancelBtn text-white"}`}>
                      {row.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(row.wholesale_rate)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.stock_value)}</TableCell>
                </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}