import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { Button } from "@/components/ui/button";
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { 
  SearchIcon, 
  SyncIcon,
  GoToIcon 
} from "../components/layout/Icons";

export default function VendorReturns() {
  const navigate = useNavigate();

  // Search Filter States
  const [searchBill, setSearchBill] = useState("");
  const [searchVendor, setSearchVendor] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  
  // Search Results & Datalist States
  const [searchResults, setSearchResults] = useState([]);
  const [uniqueBills, setUniqueBills] = useState([]);
  const [uniqueVendors, setUniqueVendors] = useState([]);
  const [uniqueProducts, setUniqueProducts] = useState([]);

  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  // Active Return Process States
  const [selectedBill, setSelectedBill] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [returnItems, setReturnItems] = useState({});
  const [compensationMethod, setCompensationMethod] = useState("vendor_ledger");
  const [notes, setNotes] = useState("");

  // ==========================================
  // INITIAL DATA FETCH FOR DATALISTS
  // ==========================================
  useEffect(() => {
    const fetchDatalists = async () => {
      try {
        const { data: invoiceData } = await supabase
          .from('vendor_invoices')
          .select('invoice_no, suppliers(name)');
          
        const { data: productData } = await supabase
          .from('products')
          .select('item_name');

        if (invoiceData) {
          setUniqueBills([...new Set(invoiceData.map(i => i.invoice_no))]);
          setUniqueVendors([...new Set(invoiceData.map(i => i.suppliers?.name).filter(Boolean))]);
        }
        if (productData) {
          setUniqueProducts([...new Set(productData.map(p => p.item_name))]);
        }
      } catch (error) {
        console.error("Error fetching datalists:", error.message);
      }
    };
    fetchDatalists();
  }, []);

  // ==========================================
  // HANDLERS
  // ==========================================
  
  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setIsSearching(true);
    setHasSearched(true);
    setSelectedBill(null);

    try {
      // 1. Fetch current stock levels from view_inventory_summary
      const { data: invSummary } = await supabase
        .from('view_inventory_summary')
        .select('product_id, closing_stock');
        
      const stockMap = {};
      if (invSummary) {
        invSummary.forEach(row => {
          stockMap[row.product_id] = row.closing_stock;
        });
      }

      // 2. Base Query: Fetch invoices, supplier details, and related items
      let query = supabase
        .from('vendor_invoices')
        .select(`
          id,
          invoice_no,
          date,
          grand_total,
          amount_paid, 
          suppliers ( id, name ),
          vendor_purchase_items (
            id,
            product_id,
            qty_unit,
            bonus_unit,
            wholesale_price,
            line_total,
            products ( id, item_name )
          )
        `)
        .order('date', { ascending: false });

      if (searchBill) query = query.ilike('invoice_no', `%${searchBill}%`);
      if (searchFrom) query = query.gte('date', searchFrom);
      if (searchTo) query = query.lte('date', searchTo);

      const { data, error } = await query;
      if (error) throw error;

      // 3. Map and filter locally for supplier name and products
      let filteredData = data || [];
      if (searchVendor) {
        filteredData = filteredData.filter(inv => 
          inv.suppliers?.name?.toLowerCase().includes(searchVendor.toLowerCase())
        );
      }
      
      if (searchProduct) {
        filteredData = filteredData.filter(inv => 
          inv.vendor_purchase_items.some(item => 
            item.products?.item_name?.toLowerCase().includes(searchProduct.toLowerCase())
          )
        );
      }

      // 4. Format data for the UI
      const formattedResults = filteredData.map(inv => ({
        dbId: inv.id,
        billNo: inv.invoice_no,
        date: inv.date,
        vendorName: inv.suppliers?.name || 'Unknown Vendor',
        totalBillAmount: inv.grand_total,
        originalAmountPaid: inv.amount_paid,
        items: inv.vendor_purchase_items.map(item => ({
          id: item.id,
          productId: item.product_id,
          name: item.products?.item_name || 'Unknown Item',
          purchasedQty: item.qty_unit,
          bonusQty: item.bonus_unit || 0,
          currentStock: stockMap[item.product_id] !== undefined ? stockMap[item.product_id] : item.qty_unit, 
          wholesaleRate: item.wholesale_price,
          lineTotal: item.line_total
        }))
      }));

      setSearchResults(formattedResults);
    } catch (error) {
      console.error("Search error:", error.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectBill = (bill) => {
    setSelectedBill(bill);
    
    const initialReturnState = {};
    bill.items.forEach(item => {
      initialReturnState[item.id] = {
        returnQty: 0,
        returnBonusQty: 0,
        returnReason: "damaged_supplier"
      };
    });
    setReturnItems(initialReturnState);
  };

  const handleQtyChange = (itemId, val, maxReturnable) => {
    let qty = parseInt(val, 10) || 0;
    if (qty < 0) qty = 0;
    if (qty > maxReturnable) qty = maxReturnable;

    setReturnItems(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], returnQty: qty }
    }));
  };

  const handleBonusQtyChange = (itemId, val, maxBonus) => {
    let qty = parseInt(val, 10) || 0;
    if (qty < 0) qty = 0;
    if (qty > maxBonus) qty = maxBonus;

    setReturnItems(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], returnBonusQty: qty }
    }));
  };

  const handleReasonChange = (itemId, reason) => {
    setReturnItems(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], returnReason: reason }
    }));
  };

  const handleClear = () => {
    setSelectedBill(null);
    setReturnItems({});
    setNotes("");
  };

  const handleSubmitReturn = async () => {
    if (totalDebitAmount === 0) {
      alert("Please select at least one item and quantity/bonus to return to the vendor.");
      return;
    }

    setIsProcessing(true);

    try {
      const itemsToReturn = selectedBill.items.filter(item => {
        const qty = returnItems[item.id]?.returnQty || 0;
        const bonus = returnItems[item.id]?.returnBonusQty || 0;
        return qty > 0 || bonus > 0;
      });

      // 1. Create the Debit Note (vendor_returns)
      const { data: returnHeader, error: returnError } = await supabase
        .from('vendor_returns')
        .insert([{
          invoice_id: selectedBill.dbId,
          total_debit_amount: totalDebitAmount,
          adjustment_method: compensationMethod,
          remarks: notes
        }])
        .select();

      if (returnError) throw returnError;
      const returnId = returnHeader[0].id;

      // 2. Prepare Items and Update main 'products' table stock
      const returnItemsPayload = [];
      
      for (const item of itemsToReturn) {
        const qtyReturned = returnItems[item.id]?.returnQty || 0;
        const bonusQtyReturned = returnItems[item.id]?.returnBonusQty || 0;
        const totalUnitsReturned = qtyReturned + bonusQtyReturned;
        const debitValue = totalUnitsReturned * item.wholesaleRate;

        returnItemsPayload.push({
          return_id: returnId,
          purchase_item_id: item.id,
          product_id: item.productId,
          qty_returned: qtyReturned,
          bonus_qty_returned: bonusQtyReturned,
          debit_value: debitValue,
          return_reason: returnItems[item.id]?.returnReason
        });

        // Decrease the stock in the main 'products' table directly
        const { data: pData } = await supabase
          .from('products')
          .select('stock_quantity')
          .eq('id', item.productId)
          .single();

        if (pData) {
          const newStock = Math.max(0, pData.stock_quantity - totalUnitsReturned);
          const { error: stockError } = await supabase
            .from('products')
            .update({ stock_quantity: newStock })
            .eq('id', item.productId);
            
          if (stockError) throw stockError;
        }
        
        // Note: We intentionally do NOT update vendor_purchase_items quantities here 
        // to prevent double-deducting in view_inventory_summary.
      }

      // 3. Insert return items into the log
      const { error: itemsInsertError } = await supabase
        .from('vendor_return_items')
        .insert(returnItemsPayload);
      if (itemsInsertError) throw itemsInsertError;

      // 4. Financial Recalculation for the Invoice
      const newGrandTotal = selectedBill.totalBillAmount - totalDebitAmount;
      let newAmountPaid = selectedBill.originalAmountPaid;

      if (compensationMethod === "vendor_cash") {
        newAmountPaid = Math.max(0, newAmountPaid - totalDebitAmount);
      }

      const { error: invoiceUpdateError } = await supabase
        .from('vendor_invoices')
        .update({ 
          grand_total: newGrandTotal,
          amount_paid: newAmountPaid
        })
        .eq('id', selectedBill.dbId);

      if (invoiceUpdateError) throw invoiceUpdateError;

      alert(`Successfully processed ৳${totalDebitAmount.toFixed(2)} vendor return. Return items logged and inventory updated.`);
      handleSearch(); 
      handleClear();
      
    } catch (error) {
      console.error("Error processing return:", error.message);
      alert("Error processing return: " + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // ==========================================
  // CALCULATIONS 
  // ==========================================
  const totalDebitAmount = useMemo(() => {
    if (!selectedBill) return 0;
    return selectedBill.items.reduce((sum, item) => {
      const returned = returnItems[item.id]?.returnQty || 0;
      const bonusReturned = returnItems[item.id]?.returnBonusQty || 0;
      return sum + ((returned + bonusReturned) * item.wholesaleRate);
    }, 0);
  }, [selectedBill, returnItems]);

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center w-full border-border">
        <div className="flex flex-col text-foreground">
          <span className="text-2xl font-bold">Purchase Returns (Vendor/Supplier)</span>
          <span className="text-sm text-muted-foreground">Return inventory to suppliers and generate Debit Notes</span>
        </div>
        <div className='flex flex-col sm:flex-row justify-end sm:justify-end gap-1 w-[130px]'>
          <AnimatedIconButton 
            icon={GoToIcon} 
            title="Purchase Entry"
            variant="default"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            animationClass="anim-pop"
            animationDuration={300}
            onClick={() => navigate("/purchase_entry")}
          >
            Purchase Entry
          </AnimatedIconButton>
          <AnimatedIconButton 
            icon={GoToIcon} 
            title="Vendor Ledgers"
            variant="default"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            animationClass="anim-pop"
            animationDuration={300}
            onClick={() => navigate("/vendor_ledgers")}
          >
            Vendor Ledgers
          </AnimatedIconButton>
          <AnimatedIconButton 
            icon={GoToIcon} 
            title="Vendor Ledgers"
            variant="default"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            animationClass="anim-pop"
            animationDuration={300}
            onClick={() => navigate("/vendor_returns_ledger")}
          >
            Return Ledgers
          </AnimatedIconButton>
        </div>
      </div>

      {/* MULTI-CRITERIA VENDOR SEARCH CARD */}
      <Card className="p-2">
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[repeat(5,minmax(0,1fr))_auto] gap-2 items-end w-full">
          {/* Bill */}
          <div className="flex flex-col w-full">
            <label htmlFor="search-bill" className="text-sm font-medium text-foreground mb-1">Purchase Bill #</label>
            <input 
              id="search-bill"
              list="bill-list"
              type="text"
              placeholder="e.g. PB-2026-101"
              value={searchBill}
              onChange={(e) => setSearchBill(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
            <datalist id="bill-list">
              {uniqueBills.map((b, idx) => <option key={idx} value={b} />)}
            </datalist>
          </div>

          {/* Vendor */}
          <div className="flex flex-col w-full">
            <label htmlFor="search-vendor" className="text-sm font-medium text-foreground mb-1">Vendor Name</label>
            <input 
              id="search-vendor"
              list="vendor-list"
              type="text"
              placeholder="e.g. Square Pharma..."
              value={searchVendor}
              onChange={(e) => setSearchVendor(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
            <datalist id="vendor-list">
              {uniqueVendors.map((v, idx) => <option key={idx} value={v} />)}
            </datalist>
          </div>

          {/* Product */}
          <div className="flex flex-col w-full">
            <label htmlFor="search-product" className="text-sm font-medium text-foreground mb-1">Product</label>
            <input 
              id="search-product"
              list="product-list"
              type="text"
              placeholder="e.g. Renamox..."
              value={searchProduct}
              onChange={(e) => setSearchProduct(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
            <datalist id="product-list">
              {uniqueProducts.map((prod, idx) => <option key={idx} value={prod} />)}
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
              onClick={handleSearch}
              disabled={isSearching}
            />
          </div>
        </CardContent>
      </Card>

      {/* SEARCH RESULTS TABLE */}
      {hasSearched && !selectedBill && (
        <Card className="animate-in fade-in duration-300 p-1.5">
          <CardHeader>
            <CardTitle className="text-lg">Matching Purchase Bills ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {searchResults.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                No vendor purchase bills match your criteria.
              </div>
            ) : (
              <div className="overflow-x-auto w-full">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bill #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Vendor Name</TableHead>
                      <TableHead className="text-right">Bill Total</TableHead>
                      <TableHead className="text-center">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {searchResults.map((bill) => (
                      <TableRow key={bill.billNo}>
                        <TableCell className="font-medium">{bill.billNo}</TableCell>
                        <TableCell>{bill.date}</TableCell>
                        <TableCell>{bill.vendorName}</TableCell>
                        <TableCell className="text-right">৳{bill.totalBillAmount.toFixed(2)}</TableCell>
                        <TableCell className="text-center">
                          <Button 
                            size="sm" 
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                            onClick={() => handleSelectBill(bill)}
                          >
                            Select Bill
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* PURCHASE BILL ITEM SELECTION & RETURN PROCESSING */}
      {selectedBill && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="flex justify-start">
            <Button className="rounded-sm" variant="outline" size="sm" onClick={() => setSelectedBill(null)}>
              &larr; Back to Search Results
            </Button>
          </div>

          <Card>
            <CardHeader className="bg-muted/50 pb-4 border-b border-border p-1.5">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg text-primary">Bill #{selectedBill.billNo}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">Vendor: <span className="font-medium text-foreground">{selectedBill.vendorName}</span></p>
                  <p className="text-sm text-muted-foreground">Purchase Date: {selectedBill.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Current Bill Total</p>
                  <p className="text-lg font-bold">৳{selectedBill.totalBillAmount.toFixed(2)}</p>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              <div className="overflow-x-auto w-full">
                <Table className="w-full">
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="w-[20%]">Item Name</TableHead>
                      <TableHead className="text-center">Purchased Qty</TableHead>
                      <TableHead className="text-center">Bonus Qty</TableHead>
                      <TableHead className="text-center">Current Stock</TableHead>
                      <TableHead className="text-right">Wholesale Rate</TableHead>
                      <TableHead className="text-center bg-orange-50/10 w-[12%]">Return Qty</TableHead>
                      <TableHead className="text-center bg-orange-50/10 w-[12%]">Return Bonus</TableHead>
                      <TableHead className="w-[18%]">Return Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedBill.items.map((item) => {
                      const maxReturnable = Math.min(item.purchasedQty, item.currentStock);
                      const isStockConstraint = item.currentStock < item.purchasedQty;

                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell className="text-center">{item.purchasedQty}</TableCell>
                          <TableCell className="text-center font-medium text-blue-600">{item.bonusQty}</TableCell>
                          <TableCell className="text-center">
                            <span className={isStockConstraint ? "text-amber-600 font-bold" : ""}>
                              {item.currentStock}
                            </span>
                            {isStockConstraint && (
                              <span className="block text-[10px] text-muted-foreground">(Stock limit)</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-medium">৳{item.wholesaleRate.toFixed(2)}</TableCell>
                          
                          {/* Return Qty Input */}
                          <TableCell className="bg-orange-50/5 p-2">
                            <input 
                              type="number" 
                              min="0"
                              max={maxReturnable}
                              value={returnItems[item.id]?.returnQty || ""}
                              onChange={(e) => handleQtyChange(item.id, e.target.value, maxReturnable)}
                              className="w-full text-center rounded border border-input bg-background p-1 focus:ring-1 focus:ring-primary font-bold text-sm"
                              placeholder={`Max: ${maxReturnable}`}
                              disabled={maxReturnable === 0}
                            />
                          </TableCell>

                          {/* Return Bonus Qty Input */}
                          <TableCell className="bg-orange-50/5 p-2">
                            <input 
                              type="number" 
                              min="0"
                              max={item.bonusQty}
                              value={returnItems[item.id]?.returnBonusQty || ""}
                              onChange={(e) => handleBonusQtyChange(item.id, e.target.value, item.bonusQty)}
                              className="w-full text-center rounded border border-input bg-background p-1 focus:ring-1 focus:ring-primary font-bold text-sm"
                              placeholder={`Max: ${item.bonusQty}`}
                              disabled={item.bonusQty === 0}
                            />
                          </TableCell>

                          <TableCell>
                            <select 
                              className="w-full rounded border border-input bg-background p-1 text-sm focus:ring-1 focus:ring-primary disabled:opacity-50"
                              value={returnItems[item.id]?.returnReason}
                              onChange={(e) => handleReasonChange(item.id, e.target.value)}
                              disabled={(returnItems[item.id]?.returnQty || 0) === 0 && (returnItems[item.id]?.returnBonusQty || 0) === 0}
                            >
                              <option value="damaged_supplier">Damaged / Defective</option>
                              <option value="near_expiry">Near Expiry Date</option>
                              <option value="wrong_item">Incorrect Item Delivered</option>
                              <option value="excess_stock">Excess Inventory</option>
                            </select>
                          </TableCell>

                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* VENDOR RESOLUTION & DEBIT NOTE GENERATION */}
          <Card className="border-t-4 border-t-primary p-1.5">
            <CardHeader>
              <CardTitle>Financial Settlement & Debit Note</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <div className="space-y-4">
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-foreground mb-1">Adjustment Method</label>
                    <select 
                      className="w-full rounded p-2 border border-input bg-background text-foreground focus:ring-1 focus:ring-primary text-sm"
                      value={compensationMethod}
                      onChange={(e) => setCompensationMethod(e.target.value)}
                    >
                      <option value="vendor_ledger">Deduct from Vendor Payable (Issue Debit Note)</option>
                      <option value="vendor_cash">Direct Cash / Bank Refund from Vendor</option>
                      <option value="replacement">Replacement / Exchange (No Financial Debit)</option>
                      <option value="adjust_next_bill">Adjust with Next Bill</option>
                    </select>
                  </div>
                  
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-foreground mb-1">Return Remarks / Courier Info</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Returned via SA Paribahan receipt #4402..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded p-2 border border-input bg-background text-foreground focus:ring-1 focus:ring-primary text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col items-end justify-center bg-muted/30 p-6 rounded-lg border border-border">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Total Debit Amount</span>
                  <span className="text-4xl font-black text-primary">৳{totalDebitAmount.toFixed(2)}</span>
                </div>

              </div>
            </CardContent>
            
            <CardFooter className="flex justify-between bg-muted/20 border-t border-border p-2">
              <Button 
                variant="default" 
                onClick={handleClear}
                className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white transition-colors"
                disabled={isProcessing}
              >
                Cancel Vendor Return
              </Button>
              
              <Button 
                onClick={handleSubmitReturn}
                className="bg-okBtn hover:bg-okHoverBtn text-white px-8 font-bold"
                disabled={totalDebitAmount === 0 || isProcessing}
              >
                {isProcessing ? "Processing..." : "Finalize Return & Update Invoice"}
              </Button>
            </CardFooter>
          </Card>

        </div>
      )}
    </div>
  );
}