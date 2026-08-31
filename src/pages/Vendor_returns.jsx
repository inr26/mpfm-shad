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
// EXPANDED VENDOR PURCHASE DUMMY DATA 
// ==========================================
const dummyVendorDatabase = [
  {
    billNo: "PB-2026-101",
    date: "2026-08-15",
    vendorName: "Square Pharmaceuticals Ltd.",
    totalBillAmount: 12500.00,
    items: [
      { id: "vitem-1", name: "Renamox 30% Powder 100gm", purchasedQty: 50, currentStock: 42, wholesaleRate: 198.65 },
      { id: "vitem-2", name: "Renaflox Pow. 100gm", purchasedQty: 30, currentStock: 15, wholesaleRate: 182.62 },
    ],
  },
  {
    billNo: "PB-2026-102",
    date: "2026-08-20",
    vendorName: "ACI Animal Health",
    totalBillAmount: 8400.00,
    items: [
      { id: "vitem-3", name: "Ativet 60ml", purchasedQty: 40, currentStock: 8, wholesaleRate: 131.84 },
      { id: "vitem-4", name: "Protimin Vet 500ml", purchasedQty: 10, currentStock: 5, wholesaleRate: 435.00 },
    ],
  },
  {
    billNo: "PB-2026-103",
    date: "2026-08-25",
    vendorName: "Renata Vet Division",
    totalBillAmount: 5500.00,
    items: [
      { id: "vitem-5", name: "Dmeria Vet Solution 100ml", purchasedQty: 10, currentStock: 2, wholesaleRate: 550.00 }
    ],
  },
  {
    billNo: "PB-2026-104",
    date: "2026-08-28",
    vendorName: "Square Pharmaceuticals Ltd.",
    totalBillAmount: 15000.00,
    items: [
      { id: "vitem-1", name: "Renamox 30% Powder 100gm", purchasedQty: 60, currentStock: 60, wholesaleRate: 198.65 },
    ],
  }
];

