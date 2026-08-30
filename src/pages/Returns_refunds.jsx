import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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

// ==========================================
// EXPANDED DUMMY DATA 
// ==========================================
const dummyDatabase = [
  {
    invoiceId: "1035", date: "2026-08-28", farmerName: "Jobayer Ahmed Rana",
    originalSubtotal: 4000, invoiceDiscount: 400, finalTotal: 3600,
    items: [
      { id: "item-1", name: "Vushi (ভুষি)", originalQty: 10, unitRate: 300, proratedUnitPrice: 270 },
      { id: "item-2", name: "Dmeria Vet Solution 100ml", originalQty: 1, unitRate: 1000, proratedUnitPrice: 900 },
    ],
  },
  {
    invoiceId: "1036", date: "2026-08-29", farmerName: "Karim Mia",
    originalSubtotal: 1500, invoiceDiscount: 0, finalTotal: 1500,
    items: [
      { id: "item-3", name: "Ativet 60ml", originalQty: 2, unitRate: 750, proratedUnitPrice: 750 }
    ],
  },
  {
    invoiceId: "1037", date: "2026-08-30", farmerName: "Jobayer Ahmed Rana",
    originalSubtotal: 2000, invoiceDiscount: 200, finalTotal: 1800,
    items: [
      { id: "item-1", name: "Vushi (ভুষি)", originalQty: 5, unitRate: 400, proratedUnitPrice: 360 }
    ],
  },
  {
    invoiceId: "1038", date: "2026-09-01", farmerName: "Rahim Uddin",
    originalSubtotal: 5000, invoiceDiscount: 500, finalTotal: 4500,
    items: [
      { id: "item-4", name: "Renamox 30% Powder 100gm", originalQty: 10, unitRate: 500, proratedUnitPrice: 450 },
      { id: "item-3", name: "Ativet 60ml", originalQty: 1, unitRate: 750, proratedUnitPrice: 675 }
    ],
  }
];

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

  // Extract unique values for searchable dropdowns (Datalists)
  const uniqueInvoices = useMemo(() => [...new Set(dummyDatabase.map(inv => inv.invoiceId))], []);
  const uniqueFarmers = useMemo(() => [...new Set(dummyDatabase.map(inv => inv.farmerName))], []);
  const uniqueProducts = useMemo(() => [...new Set(dummyDatabase.flatMap(inv => inv.items.map(item => item.name)))], []);

  // ==========================================
  // HANDLERS
  // ==========================================
  
  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setIsSearching(true);
    setHasSearched(true);
    setSelectedInvoice(null); // Close any open invoice when searching again

    setTimeout(() => {
      let filtered = dummyDatabase;

      // Filter by Invoice #
      if (searchInv) {
        filtered = filtered.filter(inv => inv.invoiceId.toLowerCase().includes(searchInv.toLowerCase()));
      }
      // Filter by Farmer
      if (searchFarmer) {
        filtered = filtered.filter(inv => inv.farmerName.toLowerCase().includes(searchFarmer.toLowerCase()));
      }
      // Filter by Product Name (Checks if ANY item in the invoice matches)
      if (searchProduct) {
        filtered = filtered.filter(inv => 
          inv.items.some(item => item.name.toLowerCase().includes(searchProduct.toLowerCase()))
        );
      }
      // Filter by From Date
      if (searchFrom) {
        filtered = filtered.filter(inv => inv.date >= searchFrom);
      }
      // Filter by To Date
      if (searchTo) {
        filtered = filtered.filter(inv => inv.date <= searchTo);
      }

      setSearchResults(filtered);
      setIsSearching(false);
    }, 400); // Simulate network delay
  };

  const handleSelectInvoice = (inv) => {
    setSelectedInvoice(inv);
    
    // Initialize return tracking state for the selected invoice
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

  const handleSubmitReturn = async () => {
    if (totalRefund === 0) {
      alert("Please select at least one item to return.");
      return;
    }

    setIsProcessing(true);

    const payload = {
      originalInvoiceId: selectedInvoice.invoiceId,
      farmerName: selectedInvoice.farmerName,
      date: new Date().toISOString().split('T')[0],
      refundTotal: totalRefund,
      compensationMethod,
      notes,
      returnedItems: selectedInvoice.items
        .filter(item => returnItems[item.id].returnQty > 0)
        .map(item => ({
          itemId: item.id,
          name: item.name,
          qty: returnItems[item.id].returnQty,
          refundValue: returnItems[item.id].returnQty * item.proratedUnitPrice,
          inventoryAction: returnItems[item.id].inventoryAction
        }))
    };

    console.log("Processing Return to Supabase:", payload);

    setTimeout(() => {
      alert(`Successfully processed ৳${totalRefund.toFixed(2)} refund for ${selectedInvoice.farmerName}.`);
      setIsProcessing(false);
      handleClear();
      // Optionally refresh the search results here
    }, 800);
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
          <span className="text-2xl font-bold">Farmer Returns & Refunds</span>
          <span className="text-sm text-muted-foreground">Process partial or full invoice returns</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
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
        <CardHeader className="">
          <CardTitle className="text-lg">Find Original Invoice</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 items-end">
          
          <div className="flex flex-col w-full">
            <label htmlFor="search-inv" className="text-sm font-medium text-foreground mb-1">Invoice #</label>
            <input 
              id="search-inv"
              list="inv-list"
              type="text"
              placeholder="e.g. 1035"
              value={searchInv}
              onChange={(e) => setSearchInv(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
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
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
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
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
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
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col w-full">
            <label htmlFor="search-to" className="text-sm font-medium text-foreground mb-1">To Date</label>
            <input 
              id="search-to"
              type="date"
              value={searchTo}
              onChange={(e) => setSearchTo(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="w-full sm:col-span-2 md:col-span-5 flex justify-end">            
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

      {/* SEARCH RESULTS LIST (Visible if searched and no invoice is selected yet) */}
      {hasSearched && !selectedInvoice && (
        <Card className="animate-in fade-in duration-300 p-1.5">
          <CardHeader>
            <CardTitle className="text-lg">Search Results ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {searchResults.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                No invoices found matching your criteria.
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
                      <TableRow key={inv.invoiceId}>
                        <TableCell className="font-medium">{inv.invoiceId}</TableCell>
                        <TableCell>{inv.date}</TableCell>
                        <TableCell>{inv.farmerName}</TableCell>
                        <TableCell className="text-right">৳{inv.finalTotal.toFixed(2)}</TableCell>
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

      {/* INVOICE & ITEM SELECTION (Only visible if an invoice IS selected) */}
      {selectedInvoice && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="flex justify-start">
            <Button className="rounded-sm" variant="outline" size="sm" onClick={() => setSelectedInvoice(null)}>
              &larr; Back to Search Results
            </Button>
          </div>

          <Card>
            <CardHeader className="bg-muted/50 pb-4 border-b border-border p-1.5">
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
                    <p className="text-xs text-destructive">Includes ৳{selectedInvoice.invoiceDiscount} overall discount</p>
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
                      <TableHead className="text-right text-blue-600 font-semibold bg-blue-50/10">True Refund Value</TableHead>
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
                            disabled={returnItems[item.id]?.returnQty === 0}
                          >
                            <option value="active">Return to Active Stock</option>
                            <option value="damaged">Mark as Damaged</option>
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
          <Card className="border-t-4 border-t-primary p-1.5">
            <CardHeader>
              <CardTitle>Financial Resolution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <div className="space-y-4">
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-foreground mb-1">Compensation Method</label>
                    <select 
                      className="w-full rounded p-2 border border-input bg-background text-foreground focus:ring-1 focus:ring-primary"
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
                      placeholder="e.g. Wrong medicine supplied..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded p-2 border border-input bg-background text-foreground focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="flex flex-col items-end justify-center bg-muted/30 p-6 rounded-lg border border-border">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Total Refund Due</span>
                  <span className="text-4xl font-black text-primary">৳{totalRefund.toFixed(2)}</span>
                </div>

              </div>
            </CardContent>
            
            <CardFooter className="flex justify-between bg-muted/20 border-t border-border p-2">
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
                className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white px-3 font-bold"
                disabled={totalRefund === 0 || isProcessing}
              >
                {isProcessing ? "Processing..." : "Finalize Return & Generate Credit Note"}
              </Button>
            </CardFooter>
          </Card>

        </div>
      )}
    </div>
  );
}