import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { supabase } from "@/lib/supabase"; // Ensure path matches your Supabase client setup
import { useNavigate } from "react-router-dom";


import { 
  SyncIcon, 
  AddIcon, 
  CreateIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  UpdateIcon,
  SearchIcon,
  GoToIcon 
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
} from "@/components/ui/card"

const dummyInventoryData = [
  { id: '0001', itemName: 'Glucovet WSP 500gm', category: 'Medicine', openStock: '', purchases: 11, sales: 3, closeStock: 8, reorderLvl: '', status: 'OK', supplier: 'The Acme Labrotaries Ltd', wholesale: 120.00, retail: 100.00, profitUnit: -20.00, profitPercent: '-16.67%' },
  { id: '0002', itemName: 'Nephrocare Liquid 100ml', category: 'Medicine', openStock: '', purchases: 11, sales: 1, closeStock: 10, reorderLvl: '', status: 'OK', supplier: 'Square Pharmaceuticals PLC', wholesale: 250.00, retail: null, profitUnit: -250.00, profitPercent: '-100.00%' },
  { id: '0003', itemName: 'Nephrocare Liquid 500ml', category: 'Medicine', openStock: '', purchases: 11, sales: 2, closeStock: 9, reorderLvl: '', status: 'OK', supplier: 'Square Pharmaceuticals PLC', wholesale: 1170.00, retail: null, profitUnit: -1170.00, profitPercent: '-100.00%' },
  { id: '0004', itemName: 'Two-Plus Liquid 100ml', category: 'Medicine', openStock: '', purchases: 11, sales: 3, closeStock: 8, reorderLvl: '', status: 'OK', supplier: 'Square Pharmaceuticals PLC', wholesale: 150.00, retail: null, profitUnit: -150.00, profitPercent: '-100.00%' },
  { id: '0005', itemName: 'Mycostop Powder 1000gm', category: 'Medicine', openStock: '', purchases: 6, sales: 0, closeStock: 6, reorderLvl: '', status: 'OK', supplier: 'Renata PLC', wholesale: 1537.50, retail: null, profitUnit: -1537.50, profitPercent: '-100.00%' },
  { id: '0006', itemName: 'Vita ADE 100ml', category: 'Medicine', openStock: '', purchases: 12, sales: 1, closeStock: 11, reorderLvl: '', status: 'OK', supplier: 'The Acme Labrotaries Ltd', wholesale: 213.00, retail: null, profitUnit: -213.00, profitPercent: '-100.00%' },
  { id: '0007', itemName: 'Renamox 30% Powder 100gm', category: 'Medicine', openStock: '', purchases: 60, sales: 6, closeStock: 54, reorderLvl: '', status: 'OK', supplier: 'Renata PLC', wholesale: 198.65, retail: null, profitUnit: -198.65, profitPercent: '-100.00%' },
  { id: '0008', itemName: 'Dmeria Vet Solution 100ml', category: 'Medicine', openStock: '', purchases: 9, sales: 2, closeStock: 7, reorderLvl: '', status: 'OK', supplier: 'SK+F', wholesale: 550.00, retail: null, profitUnit: -550.00, profitPercent: '-100.00%' },
  { id: '0009', itemName: 'Xinc Care 1L Solution', category: 'Medicine', openStock: '', purchases: 17, sales: 0, closeStock: 17, reorderLvl: '', status: 'OK', supplier: 'SK+F', wholesale: 232.00, retail: null, profitUnit: -232.00, profitPercent: '-100.00%' },
  { id: '0010', itemName: 'Amprol EP Vet Powder 100gm', category: 'Medicine', openStock: '', purchases: 20, sales: 6, closeStock: 14, reorderLvl: '', status: 'OK', supplier: 'SK+F', wholesale: 202.40, retail: null, profitUnit: -202.40, profitPercent: '-100.00%' },
];

