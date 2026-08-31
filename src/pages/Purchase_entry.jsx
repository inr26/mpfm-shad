import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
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
  GoToIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  PaymentIcon
} from "../components/layout/Icons";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter
} from "@/components/ui/table";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function Purchase_entry () {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    
    // Dynamic Dropdown States
    const [suppliersList, setSuppliersList] = useState([]);
    const [productsList, setProductsList] = useState([]);
    const [paymentMethodsList, setPaymentMethodsList] = useState([]);
    const [productCategoriesList, setProductCategoriesList] = useState([]);
    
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
        category: "", 
        unit: "",
        bonusUnit: "",
        unitPrice: "",
        vat: "",      
        discount: ""  
    });

    // --- FETCH EXISTING DROPDOWN DATA ON MOUNT ---
    useEffect(() => {
        const fetchDropdownData = async () => {
            try {
                // Fetch unique suppliers from previous invoices
                const { data: supData, error: supError } = await supabase
                    .from('vendor_invoices')
                    .select('supplier');
                
                if (supError) throw supError;
                if (supData) {
                    const uniqueSuppliers = [...new Set(supData.map(item => item.supplier).filter(Boolean))];
                    setSuppliersList(uniqueSuppliers);
                }

                // Fetch existing product items from master products table
                const { data: itemData, error: itemError } = await supabase
                    .from('products')
                    .select('item_name');

                if (itemError) throw itemError;
                if (itemData) {
                    const uniqueItems = [...new Set(itemData.map(item => item.item_name).filter(Boolean))];
                    setProductsList(uniqueItems);
                }

                // Fetch options from centralized dropdown table
                const { data: dropdownData, error: dropdownError } = await supabase
                    .from('dropdown_options')
                    .select('dropdown_category, dropdown_value');

                if (dropdownError) throw dropdownError;
                if (dropdownData) {
                    setPaymentMethodsList(
                        dropdownData
                            .filter(d => d.dropdown_category === 'payment_method')
                            .map(d => d.dropdown_value)
                    );
                    setProductCategoriesList(
                        dropdownData
                            .filter(d => d.dropdown_category === 'product_category')
                            .map(d => d.dropdown_value)
                    );
                }

            } catch (error) {
                console.error("Error fetching dropdown data:", error.message);
            }
        };

        fetchDropdownData();
    }, []);

    // --- PRORATION ENGINE (Real-Time Calculations) ---
    const globalVatNum = parseFloat(globalVat) || 0;
    const globalDiscountNum = parseFloat(globalDiscount) || 0;

    let totalBaseValue = 0;
    let totalDirectVat = 0;
    let totalDirectDiscount = 0;
    let sumOfProductTotals = 0;

    // Pass 1: Calculate raw Product Totals from user inputs
    const baseCart = cart.map(item => {
        const unit = parseFloat(item.unit) || 0;
        const price = parseFloat(item.unitPrice) || 0;
        const itemVatPerUnit = parseFloat(item.vat) || 0;
        const itemDiscountPerUnit = parseFloat(item.discount) || 0;
        
        const lineBaseValue = unit * price;
        const lineDirectVat = itemVatPerUnit * unit;
        const lineDirectDiscount = itemDiscountPerUnit * unit;

        // Formula: (Qty × Price) + (Qty × VAT/u) - (Qty × Disc/u)
        const productTotal = lineBaseValue + lineDirectVat - lineDirectDiscount;

        totalBaseValue += lineBaseValue;
        totalDirectVat += lineDirectVat;
        totalDirectDiscount += lineDirectDiscount;
        sumOfProductTotals += productTotal;

        return { ...item, unit, price, lineBaseValue, lineDirectVat, lineDirectDiscount, productTotal };
    });

    // Final Invoice Summary Totals
    const grandTotal = sumOfProductTotals + globalVatNum - globalDiscountNum;
    const remainingAmount = grandTotal - (parseFloat(paidAmount) || 0);

    // Pass 2: Allocate global adjustments and calculate Purchase Cost/Unit
    const calculatedCart = baseCart.map(item => {
        const weight = totalBaseValue > 0 ? (item.lineBaseValue / totalBaseValue) : 0;
        
        const allocatedGlobalVat = globalVatNum * weight;
        const allocatedGlobalDiscount = globalDiscountNum * weight;

        const totalAllocatedCost = item.productTotal + allocatedGlobalVat - allocatedGlobalDiscount;
        
        const purchaseCostPerUnit = item.unit > 0 ? (totalAllocatedCost / item.unit) : 0;

        return {
            ...item,
            purchaseCostPerUnit,
            landedCostPerUnit: 0 
        };
    });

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
            "item-category": "category",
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
        
        setCart((prev) => [...prev, { ...currentProduct }]);
        setCurrentProduct({ itemName: "", category: "", unit: "", bonusUnit: "", unitPrice: "", vat: "", discount: "" });
        setIsModalOpen(false);
    };

    const handleRemoveProduct = (indexToRemove) => {
        setCart((prev) => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleClearList = () => {
        setCart([]);
        setPaidAmount('');
        setGlobalVat('');
        setGlobalDiscount('');
        
        setPurchaseData({
            invoiceNo: "",
            date: getTodayDate(),
            supplier: "",
            paymentMethod: ""
        });

        setCurrentProduct({ 
            itemName: "", 
            category: "", 
            unit: "", 
            bonusUnit: "", 
            unitPrice: "", 
            vat: "", 
            discount: "" 
        });
    };

    const handleSavePurchase = async () => {
        let generatedInvoiceId = null;
        try {
            if (calculatedCart.length === 0) {
                alert("Cart is empty!");
                return;
            }

            if (!purchaseData.invoiceNo || !purchaseData.supplier) {
                alert("Please fill in the required fields (Invoice No & Supplier).");
                return;
            }

            // 1. AUTO-CREATE / UPSERT MISSING PRODUCTS IN PRODUCTS TABLE
            // Prevents foreign key constraint violations for new items
            const uniqueProducts = [];
            const seenNames = new Set();
            calculatedCart.forEach(item => {
                const trimmedName = item.itemName?.trim();
                if (trimmedName && !seenNames.has(trimmedName)) {
                    seenNames.add(trimmedName);
                    uniqueProducts.push({
                        item_name: trimmedName,
                        category: item.category || "Uncategorized"
                    });
                }
            });

            if (uniqueProducts.length > 0) {
                const { error: productUpsertError } = await supabase
                    .from('products')
                    .upsert(uniqueProducts, { onConflict: 'item_name', ignoreDuplicates: true });

                if (productUpsertError) throw productUpsertError;
            }

            // 2. Insert the Invoice Header
            const { data: invoiceData, error: invoiceError } = await supabase
                .from('vendor_invoices')
                .insert([{
                    invoice_no: purchaseData.invoiceNo,
                    date: purchaseData.date,
                    supplier: purchaseData.supplier,
                    payment_method: purchaseData.paymentMethod,
                    global_vat: globalVatNum,
                    global_discount: globalDiscountNum,
                    grand_total: grandTotal,
                    amount_paid: parseFloat(paidAmount) || 0
                }])
                .select(); 

            if (invoiceError) throw invoiceError;

            generatedInvoiceId = invoiceData[0].id;

            // 3. Format and Insert the Line Items
            const itemsToInsert = calculatedCart.map(item => ({
                invoice_id: generatedInvoiceId,
                item_name: item.itemName.trim(),
                category: item.category || "Uncategorized", 
                qty_unit: item.unit,
                bonus_unit: parseFloat(item.bonusUnit) || 0,
                wholesale_price: item.unitPrice,
                allocated_vat: item.lineDirectVat, 
                allocated_discount: item.lineDirectDiscount,
                line_total: item.productTotal, 
                purchase_cost_per_unit: item.purchaseCostPerUnit
            }));

            const { error: itemsError } = await supabase
                .from('vendor_purchase_items')
                .insert(itemsToInsert);

            if (itemsError) throw itemsError;

            alert("Purchase successfully saved to database!");

            // Optimistic Updates for Local UI Datalists
            if (purchaseData.supplier && !suppliersList.includes(purchaseData.supplier)) {
                setSuppliersList(prev => [...prev, purchaseData.supplier]);
            }

            setProductsList(prev => {
                const updatedList = [...prev];
                calculatedCart.forEach(item => {
                    const name = item.itemName.trim();
                    if (name && !updatedList.includes(name)) {
                        updatedList.push(name);
                    }
                });
                return updatedList;
            });

            handleClearList(); 

        } catch (error) {
            console.error("Database save failed:", error.message);
            // Rollback invoice creation if item insertion failed
            if (generatedInvoiceId) {
                await supabase.from('vendor_invoices').delete().eq('id', generatedInvoiceId);
            }
            alert("Error saving data: " + error.message);
        }
    };

    return (
        <div className="space-y-4 max-w-5xl mx-auto">
            <Card className="p-2">
                <CardHeader className="flex flex-col sm:flex-row sm:justify-between sm:items-center pb-2">
                    <CardTitle className="text-xl">Vendor Purchase Entry</CardTitle>
                    <div className="flex flex-row gap-1 w-full justify-end sm:flex-row sm:justify-end">
                        <AnimatedIconButton 
                            icon={GoToIcon} 
                            title="Go to Inventory"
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
                            <label htmlFor="purchase-inv" className="flex gap-1 text-sm font-medium text-foreground">Invoice No.<p className="text-cancelBtn">*</p></label>
                            <input 
                                type="text" 
                                id="purchase-inv"
                                value={purchaseData.invoiceNo} 
                                onChange={handlePurchaseDataChange}
                                required
                                className="w-full rounded p-1.5 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500" 
                            />
                        </div>
                        <div className="flex flex-col w-full sm:w-1/2">
                            <label htmlFor="entry-date" className="flex gap-1 text-sm font-medium text-foreground">Date<p className="text-cancelBtn">*</p></label>
                            <input 
                                type="date" 
                                id="entry-date"
                                required
                                value={purchaseData.date} 
                                onChange={handlePurchaseDataChange}
                                className="w-full rounded p-1.5 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500" 
                            />
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-between w-full gap-2">
                        <div className="flex flex-col w-full sm:w-1/2">
                            <label htmlFor="supplier-entry" className="flex gap-1 text-sm font-medium text-foreground">Supplier/Vendor<p className="text-cancelBtn">*</p></label>
                            <input 
                                type="text" 
                                id="supplier-entry"
                                className="w-full rounded p-1.5 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                list="supplier-list" 
                                value={purchaseData.supplier} 
                                onChange={handlePurchaseDataChange} 
                                placeholder="Search, select, or type new..." 
                                required
                            />
                            <datalist id="supplier-list">
                                {suppliersList.map(sup => (
                                    <option key={sup} value={sup} />
                                ))}
                            </datalist>
                        </div>
                        <div className="flex flex-col w-full sm:w-1/2">
                            <label htmlFor="payment-method" className="flex gap-1 text-sm font-medium text-foreground">Payment Method<p className="text-cancelBtn">*</p></label>
                            <select 
                                id="payment-method"
                                required
                                value={purchaseData.paymentMethod}
                                onChange={handlePurchaseDataChange}
                                className="w-full rounded p-1.5 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="" disabled>Select payment method...</option>
                                {paymentMethodsList.map((method, index) => (
                                    <option key={index} value={method}>{method}</option>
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
                            <TableHead className="w-[4%] text-center"></TableHead>
                            <TableHead className="text-center w-[4%]">#</TableHead>
                            <TableHead className="w-[20%]">Item Description</TableHead>
                            <TableHead className="w-[8%] text-center">Unit</TableHead>
                            <TableHead className="w-[8%] text-center">Bonus</TableHead>
                            <TableHead className="w-[12%] text-right">Wholesale ৳</TableHead>
                            <TableHead className="w-[8%] text-right">VAT/u</TableHead>
                            <TableHead className="w-[8%] text-right">Disc/u</TableHead>
                            <TableHead className="w-[12%] text-right">Sub-Total</TableHead>
                            <TableHead className="text-wrap w-[16%] text-right font-bold text-blue-600 dark:text-blue-400">
                                Purchase Cost/Unit
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {calculatedCart.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={10} className="empty-purchase text-center py-8 text-muted-foreground">
                                    No items added yet. Click "Add product..." to begin.
                                </TableCell>
                            </TableRow>
                        ) : (
                            calculatedCart.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell className="text-center">
                                        <AnimatedIconButton
                                            icon={RemoveIcon}
                                            title="Remove Product"
                                            variant="secondary"
                                            className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
                                            size="icon"
                                            animationClass="anim-shake"
                                            animationDuration={300}
                                            onClick={() => handleRemoveProduct(index)}
                                            aria-label="Remove Entry"
                                        />
                                    </TableCell>
                                    <TableCell className="text-center">{index + 1}</TableCell>
                                    <TableCell className="font-medium">{item.itemName}</TableCell>
                                    <TableCell className="text-center">{item.unit}</TableCell>
                                    <TableCell className="text-center">{item.bonusUnit || 0}</TableCell>
                                    <TableCell className="text-right">{item.unitPrice}</TableCell>
                                    <TableCell className="text-right">{item.vat || 0}</TableCell>
                                    <TableCell className="text-right">{item.discount || 0}</TableCell>
                                    <TableCell className="text-right font-medium">{item.productTotal.toFixed(2)}</TableCell>
                                    <TableCell className="text-right font-bold text-blue-600 dark:text-blue-400">
                                        {(item.purchaseCostPerUnit || 0).toFixed(2)}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                    <TableFooter className="py-2 px-4 border-t-2">
                        <TableRow>
                            <TableCell colSpan={7}></TableCell>
                            <TableCell colSpan={2} className="text-right text-sm">Global Inv. VAT:</TableCell>
                            <TableCell className="py-0">
                                <input 
                                    className="rounded p-1 w-full border border-input bg-background text-foreground text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    type="number" 
                                    id="global-vat" 
                                    value={globalVat}
                                    onChange={(e) => setGlobalVat(e.target.value)}
                                    placeholder="0.00" 
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={7}></TableCell>
                            <TableCell colSpan={2} className="text-right text-sm">Global Inv. Discount:</TableCell>
                            <TableCell className="py-0">
                                <input 
                                    className="rounded p-1 w-full border border-input bg-background text-foreground text-right focus:outline-none focus:ring-1 focus:ring-blue-500" 
                                    type="number" 
                                    id="global-discount" 
                                    value={globalDiscount}
                                    onChange={(e) => setGlobalDiscount(e.target.value)}
                                    placeholder="0.00" 
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={7}></TableCell>
                            <TableCell colSpan={2} className="text-right font-bold">Grand Total:</TableCell>
                            <TableCell className="py-0">
                                <input 
                                    className="rounded p-1 w-full border border-transparent bg-muted text-foreground text-right font-bold" 
                                    type="text" 
                                    readOnly 
                                    value={grandTotal.toFixed(2)} 
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={7}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Paid:</TableCell>
                            <TableCell className="py-0">
                                <input 
                                    className="rounded p-1 w-full border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500 text-right" 
                                    type="number"
                                    value={paidAmount}
                                    onChange={(e) => setPaidAmount(e.target.value)}
                                    placeholder="0.00"
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={7}></TableCell>
                            <TableCell colSpan={2} className="text-right font-medium">Remaining:</TableCell>
                            <TableCell className="py-0">
                                <input 
                                    className="rounded p-1 w-full border border-transparent bg-muted text-foreground text-right" 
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

            {/* Purchase Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-sm">
                    <form onSubmit={handleAddProduct}>
                        <DialogHeader>
                            <DialogTitle>Add Purchase Items</DialogTitle>
                        </DialogHeader>
                        
                        <div className="flex flex-col gap-4 py-4">
                            <div className="flex flex-col gap-1">
                                <label htmlFor="item-name" className="flex gap-1 text-sm font-medium text-foreground">Item Name<p className="text-cancelBtn">*</p></label>
                                <input 
                                    type="text" 
                                    id="item-name" 
                                    list="item-list"
                                    value={currentProduct.itemName}
                                    onChange={handleProductChange}
                                    className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    placeholder="Search, select, or type new..."
                                    required
                                />
                                <datalist id="item-list">
                                    {productsList.map(prod => (
                                        <option key={prod} value={prod} />
                                    ))}
                                </datalist>
                            </div>
                            
                            <div className="flex gap-2 w-full">
                                <div className="flex flex-col gap-1 w-1/3">
                                    <label htmlFor="item-unit" className="flex gap-1 text-sm font-medium text-foreground">Quantity<p className="text-cancelBtn">*</p></label>
                                    <input 
                                        type="number" 
                                        id="item-unit" 
                                        value={currentProduct.unit}
                                        onChange={handleProductChange}
                                        className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1 w-1/3">
                                    <label htmlFor="item-bonus-unit" className="text-sm font-medium text-foreground">Bonus Qty.</label>
                                    <input 
                                        type="number" 
                                        id="item-bonus-unit" 
                                        value={currentProduct.bonusUnit}
                                        onChange={handleProductChange}
                                        className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                                </div>
                                <div className="flex flex-col gap-1 w-1/3">
                                    <label htmlFor="item-category" className="flex gap-1 text-sm font-medium text-foreground">Category<p className="text-cancelBtn">*</p></label>
                                    <input 
                                        type="text" 
                                        id="item-category" 
                                        list="category-list"
                                        value={currentProduct.category}
                                        onChange={handleProductChange}
                                        placeholder="Select/type..."
                                        className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        required
                                    />
                                    <datalist id="category-list">
                                        {productCategoriesList.map((cat, i) => (
                                            <option key={i} value={cat} />
                                        ))}
                                    </datalist>
                                </div>
                            </div>
                            
                            <div className="flex gap-2 w-full">
                                <div className="flex flex-col gap-1 w-1/3">
                                    <label htmlFor="purchase-unit-price" className="flex gap-1 text-sm font-medium text-foreground">Unit Price ৳<p className="text-cancelBtn">*</p></label>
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
                        
                        <DialogFooter className="flex flex-row justify-end gap-1 sm:gap-0 mt-2">
                            <Button 
                                className="mr-1 bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white"
                                type="button" 
                                variant="default" 
                                onClick={() => setIsModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button 
                                className="bg-okBtn hover:bg-okHoverBtn hover:text-white"
                                type="submit" 
                                variant="default"
                            >
                                Add
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}