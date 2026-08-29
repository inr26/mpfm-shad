import React, { useState, useMemo } from "react";

import { useNavigate } from "react-router-dom";

import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"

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

// ==========================================
// DUMMY DATA (To simulate Supabase fetch)
// ==========================================
const dummyDatabase = [
  {
    invoiceId: "1035",
    date: "2026-08-28",
    farmerName: "Jobayer Ahmed Rana",
    originalSubtotal: 4000,
    invoiceDiscount: 400, // 10% overall discount
    finalTotal: 3600,
    items: [
      {
        id: "item-1",
        name: "Vushi (ভুষি)",
        originalQty: 10,
        unitRate: 300,
        // Proportional Logic applied: 10% off the 300 rate = 270 true value
        proratedUnitPrice: 270, 
      },
      {
        id: "item-2",
        name: "Dmeria Vet Solution 100ml",
        originalQty: 1,
        unitRate: 1000,
        // Proportional Logic applied: 10% off the 1000 rate = 900 true value
        proratedUnitPrice: 900, 
      },
    ],
  },
];

export default function ReturnsRefunds() {
  const [searchQuery, setSearchQuery] = useState("");
  const [invoice, setInvoice] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // State to track what the user is returning
  const [returnItems, setReturnItems] = useState({});
  const [compensationMethod, setCompensationMethod] = useState("ledger");
  const [notes, setNotes] = useState("");

  // ==========================================
  // HANDLERS
  // ==========================================
  
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    setIsSearching(true);
    
    // SUPABASE INTEGRATION PLACEHOLDER:
    // const { data, error } = await supabase.from('invoices').select('*, items(*)').eq('invoiceId', searchQuery).single();
    
    setTimeout(() => {
      const found = dummyDatabase.find((inv) => inv.invoiceId === searchQuery);
      if (found) {
        setInvoice(found);
        // Initialize return tracking state
        const initialReturnState = {};
        found.items.forEach(item => {
          initialReturnState[item.id] = {
            returnQty: 0,
            inventoryAction: "active" // Default: return to active stock
          };
        });
        setReturnItems(initialReturnState);
      } else {
        alert("Invoice not found. Please check the ID.");
        setInvoice(null);
      }
      setIsSearching(false);
    }, 600); // Simulate network delay
  };

  const handleQtyChange = (itemId, val, maxQty) => {
    let qty = parseInt(val, 10) || 0;
    // Prevent negative numbers and returning more than originally bought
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
    setInvoice(null);
    setSearchQuery("");
    setReturnItems({});
    setNotes("");
  };

  const handleSubmitReturn = async () => {
    if (totalRefund === 0) {
      alert("Please select at least one item to return.");
      return;
    }

    setIsProcessing(true);

    // Prepare payload for Supabase
    const payload = {
      originalInvoiceId: invoice.invoiceId,
      farmerName: invoice.farmerName,
      date: new Date().toISOString().split('T')[0],
      refundTotal: totalRefund,
      compensationMethod,
      notes,
      returnedItems: invoice.items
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

    // SUPABASE INTEGRATION PLACEHOLDER:
    // 1. await supabase.from('credit_notes').insert(payload);
    // 2. Loop through payload.returnedItems:
    //    If inventoryAction === 'active', await supabase.rpc('increment_stock', { item_id: id, qty: returnQty })
    // 3. If compensationMethod === 'ledger', await supabase.rpc('credit_farmer_ledger', { farmer: name, amount: totalRefund })

    setTimeout(() => {
      alert(`Successfully processed ৳${totalRefund.toFixed(2)} refund for ${invoice.farmerName}.`);
      setIsProcessing(false);
      handleClear();
    }, 800);
  };

  // ==========================================
  // CALCULATIONS
  // ==========================================
  
  const totalRefund = useMemo(() => {
    if (!invoice) return 0;
    return invoice.items.reduce((sum, item) => {
      const returned = returnItems[item.id]?.returnQty || 0;
      return sum + (returned * item.proratedUnitPrice);
    }, 0);
  }, [invoice, returnItems]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4">
      
      {/* Header */}
      <div className="flex justify-between items-center w-full pb-2 border-b border-border">
        <div className="flex flex-col text-foreground">
          <span className="text-2xl font-bold">Returns & Refunds</span>
          <span className="text-sm text-muted-foreground">Process partial or full invoice returns</span>
        </div>
        <div className='flex gap-1'>
            <AnimatedIconButton 
                  icon={GoToIcon} 
                  title="Go to Page"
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
                    title="Process Product Return"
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

      {/* SEARCH CARD */}
      <Card className="p-2">
        <CardContent className="flex flex-col sm:flex-row gap-4 items-end pt-4">
          <div className="flex flex-col w-full sm:w-1/2">
            <label htmlFor="search-inv" className="text-sm font-medium text-foreground mb-1">
              Find Original Invoice #
            </label>
            <input 
              id="search-inv"
              type="text"
              placeholder="e.g. 1035"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded p-2 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
          </div>
          <div className="w-full sm:w-auto">
            <AnimatedIconButton 
              icon={isSearching ? SyncIcon : SearchIcon} 
              title="Search Invoice"
              className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto px-6 py-2"
              animationClass={isSearching ? "anim-spin" : "anim-pop"}
              onClick={handleSearch}
              disabled={isSearching}
            />
          </div>
        </CardContent>
      </Card>

      {/* INVOICE & ITEM SELECTION (Only visible if invoice is loaded) */}
      {invoice && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <Card>
            <CardHeader className="bg-muted/50 pb-4 border-b border-border">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg text-primary">Invoice #{invoice.invoiceId}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">Farmer: <span className="font-medium text-foreground">{invoice.farmerName}</span></p>
                  <p className="text-sm text-muted-foreground">Purchase Date: {invoice.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Original Invoice Total</p>
                  <p className="text-lg font-bold">৳{invoice.finalTotal.toFixed(2)}</p>
                  {invoice.invoiceDiscount > 0 && (
                    <p className="text-xs text-destructive">Includes ৳{invoice.invoiceDiscount} overall discount</p>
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
                      <TableHead className="text-right text-blue-600 font-semibold bg-blue-50/10 dark:bg-blue-900/10">True Refund Value (Prorated)</TableHead>
                      <TableHead className="text-center bg-orange-50/10 dark:bg-orange-900/10 w-[15%]">Return Qty</TableHead>
                      <TableHead className="w-[20%]">Inventory Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoice.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="text-center">{item.originalQty}</TableCell>
                        <TableCell className="text-right text-muted-foreground line-through">৳{item.unitRate.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-bold text-blue-600 bg-blue-50/5 dark:bg-blue-900/5">
                          ৳{item.proratedUnitPrice.toFixed(2)}
                        </TableCell>
                        
                        {/* Return Qty Input */}
                        <TableCell className="bg-orange-50/5 dark:bg-orange-900/5 p-2">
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
          <Card className="border-t-4 border-t-primary">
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
            
            <CardFooter className="flex justify-between bg-muted/20 border-t border-border pt-4">
              <Button 
                variant="outline" 
                onClick={handleClear}
                className="hover:bg-destructive hover:text-white transition-colors"
                disabled={isProcessing}
              >
                Cancel Return
              </Button>
              
              <Button 
                onClick={handleSubmitReturn}
                className="bg-green-600 hover:bg-green-700 text-white px-8 font-bold"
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