export default function Inventory() {
  const [inventoryItems, setInventoryItems] = useState(dummyInventoryData);
  const [lastUpdated, setLastUpdated] = useState("dd-mmm-yyyy");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();


  // Search and Filter States
  const [searchCategory, setSearchCategory] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  
  // Dropdown options
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  // Formats current date as dd-mmm-yyyy
  const handleUpdateDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = today.toLocaleString('en-US', { month: 'short' });
    const year = today.getFullYear();
    setLastUpdated(`${day}-${month}-${year}`);
  };

  // Initialize distinct options for dropdowns and fetch data
  useEffect(() => {
    const uniqueCategories = [...new Set(dummyInventoryData.map(item => item.category))].filter(Boolean);
    const uniqueProducts = [...new Set(dummyInventoryData.map(item => item.itemName))].filter(Boolean);
    
    setCategories(uniqueCategories);
    setProducts(uniqueProducts);

    fetchInventoryData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch data with dynamic filters applied
  const fetchInventoryData = async () => {
    try {
      if (!supabase) return;
      
      let query = supabase
        .from('inventory')
        .select('*');

      // Apply Filters
      if (searchCategory) {
        query = query.eq('category', searchCategory);
      }
      if (searchProduct) {
        // Use ilike for case-insensitive matching allowing partial typing
        query = query.ilike('itemName', `%${searchProduct}%`);
      }

      query = query.order('id', { ascending: true });
      
      const { data, error } = await query;
      if (error) throw error;
      
      if (data && data.length > 0) {
        setInventoryItems(data);
      } else {
        setInventoryItems([]);
      }
    } catch (error) {
      console.error('Error fetching inventory from Supabase:', error.message);
      
      // Fallback dummy data filtering
      let filtered = [...dummyInventoryData];
      if (searchCategory) {
        filtered = filtered.filter(item => item.category === searchCategory);
      }
      if (searchProduct) {
        filtered = filtered.filter(item => item.itemName.toLowerCase().includes(searchProduct.toLowerCase()));
      }
      setInventoryItems(filtered);
    }
  };

  // Update specific editable field values
  const handleInputChange = (id, field, value) => {
    setInventoryItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };

          // Recalculate profit metrics when wholesale or retail change
          if (field === 'wholesale' || field === 'retail') {
            const wholesaleVal = parseFloat(updatedItem.wholesale) || 0;
            const retailVal = parseFloat(updatedItem.retail);

            if (!isNaN(retailVal) && updatedItem.retail !== null && updatedItem.retail !== '') {
              const profitUnit = retailVal - wholesaleVal;
              const profitPercent = wholesaleVal !== 0 
                ? `${((profitUnit / wholesaleVal) * 100).toFixed(2)}%` 
                : '0.00%';
              updatedItem.profitUnit = profitUnit;
              updatedItem.profitPercent = profitPercent;
            } else {
              updatedItem.profitUnit = -wholesaleVal;
              updatedItem.profitPercent = '-100.00%';
            }
          }

          return updatedItem;
        }
        return item;
      })
    );
  };

  // Handle toggling edit mode and persisting to Supabase
  const handleToggleUpdate = async () => {
    if (isUpdating) {
      // User clicked 'Save'
      setIsSaving(true);
      try {
        if (supabase) {
          const { error } = await supabase
            .from('inventory')
            .upsert(inventoryItems, { onConflict: 'id' });

          if (error) {
            console.error("Error saving inventory to Supabase:", error.message);
          } else {
            console.log("Successfully saved updated inventory to Supabase!");
            handleUpdateDate(); // Update sync timestamp on successful save
          }
        }
      } catch (err) {
        console.error("Supabase request failed:", err);
      } finally {
        setIsSaving(false);
      }
    }
    
    setIsUpdating(!isUpdating);
  };

  // Retained functionality: Status dropdown updates
  const handleStatusChange = (id, newStatus) => {
    setInventoryItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );
  };

  // Helper method for safely formatting the custom currency
  const formatCurrency = (val) => {
    if (val === null || val === undefined || val === '') return '';
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formattedString = absVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return isNegative ? `-৳${formattedString}` : `৳${formattedString}`;
  };

  return (
    <div className="space-y-4 max-w-[98%] mx-auto">
      
      {/* Header Controls */}
      <div className="inventory-header">
        <div className="flex justify-between items-center w-full px-2">
          <div className="flex flex-col text-xl font-bold text-foreground">
            <span>Shop Inventory</span>
            <span className="text-sm text-gray-500 select-none">
              Updated: {lastUpdated}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row justify-end items-end sm:items-center gap-2 w-full sm:w-auto">
            <div className="flex flex-row items-center gap-1">
              <AnimatedIconButton 
              icon={SyncIcon} 
              title="Sync Database"
              animationClass="anim-spin-once"
              className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
              onClick={(e) => {
                const btn = e.currentTarget;
                btn.classList.add('running');
                setTimeout(() => btn.classList.remove('running'), 1200);
                console.log("Syncing...");
                fetchInventoryData();
                handleUpdateDate(); 
              }}
            />

            <AnimatedIconButton 
              icon={isUpdating ? SaveIcon : UpdateIcon} 
              title={isUpdating ? 'Save Changes' : 'Update Items'}
              variant={isUpdating ? "default" : "default"}
              size="icon"
              className={isUpdating ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" : "bg-icnUpdateBtn hover:bg-icnUpdateHoverBtn hover:text-white"}
              disabled={isSaving}
              animationClass={isUpdating ? "anim-bounce-click" : "anim-pop"}
              animationDuration={400}
              onClick={handleToggleUpdate}
              aria-label={isUpdating ? 'Save' : 'Update'}
            />
            </div>

            <AnimatedIconButton 
                icon={GoToIcon} 
                title="Go to Page"
                variant="default"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                animationClass="anim-pop"
                animationDuration={300}
                onClick={() => navigate("/vendor_purchase")}
              >
                Vendor Purchase
            </AnimatedIconButton>
          </div>
        </div>
      </div>

      {/* Modern Filter Card Layout */}
      <Card className="w-full p-2 mt-2">
        <div className="grid grid-cols-2 md:flex md:flex-row gap-4 items-end w-full">
            <div className="flex flex-col col-span-1 flex-1 w-full">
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
            
            <div className="flex flex-col col-span-1 flex-1 w-full">
                <label htmlFor="search-product" className="text-sm font-medium text-gray-600 mb-1">Product</label>
                {/* Datalist approach gives user a dropdown but allows free text typing */}
                <input 
                    id="search-product"
                    list="product-options"
                    className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full"
                    value={searchProduct}
                    onChange={(e) => setSearchProduct(e.target.value)}
                    placeholder="Type or select..."
                />
                <datalist id="product-options">
                    {products.map((prod, index) => (
                        <option key={index} value={prod} />
                    ))}
                </datalist>
            </div>
            
            <div className="col-span-2 md:col-span-1 md:w-auto mt-2 md:mt-0 flex">
                <AnimatedIconButton 
                  icon={SearchIcon} 
                  title="Search"
                  variant="default"
                  className="bg-searchBtn hover:bg-searchHoverBtn text-black px-6 py-2"
                  size="icon"
                  animationClass="anim-pop"
                  animationDuration={300}
                  onClick={fetchInventoryData}
                  aria-label="Search"
                />
            </div>
        </div>
      </Card>

      {/* Main Table */}
      <Table className="w-full">
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead className="w-[10px] text-center">#</TableHead>
            <TableHead>Item Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-center">Open Stock</TableHead>
            <TableHead className="text-center">Purchases</TableHead>
            <TableHead className="text-center">Sales</TableHead>
            <TableHead className="text-center">Close Stock</TableHead>
            <TableHead className="text-center">Reorder Level</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead className="text-right">Wholesale ৳</TableHead>
            <TableHead className="text-right">Retail ৳</TableHead>
            <TableHead className="text-right">Profit/Unit</TableHead>
            <TableHead className="text-right">Profit %</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {inventoryItems.length === 0 ? (
            <TableRow>
              <TableCell colSpan="14" className="text-center py-6 text-muted-foreground">
                No inventory items found.
              </TableCell>
            </TableRow>
          ) : (
            inventoryItems.map((row) => {
              const currentStatus = row.status || 'OK';

              return (
                <TableRow key={row.id}>
                  <TableCell className="w-[10px] text-center">{row.id}</TableCell>
                  <TableCell className="text-left font-medium">{row.itemName}</TableCell>
                  <TableCell className="text-left">{row.category}</TableCell>
                  
                  {/* Editable Field: Open Stock */}
                  <TableCell className="text-center">
                    {isUpdating ? (
                      <input
                        type="number"
                        value={row.openStock}
                        onChange={(e) => handleInputChange(row.id, 'openStock', e.target.value)}
                        className="w-16 px-1.5 py-0.5 text-center border rounded bg-background focus:ring-1 focus:ring-primary"
                      />
                    ) : (
                      row.openStock
                    )}
                  </TableCell>

                  <TableCell className="text-center">{row.purchases}</TableCell>
                  <TableCell className="text-center">{row.sales}</TableCell>
                  <TableCell className="text-center">{row.closeStock}</TableCell>

                  {/* Editable Field: Reorder Level */}
                  <TableCell>
                    <div className="flex items-center justify-center h-full">
                      <select
                        value={currentStatus}
                        onChange={(e) => handleStatusChange(row.id, e.target.value)}
                        className={`text-center status-select border-none focus:ring-0 cursor-pointer px-2 py-1 rounded
                                    ${currentStatus === "OK" ? "bg-okBtn text-black" : ""} 
                                    ${currentStatus === "Low" ? "bg-yellow-300 text-black" : ""} 
                                    ${currentStatus === "Out" ? "bg-cancelBtn text-white" : ""}`}
                      >
                        <option value="OK">OK</option>
                        <option value="Low">Low</option>
                        <option value="Out">Out</option>
                      </select>
                    </div>
                  </TableCell>

                  <TableCell className="text-left">{row.supplier}</TableCell>

                  {/* Editable Field: Wholesale Price */}
                  <TableCell className="text-right">
                    {isUpdating ? (
                      <input
                        type="number"
                        step="0.01"
                        value={row.wholesale ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'wholesale', e.target.value)}
                        className="w-24 px-1.5 py-0.5 text-right border rounded bg-background focus:ring-1 focus:ring-primary"
                      />
                    ) : (
                      formatCurrency(row.wholesale)
                    )}
                  </TableCell>

                  {/* Editable Field: Retail Price */}
                  <TableCell className="text-right">
                    {isUpdating ? (
                      <input
                        type="number"
                        step="0.01"
                        value={row.retail ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'retail', e.target.value)}
                        className="w-24 px-1.5 py-0.5 text-right border rounded bg-background focus:ring-1 focus:ring-primary"
                      />
                    ) : (
                      formatCurrency(row.retail)
                    )}
                  </TableCell>

                  <TableCell className="text-right">{formatCurrency(row.profitUnit)}</TableCell>
                  <TableCell className="text-right">{row.profitPercent}</TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}