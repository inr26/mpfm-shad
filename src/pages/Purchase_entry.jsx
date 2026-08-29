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

export default function Purchase_entry () {
    // Modal visibility state
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const getTodayDate = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    const navigate = useNavigate();
    
    // Main form state
    const [purchaseData, setPurchaseData] = useState({
        invoiceNo: "",
        date: getTodayDate(),
        supplier: ""
    });

    // Cart & Calculation states
    const [cart, setCart] = useState([]);
    const [paidAmount, setPaidAmount] = useState('');

    // Modal product entry state
    const [currentProduct, setCurrentProduct] = useState({
        itemName: "",
        unit: "",
        bonusUnit: "",
        unitPrice: "",
        vat: "",
        discount: ""
    });

    // --- Calculations ---
    const totalVat = cart.reduce((sum, item) => sum + (parseFloat(item.vat) || 0), 0);
    const totalDiscount = cart.reduce((sum, item) => sum + (parseFloat(item.discount) || 0), 0);
    const grandTotal = cart.reduce((sum, item) => sum + item.subTotal, 0);
    const remainingAmount = grandTotal - (parseFloat(paidAmount) || 0);

    // Main form handlers
    const handlePurchaseDataChange = (e) => {
        const { id, value } = e.target;
        const keyMap = {
            "purchase-inv": "invoiceNo",
            "entry-date": "date",
            "supplier-entry": "supplier"
        };
        setPurchaseData((prev) => ({ ...prev, [keyMap[id]]: value }));
    };

    // Modal form handlers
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
        
        // Calculate subtotal
        const unit = parseFloat(currentProduct.unit) || 0;
        const price = parseFloat(currentProduct.unitPrice) || 0;
        const vat = parseFloat(currentProduct.vat) || 0;
        const discount = parseFloat(currentProduct.discount) || 0;
        const subTotal = (unit * price) + vat - discount;

        setCart((prev) => [...prev, { ...currentProduct, subTotal }]);
        
        // Reset modal state and close
        setCurrentProduct({ itemName: "", unit: "", bonusUnit: "", unitPrice: "", vat: "", discount: "" });
        setIsModalOpen(false);
    };

    const handleClearList = () => {
        setCart([]);
        setPaidAmount('');
    };

    const handleSavePurchase = () => {
        const finalData = {
            ...purchaseData,
            items: cart,
            summary: {
                totalVat,
                totalDiscount,
                grandTotal,
                paidAmount: parseFloat(paidAmount) || 0,
                remainingAmount
            }
        };
        console.log("Saving to Supabase...", finalData);
        // Supabase logic goes here
    };

    return (
        <div className="space-y-4 max-w-4xl mx-auto">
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
                <CardContent className="flex flex-col gap-1">
                    <div className="flex justify-between w-full gap-2">
                        <div className="flex flex-col w-1/2">
                            <label htmlFor="purchase-inv" className="text-sm font-medium text-foreground">Invoice No.</label>
                            <input 
                                type="number" 
                                id="purchase-inv"
                                value={purchaseData.invoiceNo} 
                                onChange={handlePurchaseDataChange}
                                className="w-full rounded p-1 cursor-pointer border border-input bg-background text-foreground" />
                        </div>
                        <div className="flex flex-col w-1/2">
                            <label 
                                htmlFor="entry-date" 
                                className="text-sm font-medium text-foreground">Date</label>
                            <input 
                                type="date" 
                                id="entry-date"
                                value={purchaseData.date} 
                                onChange={handlePurchaseDataChange}
                                className="w-full rounded p-1 cursor-pointer border border-input bg-background text-foreground" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="supplier-entry" className="text-sm font-medium text-foreground">Supplier/Vendor</label>
                        <input 
                            type="text" 
                            id="supplier-entry"
                            className="w-full rounded p-1 cursor-pointer border border-input bg-background text-foreground"
                            list="supplier-list" 
                            value={purchaseData.supplier} 
                            onChange={handlePurchaseDataChange} 
                            placeholder="Search or type..." />
                            <datalist id="supplier-list">
                                {DUMMY_SUPPLIERS.map(sup => (
                                    <option key={sup.id} value={sup.name} />
                                ))}
                            </datalist>
                    </div>
                </CardContent>
                <CardFooter className="my-2 p-2 align-center justify-center">
                    <Button 
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="mt-2 bg-cartBtn hover:bg-cartHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]"
                        >Add product...</Button>
                </CardFooter>
            </Card>
            
            <div className="w-full overflow-x-auto">
                <Table className="w-full table-fixed">
                    <TableHeader className="bg-muted">
                        <TableRow>
                            <TableHead className="text-center w-[5%]">#</TableHead>
                            <TableHead className="w-[30%]">Item Description</TableHead>
                            <TableHead className="w-[10%] text-center">Unit</TableHead>
                            <TableHead className="w-[10%] text-center">Bonus</TableHead>
                            <TableHead className="w-[15%] text-right">Wholesale ৳</TableHead>
                            <TableHead className="w-[10%] text-right">VAT</TableHead>
                            <TableHead className="w-[10%] text-right">Discount</TableHead>
                            <TableHead className="w-[10%] text-right">Sub-Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {cart.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="empty-purchase text-center py-4 text-muted-foreground">
                                    No items added yet...
                                </TableCell>
                            </TableRow>
                        ) : (
                            cart.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell className="text-center">{index + 1}</TableCell>
                                    <TableCell>{item.itemName}</TableCell>
                                    <TableCell className="text-center">{item.unit}</TableCell>
                                    <TableCell className="text-center">{item.bonusUnit || 0}</TableCell>
                                    <TableCell className="text-right">{item.unitPrice}</TableCell>
                                    <TableCell className="text-right">{item.vat || 0}</TableCell>
                                    <TableCell className="text-right">{item.discount || 0}</TableCell>
                                    <TableCell className="text-right">{item.subTotal.toFixed(2)}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                    <TableFooter className="py-2 px-4">
                        <TableRow>
                            <TableCell colSpan={5}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Total VAT:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded px-2 w-full border border-input bg-background text-foreground text-right"
                                    type="number" 
                                    id="total-vat" 
                                    readOnly 
                                    value={totalVat} />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={5}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Total Discount:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded px-2 w-full border border-input bg-background text-foreground text-right" 
                                    type="number" 
                                    readOnly 
                                    value={totalDiscount} />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={5}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Grand Total:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded px-2 w-full border border-input bg-background text-foreground text-right" 
                                    type="number" 
                                    readOnly 
                                    value={grandTotal.toFixed(2)} />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={5}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Paid:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded px-2 w-full border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500 text-right" 
                                    type="number"
                                    value={paidAmount}
                                    onChange={(e) => setPaidAmount(e.target.value)}
                                    placeholder="0"
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={5}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Remaining:</TableCell>
                            <TableCell>
                                <input 
                                    className="rounded px-2 w-full border border-input bg-background text-foreground text-right" 
                                    type="number" 
                                    readOnly
                                    value={remainingAmount.toFixed(2)} 
                                />
                            </TableCell>
                        </TableRow>
                    </TableFooter>
                </Table>
                
                <div className="flex w-full justify-end gap-2 mt-4 p-2">
                    <Button onClick={handleClearList} className="bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">Clear Cart</Button>
                    <Button onClick={handleSavePurchase} className="bg-okBtn hover:bg-okHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">Save</Button>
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