export default function VendorReturns() {
  const navigate = useNavigate();

  // Search Filter States
  const [searchBill, setSearchBill] = useState("");
  const [searchVendor, setSearchVendor] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  
  // Search Results States
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  // Active Return Process States
  const [selectedBill, setSelectedBill] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [returnItems, setReturnItems] = useState({});
  const [compensationMethod, setCompensationMethod] = useState("vendor_ledger");
  const [notes, setNotes] = useState("");

  // Extract unique values for searchable dropdowns (Datalists)
  const uniqueBills = useMemo(() => [...new Set(dummyVendorDatabase.map(b => b.billNo))], []);
  const uniqueVendors = useMemo(() => [...new Set(dummyVendorDatabase.map(b => b.vendorName))], []);
  const uniqueProducts = useMemo(() => [...new Set(dummyVendorDatabase.flatMap(b => b.items.map(item => item.name)))], []);

  // ==========================================
  // HANDLERS
  // ==========================================
  
  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setIsSearching(true);
    setHasSearched(true);
    setSelectedBill(null); // Reset open bill selection on new search

    setTimeout(() => {
      let filtered = dummyVendorDatabase;

      // Filter by Purchase Bill #
      if (searchBill) {
        filtered = filtered.filter(b => b.billNo.toLowerCase().includes(searchBill.toLowerCase()));
      }
      // Filter by Vendor Name
      if (searchVendor) {
        filtered = filtered.filter(b => b.vendorName.toLowerCase().includes(searchVendor.toLowerCase()));
      }
      // Filter by Product Name
      if (searchProduct) {
        filtered = filtered.filter(b => 
          b.items.some(item => item.name.toLowerCase().includes(searchProduct.toLowerCase()))
        );
      }
      // Filter by From Date
      if (searchFrom) {
        filtered = filtered.filter(b => b.date >= searchFrom);
      }
      // Filter by To Date
      if (searchTo) {
        filtered = filtered.filter(b => b.date <= searchTo);
      }

      setSearchResults(filtered);
      setIsSearching(false);
    }, 400);
  };

  const handleSelectBill = (bill) => {
    setSelectedBill(bill);
    
    // Initialize return tracking state for the selected purchase bill
    const initialReturnState = {};
    bill.items.forEach(item => {
      initialReturnState[item.id] = {
        returnQty: 0,
        returnReason: "damaged_supplier" // Default return reason
      };
    });
    setReturnItems(initialReturnState);
  };

  const handleQtyChange = (itemId, val, maxReturnable) => {
    let qty = parseInt(val, 10) || 0;
    if (qty < 0) qty = 0;
    // Validation: Cannot return more than purchased OR more than remaining active inventory stock
    if (qty > maxReturnable) qty = maxReturnable;

    setReturnItems(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], returnQty: qty }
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
      alert("Please select at least one item and quantity to return to the vendor.");
      return;
    }

    setIsProcessing(true);

    // Payload structured for Supabase Backend Processing
    const payload = {
      purchaseBillNo: selectedBill.billNo,
      vendorName: selectedBill.vendorName,
      returnDate: new Date().toISOString().split('T')[0],
      totalDebitAmount,
      compensationMethod,
      notes,
      returnedItems: selectedBill.items
        .filter(item => returnItems[item.id].returnQty > 0)
        .map(item => ({
          itemId: item.id,
          name: item.name,
          qtyReturned: returnItems[item.id].returnQty,
          wholesaleRate: item.wholesaleRate,
          debitValue: returnItems[item.id].returnQty * item.wholesaleRate,
          returnReason: returnItems[item.id].returnReason
        }))
    };

    console.log("Processing Purchase Return to Supabase:", payload);

    // SUPABASE INTEGRATION STEPS:
    // 1. await supabase.from('debit_notes').insert(payload);
    // 2. Loop returnedItems -> decrement active inventory stock:
    //    await supabase.rpc('decrement_stock', { item_id: id, qty: qtyReturned })
    // 3. If compensationMethod === 'vendor_ledger':
    //    await supabase.rpc('deduct_vendor_payable', { vendor: name, amount: totalDebitAmount })

    setTimeout(() => {
      alert(`Successfully processed ৳${totalDebitAmount.toFixed(2)} vendor return for ${selectedBill.vendorName}. Debit note generated.`);
      setIsProcessing(false);
      handleClear();
    }, 800);
  };

  // ==========================================
  // CALCULATIONS (Based on Wholesale Rates)
  // ==========================================
  
  const totalDebitAmount = useMemo(() => {
    if (!selectedBill) return 0;
    return selectedBill.items.reduce((sum, item) => {
      const returned = returnItems[item.id]?.returnQty || 0;
      return sum + (returned * item.wholesaleRate);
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
          </div>
      </div>

      {/* MULTI-CRITERIA VENDOR SEARCH CARD */}
      <Card className="p-2">
        <CardHeader className="">
          <CardTitle className="text-lg">Find Original Purchase Bill</CardTitle>
        </CardHeader>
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
            <label htmlFor="search-from" className="text-sm font-medium text-foreground mb-1">From Date</label>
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
            <label htmlFor="search-to" className="text-sm font-medium text-foreground mb-1">To Date</label>
            <input 
              id="search-to"
              type="date"
              value={searchTo}
              onChange={(e) => setSearchTo(e.target.value)}
              className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
            />
          </div>

          {/* Search Button — auto width */}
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
                  <p className="text-xs text-muted-foreground">Original Bill Total</p>
                  <p className="text-lg font-bold">৳{selectedBill.totalBillAmount.toFixed(2)}</p>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              <div className="overflow-x-auto w-full">
                <Table className="w-full">
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="w-[25%]">Item Name</TableHead>
                      <TableHead className="text-center">Purchased Qty</TableHead>
                      <TableHead className="text-center">Current Stock</TableHead>
                      <TableHead className="text-right">Wholesale Rate</TableHead>
                      <TableHead className="text-center bg-orange-50/10 w-[15%]">Return Qty</TableHead>
                      <TableHead className="w-[20%]">Return Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedBill.items.map((item) => {
                      // Max quantity that can physically be returned is limited by current stock
                      const maxReturnable = Math.min(item.purchasedQty, item.currentStock);
                      const isStockConstraint = item.currentStock < item.purchasedQty;

                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell className="text-center">{item.purchasedQty}</TableCell>
                          <TableCell className="text-center">
                            <span className={isStockConstraint ? "text-amber-600 font-bold" : ""}>
                              {item.currentStock}
                            </span>
                            {isStockConstraint && (
                              <span className="block text-[10px] text-muted-foreground">(Stock limit)</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-medium">৳{item.wholesaleRate.toFixed(2)}</TableCell>
                          
                          {/* Return Qty Input with Stock Constraint Validation */}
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

                          {/* Reason Dropdown */}
                          <TableCell>
                            <select 
                              className="w-full rounded border border-input bg-background p-1 text-sm focus:ring-1 focus:ring-primary disabled:opacity-50"
                              value={returnItems[item.id]?.returnReason}
                              onChange={(e) => handleReasonChange(item.id, e.target.value)}
                              disabled={returnItems[item.id]?.returnQty === 0}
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
                {isProcessing ? "Processing..." : "Finalize Return & Issue Debit Note"}
              </Button>
            </CardFooter>
          </Card>

        </div>
      )}
    </div>
  );
}