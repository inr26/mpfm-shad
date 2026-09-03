import React, { useState, useMemo, useEffect } from "react";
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

export default function ReturnsRefunds() {
  const navigate = useNavigate();

  // Search Filter States
  const [searchInv, setSearchInv] = useState("");
  const [searchFarmer, setSearchFarmer] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  
  // Search Results States
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  // Active Return Process States
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [returnItems, setReturnItems] = useState({});
  const [compensationMethod, setCompensationMethod] = useState("ledger");
  const [notes, setNotes] = useState("");

  // Datalist Options
  const [uniqueInvoices, setUniqueInvoices] = useState([]);
  const [uniqueFarmers, setUniqueFarmers] = useState([]);
  const [uniqueProducts, setUniqueProducts] = useState([]);

  // Fetch dropdown datalists on component mount
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [invRes, famRes, prodRes] = await Promise.all([
          supabase.from('sales_invoices').select('invoice_no').order('created_at', { ascending: false }).limit(500),
          supabase.from('farmers').select('name').eq('status', 'Active'),
          supabase.from('products').select('item_name')
        ]);
        
        if (invRes.data) setUniqueInvoices([...new Set(invRes.data.map(i => i.invoice_no))]);
        if (famRes.data) setUniqueFarmers([...new Set(famRes.data.map(f => f.name))]);
        if (prodRes.data) setUniqueProducts([...new Set(prodRes.data.map(p => p.item_name))]);
      } catch (error) {
        console.error("Error fetching dropdown options:", error);
      }
    };
    fetchOptions();
  }, []);

  // ==========================================
  // SEARCH HANDLER
  // ==========================================
  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setIsSearching(true);
    setHasSearched(true);
    setSelectedInvoice(null); 

    try {
      // 1. Filter by Farmer ID if name supplied
      let matchedFarmerIds = null;
      if (searchFarmer.trim()) {
        const { data: farmerData, error: farmerErr } = await supabase
          .from('farmers')
          .select('id')
          .ilike('name', `%${searchFarmer.trim()}%`);
        
        if (farmerErr) throw farmerErr;
        matchedFarmerIds = farmerData.map(f => f.id);
      }

      // 2. Filter by Product ID if item name supplied
      let matchedInvoiceIds = null;
      if (searchProduct.trim()) {
        const { data: prodData, error: prodErr } = await supabase
          .from('products')
          .select('id')
          .ilike('item_name', `%${searchProduct.trim()}%`);

        if (prodErr) throw prodErr;
        const pIds = prodData.map(p => p.id);

        if (pIds.length > 0) {
          const { data: itemData, error: itemErr } = await supabase
            .from('sales_items')
            .select('invoice_id')
            .in('product_id', pIds);
          
          if (itemErr) throw itemErr;
          matchedInvoiceIds = itemData.map(d => d.invoice_id);
        } else {
          matchedInvoiceIds = [];
        }
      }

      // 3. Build main relational query on sales_invoices
      let query = supabase
        .from('sales_invoices')
        .select(`
          id, 
          invoice_no, 
          date, 
          grand_total, 
          discount, 
          farmer_id,
          farmers ( id, name ),
          sales_items (
            id, 
            product_id, 
            qty, 
            unit_price, 
            line_total,
            products ( id, item_name )
          )
        `);

      if (searchInv.trim()) query = query.ilike('invoice_no', `%${searchInv.trim()}%`);
      if (searchFrom) query = query.gte('date', searchFrom);
      if (searchTo) query = query.lte('date', searchTo);
      
      if (matchedInvoiceIds !== null) {
        if (matchedInvoiceIds.length === 0) query = query.in('id', ['00000000-0000-0000-0000-000000000000']);
        else query = query.in('id', matchedInvoiceIds);
      }

      if (matchedFarmerIds !== null) {
        if (matchedFarmerIds.length === 0) query = query.in('farmer_id', ['00000000-0000-0000-0000-000000000000']);
        else query = query.in('farmer_id', matchedFarmerIds);
      }

      const { data, error } = await query.order('date', { ascending: false });
      if (error) throw error;

      // 4. Format search results for state
      const formattedResults = (data || []).map(inv => {
        const grandTotal = Number(inv.grand_total || 0);
        const discountVal = Number(inv.discount || 0);
        const subtotal = grandTotal + discountVal;
        const discountRatio = subtotal > 0 ? discountVal / subtotal : 0;

        return {
          originalId: inv.id, 
          invoiceId: inv.invoice_no,
          date: inv.date,
          farmerId: inv.farmer_id,
          farmerName: inv.farmers?.name || 'Walk-in Customer',
          originalSubtotal: subtotal,
          invoiceDiscount: discountVal,
          finalTotal: grandTotal,
          items: (inv.sales_items || []).map(si => ({
            id: si.id,
            productId: si.product_id,
            name: si.products?.item_name || 'Unknown Item',
            originalQty: Number(si.qty || 0),
            unitRate: Number(si.unit_price || 0),
            proratedUnitPrice: Number(si.unit_price || 0) * (1 - discountRatio)
          }))
        };
      });

      setSearchResults(formattedResults);
    } catch (error) {
      console.error("Error searching invoices:", error);
      alert("Search failed. Check console for details.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectInvoice = (inv) => {
    setSelectedInvoice(inv);
    
    // Initialize return tracking inputs
    const initialReturnState = {};
    inv.items.forEach(item => {
      initialReturnState[item.id] = {
        returnQty: 0,
        inventoryAction: "active" 
      };
    });
    setReturnItems(initialReturnState);
  };

  const handleQtyChange = (itemId, val, maxQty) => {
    let qty = parseInt(val, 10) || 0;
    if (qty < 0) qty = 0;
    if (qty > maxQty) qty = maxQty;

    setReturnItems(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], returnQty: qty }
    }));
  };

  const handleActionChange = (itemId, action) => {
    setReturnItems(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], inventoryAction: action }
    }));
  };

  const handleClear = () => {
    setSelectedInvoice(null);
    setReturnItems({});
    setNotes("");
  };

  // ==========================================
  // RETURN SUBMISSION & INTEGRATION
  // ==========================================
  const handleSubmitReturn = async () => {
    if (totalRefund === 0) {
      alert("Please select at least one item quantity to return.");
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Insert Record in farmer_returns
      const { data: returnRecord, error: returnError } = await supabase
        .from('farmer_returns')
        .insert({
          invoice_id: selectedInvoice.originalId,
          farmer_id: selectedInvoice.farmerId || null,
          total_refund_amount: totalRefund,
          compensation_method: compensationMethod,
          notes: notes || null,
          return_date: new Date().toISOString().split('T')[0]
        })
        .select('id')
        .single();
      
      if (returnError) throw returnError;

      // 2. Format and Insert Line Items into farmer_return_items
      const itemsToProcess = selectedInvoice.items
        .filter(item => (returnItems[item.id]?.returnQty || 0) > 0)
        .map(item => ({
          return_id: returnRecord.id,
          sales_item_id: item.id,
          product_id: item.productId,
          qty_returned: returnItems[item.id].returnQty,
          refund_value: Number((returnItems[item.id].returnQty * item.proratedUnitPrice).toFixed(2)),
          inventory_action: returnItems[item.id].inventoryAction
        }));

      const { error: itemsError } = await supabase
        .from('farmer_return_items')
        .insert(itemsToProcess);

      if (itemsError) throw itemsError;

      // 3. Update stock_quantity in products table for active stock returns
      for (const item of itemsToProcess) {
        if (item.inventory_action === 'active') {
          const { data: prod } = await supabase
            .from('products')
            .select('stock_quantity')
            .eq('id', item.product_id)
            .single();

          if (prod) {
            const currentStock = Number(prod.stock_quantity || 0);
            await supabase
              .from('products')
              .update({ stock_quantity: currentStock + Number(item.qty_returned) })
              .eq('id', item.product_id);
          }
        }
      }

      // 4. Record credit entry in farmer_payments & farmer_cycles if assigned to a farmer
      if (selectedInvoice.farmerId && compensationMethod === 'ledger') {
        const { data: activeCycle } = await supabase
          .from('farmer_cycles')
          .select('id')
          .eq('farmer_id', selectedInvoice.farmerId)
          .is('end_date', null)
          .order('start_date', { ascending: false })
          .limit(1)
          .maybeSingle();

        await supabase.from('farmer_payments').insert({
          farmer_id: selectedInvoice.farmerId,
          cycle_id: activeCycle?.id || null,
          date: new Date().toISOString().split('T')[0],
          paid_amount: totalRefund,
          received_after_sales: 0,
          notes: `Return Credit - Inv #${selectedInvoice.invoiceId}: ${notes || 'Customer Return'}`
        });
      }

      alert(`Successfully processed ৳${totalRefund.toFixed(2)} refund for ${selectedInvoice.farmerName}.`);
      handleClear();
      handleSearch(); // Refresh list
    } catch (error) {
      console.error("Error processing return:", error);
      alert("Failed to process return. Check console for details.");
    } finally {
      setIsProcessing(false);
    }
  };

  // ==========================================
  // CALCULATIONS
  // ==========================================
  const totalRefund = useMemo(() => {
    if (!selectedInvoice) return 0;
    return selectedInvoice.items.reduce((sum, item) => {
      const returned = returnItems[item.id]?.returnQty || 0;
      return sum + (returned * item.proratedUnitPrice);
    }, 0);
  }, [selectedInvoice, returnItems]);

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center w-full border-border">
        <div className="flex flex-col text-foreground">
          <span className="text-2xl font-bold">Customer Returns & Refunds</span>
          <span className="text-sm text-muted-foreground">Process partial or full invoice returns</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:w-auto">
          <AnimatedIconButton 
            icon={GoToIcon} 
            title="Sales Records"
            variant="default"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            animationClass="anim-pop"
            animationDuration={300}
            onClick={() => navigate("/sales_records")}
          >
            Sales Records
          </AnimatedIconButton>
          <AnimatedIconButton 
            icon={GoToIcon} 
            title="POS"
            variant="default"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            animationClass="anim-pop"
            animationDuration={300}
            onClick={() => navigate("/pos")}
          >
            POS
          </AnimatedIconButton>
        </div>
      </div>

      {/* MULTI-CRITERIA SEARCH CARD */}
      <Card className="p-2">
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[repeat(5,minmax(0,1fr))_auto] gap-2 items-end w-full p-2">
          
          <div className="flex flex-col w-full">
            <label htmlFor="search-inv" className="text-sm font-medium text-foreground mb-1">Invoice #</label>
            <input 
              id="search-inv"
              list="inv-list"
              type="text"
              placeholder="e.g. 1035"
              value={searchInv}
              onChange={(e) => setSearchInv(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
            <datalist id="inv-list">
              {uniqueInvoices.map((inv, idx) => <option key={idx} value={inv} />)}
            </datalist>
          </div>

          <div className="flex flex-col w-full">
            <label htmlFor="search-farmer" className="text-sm font-medium text-foreground mb-1">Farmer Name</label>
            <input 
              id="search-farmer"
              list="farmer-list"
              type="text"
              placeholder="e.g. Jobayer..."
              value={searchFarmer}
              onChange={(e) => setSearchFarmer(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
            <datalist id="farmer-list">
              {uniqueFarmers.map((farmer, idx) => <option key={idx} value={farmer} />)}
            </datalist>
          </div>

          <div className="flex flex-col w-full">
            <label htmlFor="search-product" className="text-sm font-medium text-foreground mb-1">Product</label>
            <input 
              id="search-product"
              list="product-list"
              type="text"
              placeholder="e.g. Vushi..."
              value={searchProduct}
              onChange={(e) => setSearchProduct(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
            <datalist id="product-list">
              {uniqueProducts.map((prod, idx) => <option key={idx} value={prod} />)}
            </datalist>
          </div>

          <div className="flex flex-col w-full">
            <label htmlFor="search-from" className="text-sm font-medium text-foreground mb-1">From Date</label>
            <input 
              id="search-from"
              type="date"
              value={searchFrom}
              onChange={(e) => setSearchFrom(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
            />
          </div>

          <div className="flex flex-col w-full">
            <label htmlFor="search-to" className="text-sm font-medium text-foreground mb-1">To Date</label>
            <input 
              id="search-to"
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
              onClick={handleSearch}
              disabled={isSearching}
            />
          </div>
        </CardContent>
      </Card>

      {/* SEARCH RESULTS LIST */}
      {hasSearched && !selectedInvoice && (
        <Card className="animate-in fade-in duration-300 p-2">
          <CardHeader className="p-3">
            <CardTitle className="text-lg">Search Results ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {searchResults.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                No invoices found matching your search criteria.
              </div>
            ) : (
              <div className="overflow-x-auto w-full">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Farmer Name</TableHead>
                      <TableHead className="text-right">Final Total</TableHead>
                      <TableHead className="text-center">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {searchResults.map((inv) => (
                      <TableRow key={inv.originalId}>
                        <TableCell className="font-medium">{inv.invoiceId}</TableCell>
                        <TableCell>{inv.date}</TableCell>
                        <TableCell>{inv.farmerName}</TableCell>
                        <TableCell className="text-right font-bold">৳{inv.finalTotal.toFixed(2)}</TableCell>
                        <TableCell className="text-center">
                          <Button 
                            size="sm" 
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                            onClick={() => handleSelectInvoice(inv)}
                          >
                            Select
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

      {/* INVOICE & ITEM SELECTION */}
      {selectedInvoice && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="flex justify-start">
            <Button className="rounded-sm" variant="outline" size="sm" onClick={() => setSelectedInvoice(null)}>
              &larr; Back to Search Results
            </Button>
          </div>

          <Card>
            <CardHeader className="bg-muted/50 pb-4 border-b border-border p-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg text-primary">Invoice #{selectedInvoice.invoiceId}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">Farmer: <span className="font-medium text-foreground">{selectedInvoice.farmerName}</span></p>
                  <p className="text-sm text-muted-foreground">Purchase Date: {selectedInvoice.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Original Invoice Total</p>
                  <p className="text-lg font-bold">৳{selectedInvoice.finalTotal.toFixed(2)}</p>
                  {selectedInvoice.invoiceDiscount > 0 && (
                    <p className="text-xs text-destructive">Includes ৳{selectedInvoice.invoiceDiscount.toFixed(2)} overall discount</p>
                  )}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              <div className="overflow-x-auto w-full">
                <Table className="w-full">
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="w-[30%]">Item Name</TableHead>
                      <TableHead className="text-center">Orig. Qty</TableHead>
                      <TableHead className="text-right">Unit Rate</TableHead>
                      <TableHead className="text-right text-blue-600 font-semibold bg-blue-50/10">True Refund Rate</TableHead>
                      <TableHead className="text-center bg-orange-50/10 w-[15%]">Return Qty</TableHead>
                      <TableHead className="w-[20%]">Inventory Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedInvoice.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="text-center">{item.originalQty}</TableCell>
                        <TableCell className="text-right text-muted-foreground line-through">৳{item.unitRate.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-bold text-blue-600 bg-blue-50/5">
                          ৳{item.proratedUnitPrice.toFixed(2)}
                        </TableCell>
                        
                        {/* Return Qty Input */}
                        <TableCell className="bg-orange-50/5 p-2">
                          <input 
                            type="number" 
                            min="0"
                            max={item.originalQty}
                            value={returnItems[item.id]?.returnQty || ""}
                            onChange={(e) => handleQtyChange(item.id, e.target.value, item.originalQty)}
                            className="w-full text-center rounded border border-input bg-background p-1 focus:ring-1 focus:ring-primary font-bold"
                          />
                        </TableCell>

                        {/* Inventory Action Dropdown */}
                        <TableCell>
                          <select 
                            className="w-full rounded border border-input bg-background p-1 text-sm focus:ring-1 focus:ring-primary disabled:opacity-50"
                            value={returnItems[item.id]?.inventoryAction}
                            onChange={(e) => handleActionChange(item.id, e.target.value)}
                            disabled={!returnItems[item.id] || returnItems[item.id].returnQty === 0}
                          >
                            <option value="active">Return to Active Stock</option>
                            <option value="damaged">Mark as Damaged / Scrap</option>
                          </select>
                        </TableCell>

                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* RESOLUTION & FINALIZE CARD */}
          <Card className="border-t-4 border-t-primary p-2">
            <CardHeader className="p-3">
              <CardTitle className="text-lg">Financial Resolution</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <div className="space-y-4">
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-foreground mb-1">Compensation Method</label>
                    <select 
                      className="w-full rounded p-2 border border-input bg-background text-foreground focus:ring-1 focus:ring-primary text-sm"
                      value={compensationMethod}
                      onChange={(e) => setCompensationMethod(e.target.value)}
                    >
                      <option value="ledger">Credit to Farmer Ledger (Recommended)</option>
                      <option value="cash">Cash Payout from Register</option>
                    </select>
                  </div>
                  
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-foreground mb-1">Return Notes / Reason</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Damaged packaging or incorrect medicine supplied..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded p-2 border border-input bg-background text-foreground focus:ring-1 focus:ring-primary text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col items-end justify-center bg-muted/30 p-6 rounded-lg border border-border">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Total Refund Due</span>
                  <span className="text-4xl font-black text-primary">৳{totalRefund.toFixed(2)}</span>
                </div>

              </div>
            </CardContent>
            
            <CardFooter className="flex justify-between bg-muted/20 border-t border-border p-3">
              <Button 
                variant="default" 
                onClick={handleClear}
                className="bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white transition-colors"
                disabled={isProcessing}
              >
                Cancel Return
              </Button>
              
              <Button 
                onClick={handleSubmitReturn}
                className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white px-4 font-bold"
                disabled={totalRefund === 0 || isProcessing}
              >
                {isProcessing ? "Processing..." : "Finalize Return & Generate Credit"}
              </Button>
            </CardFooter>
          </Card>

        </div>
      )}
    </div>
  );
}