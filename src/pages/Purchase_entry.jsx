import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";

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

const DUMMY_SUPPLIERS = [
    { id: 1, name: "AgroVet Ltd." },
    { id: 2, name: "Poultry Feed Co." },
    { id: 3, name: "MediCare Pharma" },
    { id: 4, name: "National Poultry Traders" }
];

const DUMMY_PRODUCTS = [
    { id: 101, name: "Broiler Starter 50kg" },
    { id: 102, name: "Layer Layer 50kg" },
    { id: 103, name: "Amoxicillin 100g" },
    { id: 104, name: "Vitamin B-Complex" }
];

const DUMMY_PAYMENT_METHODS = [
    { id: "pm1", method: "Cash" },
    { id: "pm2", method: "Bank Transfer" },
    { id: "pm3", method: "Mobile Money (bKash/Nagad)" },
    { id: "pm4", method: "Cheque" },
    { id: "pm5", method: "Credit / Due" }
];

export default function Purchase_entry () {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    
    const getTodayDate = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    // Main form state
    const [purchaseData, setPurchaseData] = useState({
        invoiceNo: "",
        date: getTodayDate(),
        supplier: "",
        paymentMethod: ""
    });

    // Cart & Global Adjustment states
    const [cart, setCart] = useState([]);
    const [paidAmount, setPaidAmount] = useState('');
    const [globalVat, setGlobalVat] = useState('');
    const [globalDiscount, setGlobalDiscount] = useState('');

    // Modal product entry state
    const [currentProduct, setCurrentProduct] = useState({
        itemName: "",
        unit: "",
        bonusUnit: "",
        unitPrice: "",
        vat: "",      // Per Unit
        discount: ""  // Per Unit
    });

    // --- PRORATION ENGINE (Real-Time Calculations) ---
    
    const globalVatNum = parseFloat(globalVat) || 0;
    const globalDiscountNum = parseFloat(globalDiscount) || 0;

    let totalBaseValue = 0;
    let totalDirectVat = 0;
    let totalDirectDiscount = 0;

    // Pass 1: Calculate raw totals from user inputs
    const baseCart = cart.map(item => {
        const unit = parseFloat(item.unit) || 0;
        const price = parseFloat(item.unitPrice) || 0;
        const itemVatPerUnit = parseFloat(item.vat) || 0;
        const itemDiscountPerUnit = parseFloat(item.discount) || 0;
        
        const lineBaseValue = unit * price;
        const lineDirectVat = itemVatPerUnit * unit;
        const lineDirectDiscount = itemDiscountPerUnit * unit;

        totalBaseValue += lineBaseValue;
        totalDirectVat += lineDirectVat;
        totalDirectDiscount += lineDirectDiscount;

        return { ...item, unit, price, lineBaseValue, lineDirectVat, lineDirectDiscount };
    });

    // Pass 2: Allocate global adjustments and calculate final Landed Cost
    const calculatedCart = baseCart.map(item => {
        // Determine this item's percentage weight of the total wholesale value
        const weight = totalBaseValue > 0 ? (item.lineBaseValue / totalBaseValue) : 0;
        
        // Allocate the global invoice adjustments based on weight
        const allocatedGlobalVat = globalVatNum * weight;
        const allocatedGlobalDiscount = globalDiscountNum * weight;

        // Final Subtotal for this specific row
        const finalLineTotal = item.lineBaseValue + item.lineDirectVat - item.lineDirectDiscount + allocatedGlobalVat - allocatedGlobalDiscount;
        
        // Calculate precise Landed Cost/Unit including bonus inventory
        const totalUnits = item.unit + (parseFloat(item.bonusUnit) || 0);
        const landedCostPerUnit = totalUnits > 0 ? (finalLineTotal / totalUnits) : 0;

        return {
            ...item,
            finalLineTotal,
            landedCostPerUnit
        };
    });

    // Final Invoice Summary Totals
    const totalInvoiceVat = totalDirectVat + globalVatNum;
    const totalInvoiceDiscount = totalDirectDiscount + globalDiscountNum;
    const grandTotal = totalBaseValue + totalInvoiceVat - totalInvoiceDiscount;
    const remainingAmount = grandTotal - (parseFloat(paidAmount) || 0);


    // --- Handlers ---
    
    const handlePurchaseDataChange = (e) => {
        const { id, value } = e.target;
        const keyMap = {
            "purchase-inv": "invoiceNo",
            "entry-date": "date",
            "supplier-entry": "supplier",
            "payment-method": "paymentMethod"
        };
        setPurchaseData((prev) => ({ ...prev, [keyMap[id]]: value }));
    };

    const handleProductChange = (e) => {
        const { id, value } = e.target;
        const keyMap = {
            "item-name": "itemName",
            "item-unit": "unit",
            "item-bonus-unit": "bonusUnit",
            "purchase-unit-price": "unitPrice",
            "individual-vat": "vat",
            "individual-discount": "discount"
        };
        setCurrentProduct((prev) => ({ ...prev, [keyMap[id]]: value }));
    };

    const handleAddProduct = (e) => {
        e.preventDefault();
        if (!currentProduct.itemName || !currentProduct.unitPrice) return;
        
        // We only push raw string data to the cart state. 
        // The proration engine handles all math dynamically.
        setCart((prev) => [...prev, { ...currentProduct }]);
        
        setCurrentProduct({ itemName: "", unit: "", bonusUnit: "", unitPrice: "", vat: "", discount: "" });
        setIsModalOpen(false);
    };

    const handleClearList = () => {
        setCart([]);
        setPaidAmount('');
        setGlobalVat('');
        setGlobalDiscount('');
    };

    const handleSavePurchase = () => {
        // Send the fully calculated cart to Supabase to ensure landed costs are saved perfectly
        const finalData = {
            ...purchaseData,
            items: calculatedCart, 
            summary: {
                totalBaseValue,
                globalVat: globalVatNum,
                globalDiscount: globalDiscountNum,
                totalInvoiceVat,
                totalInvoiceDiscount,
                grandTotal,
                paidAmount: parseFloat(paidAmount) || 0,
                remainingAmount
            }
        };
        console.log("Saving to Supabase...", finalData);
    };

    return (
        <div className="space-y-4 max-w-5xl mx-auto">
            <Card className="p-2">
                <CardHeader className="flex flex-col sm:flex-row sm:justify-between sm:items-center pb-2">
                    <CardTitle className="text-xl ">Vendor Purchase Entry</CardTitle>
                    <div className="flex flex-col gap-1 w-full sm:flex-row sm:justify-end">
                        <AnimatedIconButton 
                            icon={GoToIcon} 
                            title="Go to Page"
                            variant="default"
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            animationClass="anim-pop"
                            animationDuration={300}
                            onClick={() => navigate("/inventory")}
                            >
                            Inventory
                        </AnimatedIconButton>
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
                        <AnimatedIconButton 
                            icon={GoToIcon} 
                            title="Go to Return Page"
                            variant="default"
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            animationClass="anim-pop"
                            animationDuration={300}
                            onClick={() => navigate("/vendor_returns")}
                            >
                            Process Return
                        </AnimatedIconButton>
                    </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                    <div className="flex flex-col sm:flex-row justify-between w-full gap-2">
                        <div className="flex flex-col w-full sm:w-1/2">
                            <label htmlFor="purchase-inv" className="text-sm font-medium text-foreground">Invoice No.</label>
                            <input 
                                type="number" 
                                id="purchase-inv"
                                value={purchaseData.invoiceNo} 
                                onChange={handlePurchaseDataChange}
                                className="w-full rounded p-1.5 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500" 
                            />
                        </div>
                        <div className="flex flex-col w-full sm:w-1/2">
                            <label htmlFor="entry-date" className="text-sm font-medium text-foreground">Date</label>
                            <input 
                                type="date" 
                                id="entry-date"
                                value={purchaseData.date} 
                                onChange={handlePurchaseDataChange}
                                className="w-full rounded p-1.5 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500" 
                            />
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-between w-full gap-2">
                        <div className="flex flex-col w-full sm:w-1/2">
                            <label htmlFor="supplier-entry" className="text-sm font-medium text-foreground">Supplier/Vendor</label>
                            <input 
                                type="text" 
                                id="supplier-entry"
                                className="w-full rounded p-1.5 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                list="supplier-list" 
                                value={purchaseData.supplier} 
                                onChange={handlePurchaseDataChange} 
                                placeholder="Search or type..." 
                            />
                            <datalist id="supplier-list">
                                {DUMMY_SUPPLIERS.map(sup => (
                                    <option key={sup.id} value={sup.name} />
                                ))}
                            </datalist>
                        </div>
                        <div className="flex flex-col w-full sm:w-1/2">
                            <label htmlFor="payment-method" className="text-sm font-medium text-foreground">Payment Method</label>
                            <select 
                                id="payment-method"
                                value={purchaseData.paymentMethod}
                                onChange={handlePurchaseDataChange}
                                className="w-full rounded p-1.5 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="" disabled>Select payment method...</option>
                                {DUMMY_PAYMENT_METHODS.map(method => (
                                    <option key={method.id} value={method.method}>{method.method}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="my-2 p-2 align-center justify-center border-t">
                    <Button 
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="mt-2 bg-cartBtn hover:bg-cartHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]"
                        >Add product...</Button>
                </CardFooter>
            </Card>
            
            <div className="w-full overflow-x-auto rounded-md border">
                <Table className="w-full table-fixed min-w-[900px]">
                    <TableHeader className="bg-muted">
                        <TableRow>
                            <TableHead className="text-center w-[4%]">#</TableHead>
                            <TableHead className="w-[24%]">Item Description</TableHead>
                            <TableHead className="w-[8%] text-center">Unit</TableHead>
                            <TableHead className="w-[8%] text-center">Bonus</TableHead>
                            <TableHead className="w-[12%] text-right">Wholesale ৳</TableHead>
                            <TableHead className="w-[8%] text-right">VAT/u</TableHead>
                            <TableHead className="w-[8%] text-right">Disc/u</TableHead>
                            <TableHead className="w-[12%] text-right">Sub-Total</TableHead>
                            <TableHead className="w-[16%] text-right font-bold text-blue-600 dark:text-blue-400">Landed Cost/u</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {calculatedCart.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={9} className="empty-purchase text-center py-8 text-muted-foreground">
                                    No items added yet. Click "Add product..." to begin.
                                </TableCell>
                            </TableRow>
                        ) : (
                            calculatedCart.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell className="text-center">{index + 1}</TableCell>
                                    <TableCell className="font-medium">{item.itemName}</TableCell>
                                    <TableCell className="text-center">{item.unit}</TableCell>
                                    <TableCell className="text-center">{item.bonusUnit || 0}</TableCell>
                                    <TableCell className="text-right">{item.unitPrice}</TableCell>
                                    <TableCell className="text-right">{item.vat || 0}</TableCell>
                                    <TableCell className="text-right">{item.discount || 0}</TableCell>
                                    <TableCell className="text-right font-medium">{item.finalLineTotal.toFixed(2)}</TableCell>
                                    <TableCell className="text-right font-bold text-blue-600 dark:text-blue-400">
                                        {item.landedCostPerUnit.toFixed(2)}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                    <TableFooter className="py-2 px-4 border-t-2">
                        <TableRow>
                            <TableCell colSpan={6}></TableCell>
                            <TableCell colSpan={2} className="text-right text-sm">Global Inv. VAT:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded p-1.5 w-full border border-input bg-background text-foreground text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    type="number" 
                                    id="global-vat" 
                                    value={globalVat}
                                    onChange={(e) => setGlobalVat(e.target.value)}
                                    placeholder="0.00" />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={6}></TableCell>
                            <TableCell colSpan={2} className="text-right text-sm">Global Inv. Discount:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded p-1.5 w-full border border-input bg-background text-foreground text-right focus:outline-none focus:ring-1 focus:ring-blue-500" 
                                    type="number" 
                                    id="global-discount" 
                                    value={globalDiscount}
                                    onChange={(e) => setGlobalDiscount(e.target.value)}
                                    placeholder="0.00" />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={6}></TableCell>
                            <TableCell colSpan={2} className="text-right font-bold">Grand Total:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded p-1.5 w-full border border-transparent bg-muted text-foreground text-right font-bold" 
                                    type="text" 
                                    readOnly 
                                    value={grandTotal.toFixed(2)} />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={6}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Paid:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded p-1.5 w-full border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500 text-right" 
                                    type="number"
                                    value={paidAmount}
                                    onChange={(e) => setPaidAmount(e.target.value)}
                                    placeholder="0.00"
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={6}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Remaining:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded p-1.5 w-full border border-transparent bg-muted text-foreground text-right" 
                                    type="text" 
                                    readOnly
                                    value={remainingAmount.toFixed(2)} 
                                />
                            </TableCell>
                        </TableRow>
                    </TableFooter>
                </Table>
                
                <div className="flex w-full justify-end gap-2 mt-4 p-4 border-t bg-muted/30">
                    <Button onClick={handleClearList} className="bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">Clear Cart</Button>
                    <Button onClick={handleSavePurchase} className="bg-okBtn hover:bg-okHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98] px-8">Save</Button>
                </div>
            </div>

            {/* Purchase Modal  */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-sm">
                    <form onSubmit={handleAddProduct}>
                        <DialogHeader>
                            <DialogTitle>Add Purchase Items</DialogTitle>
                        </DialogHeader>
                        
                        <div className="flex flex-col gap-4 py-4">
                            <div className="flex flex-col gap-1">
                                <label htmlFor="item-name" className="text-sm font-medium text-foreground">Item Name</label>
                                <input 
                                    type="text" 
                                    id="item-name" 
                                    list="item-list"
                                    value={currentProduct.itemName}
                                    onChange={handleProductChange}
                                    className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    placeholder="Search or type..."
                                    required
                                />
                                <datalist id="item-list">
                                    {DUMMY_PRODUCTS.map(prod => (
                                        <option key={prod.id} value={prod.name} />
                                    ))}
                                </datalist>
                            </div>
                            
                            <div className="flex gap-2 w-full">
                                <div className="flex flex-col gap-1 w-1/2">
                                    <label htmlFor="item-unit" className="text-sm font-medium text-foreground">Quantity</label>
                                    <input 
                                        type="number" 
                                        id="item-unit" 
                                        value={currentProduct.unit}
                                        onChange={handleProductChange}
                                        className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1 w-1/2">
                                    <label htmlFor="item-bonus-unit" className="text-sm font-medium text-foreground">Bonus Quantity</label>
                                    <input 
                                        type="number" 
                                        id="item-bonus-unit" 
                                        value={currentProduct.bonusUnit}
                                        onChange={handleProductChange}
                                        className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            
                            <div className="flex gap-2 w-full">
                                <div className="flex flex-col gap-1 w-1/3">
                                    <label htmlFor="purchase-unit-price" className="text-sm font-medium text-foreground">Unit Price ৳</label>
                                    <input 
                                        type="number" 
                                        id="purchase-unit-price" 
                                        value={currentProduct.unitPrice}
                                        onChange={handleProductChange}
                                        className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1 w-1/3">
                                    <label htmlFor="individual-vat" className="text-sm font-medium text-foreground">VAT per Unit</label>
                                    <input 
                                        type="number" 
                                        id="individual-vat" 
                                        value={currentProduct.vat}
                                        onChange={handleProductChange}
                                        className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                                </div>
                                <div className="flex flex-col gap-1 w-1/3">
                                    <label htmlFor="individual-discount" className="text-sm font-medium text-foreground">Discount/Unit</label>
                                    <input 
                                        type="number" 
                                        id="individual-discount" 
                                        value={currentProduct.discount}
                                        onChange={handleProductChange}
                                        className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </div>
                        
                        <DialogFooter className="gap-2 sm:gap-0 mt-2">
                            <Button 
                                className="mr-1 bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white"
                                type="button" variant="default" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button 
                                className="bg-okBtn hover:bg-okHoverBtn hover:text-white"
                                type="submit" variant="default">Add</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}