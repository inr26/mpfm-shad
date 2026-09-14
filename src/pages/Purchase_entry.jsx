import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  RemoveIcon, 
  GoToIcon 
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
    
    // Dynamic Dropdown & Reference States from Supabase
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
    const [isAutoVat, setIsAutoVat] = useState(true); // Default to Auto-calculating sum
    const [globalDiscount, setGlobalDiscount] = useState('');
    const [isAutoDiscount, setIsAutoDiscount] = useState(true); // Default to Auto-calculating sum

    // Modal product entry state
    const [currentProduct, setCurrentProduct] = useState({
        itemName: "",
        category: "", 
        unit: "",
        bonusUnit: "",
        unitPrice: "",
        vat: "",      
        discount: "",
        calcVatWithBonus: false,
        calcDiscountWithBonus: false
    });

    // --- FETCH DATA FROM SUPABASE ON MOUNT ---
    useEffect(() => {
        const fetchDropdownData = async () => {
            try {
                // 1. Fetch suppliers from `suppliers` table
                const { data: supData, error: supError } = await supabase
                    .from('suppliers')
                    .select('id, name');
                if (supError) throw supError;
                if (supData) setSuppliersList(supData);

                // 2. Fetch products from `products` table
                const { data: prodData, error: prodError } = await supabase
                    .from('products')
                    .select('id, item_name, category');
                if (prodError) throw prodError;
                if (prodData) setProductsList(prodData);

                // 3. Fetch options from `dropdown_options` table for categories and payment methods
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
                console.error("Error fetching initialization data:", error.message);
            }
        };

        fetchDropdownData();
    }, []);

    // --- PRORATION ENGINE (Real-Time Calculations) ---
    let totalBaseValue = 0;
    let totalDirectVat = 0;
    let totalDirectDiscount = 0;
    let sumOfProductTotals = 0;

    // Pass 1: Calculate raw Product Totals from user inputs
    const baseCart = cart.map(item => {
        const unit = parseFloat(item.unit) || 0;
        const bonusUnit = parseFloat(item.bonusUnit) || 0;
        const price = parseFloat(item.unitPrice) || 0;
        const itemVatPerUnit = parseFloat(item.vat) || 0;
        const itemDiscountPerUnit = parseFloat(item.discount) || 0;
        const calcVatWithBonus = item.calcVatWithBonus || false;
        const calcDiscountWithBonus = item.calcDiscountWithBonus || false;
        
        const lineBaseValue = unit * price;
        
        // VAT calculates based on checkbox
        const effectiveVatQty = calcVatWithBonus ? (unit + bonusUnit) : unit;
        const lineDirectVat = itemVatPerUnit * effectiveVatQty;
        
        // Discount calculates based on checkbox
        const effectiveDiscountQty = calcDiscountWithBonus ? (unit + bonusUnit) : unit;
        const lineDirectDiscount = itemDiscountPerUnit * effectiveDiscountQty;

        // productTotal represents base amount ONLY to prevent double-counting when aggregated into Globals
        const productTotal = lineBaseValue;

        totalBaseValue += lineBaseValue;
        totalDirectVat += lineDirectVat;
        totalDirectDiscount += lineDirectDiscount;
        sumOfProductTotals += productTotal;

        return { 
            ...item, 
            unit, 
            bonusUnit,
            price, 
            lineBaseValue, 
            lineDirectVat, 
            lineDirectDiscount, 
            productTotal 
        };
    });

    // Determine Global Adjustments based on User Input vs Auto-Sum Mode
    const globalVatNum = isAutoVat ? totalDirectVat : (parseFloat(globalVat) || 0);
    const globalDiscountNum = isAutoDiscount ? totalDirectDiscount : (parseFloat(globalDiscount) || 0);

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
        const { id, value, type, checked } = e.target;

        if (id === "calc-vat-bonus") {
            setCurrentProduct((prev) => ({ ...prev, calcVatWithBonus: checked }));
            return;
        }
        
        if (id === "calc-discount-bonus") {
            setCurrentProduct((prev) => ({ ...prev, calcDiscountWithBonus: checked }));
            return;
        }

        const keyMap = {
            "item-name": "itemName",
            "item-category": "category",
            "item-unit": "unit",
            "item-bonus-unit": "bonusUnit",
            "purchase-unit-price": "unitPrice",
            "individual-vat": "vat",
            "individual-discount": "discount"
        };

        // Auto-populate Category if an existing product name is selected
        if (id === "item-name") {
            const existingProduct = productsList.find(
                p => p.item_name.toLowerCase() === value.toLowerCase()
            );
            if (existingProduct && existingProduct.category) {
                setCurrentProduct((prev) => ({ 
                    ...prev, 
                    itemName: value, 
                    category: existingProduct.category 
                }));
                return;
            }
        }

        setCurrentProduct((prev) => ({ ...prev, [keyMap[id]]: value }));
    };

    const handleAddProduct = (e) => {
        e.preventDefault();
        if (!currentProduct.itemName || !currentProduct.unitPrice) return;
        
        setCart((prev) => [...prev, { ...currentProduct }]);
        setCurrentProduct({ 
            itemName: "", 
            category: "", 
            unit: "", 
            bonusUnit: "", 
            unitPrice: "", 
            vat: "", 
            discount: "",
            calcVatWithBonus: false,
            calcDiscountWithBonus: false 
        });
        setIsModalOpen(false);
    };

    const handleRemoveProduct = (indexToRemove) => {
        setCart((prev) => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleClearList = () => {
        setCart([]);
        setPaidAmount('');
        setGlobalVat('');
        setIsAutoVat(true);
        setGlobalDiscount('');
        setIsAutoDiscount(true);
        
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
            discount: "",
            calcVatWithBonus: false,
            calcDiscountWithBonus: false
        });
    };

    const handleSavePurchase = async () => {
        let createdInvoiceId = null;

        try {
            if (calculatedCart.length === 0) {
                alert("Cart is empty!");
                return;
            }

            if (!purchaseData.invoiceNo.trim() || !purchaseData.supplier.trim()) {
                alert("Please fill in the required fields (Invoice No & Supplier).");
                return;
            }

            const supplierNameInput = purchaseData.supplier.trim();

            // 1. Resolve Supplier ID directly from Database
            let supplierId = null;
            const { data: existingSups, error: supFindErr } = await supabase
                .from('suppliers')
                .select('id')
                .ilike('name', supplierNameInput)
                .limit(1);

            if (supFindErr) throw supFindErr;

            if (existingSups && existingSups.length > 0) {
                supplierId = existingSups[0].id;
            } else {
                const { data: newSupplier, error: supErr } = await supabase
                    .from('suppliers')
                    .insert([{ name: supplierNameInput }])
                    .select('id, name')
                    .single();

                if (supErr) throw supErr;
                supplierId = newSupplier.id;
                setSuppliersList(prev => [...prev, newSupplier]);
            }

            // 2. Resolve Product IDs directly from Database
            const productIdMap = {};
            for (const item of calculatedCart) {
                const nameTrimmed = item.itemName.trim();
                if (productIdMap[nameTrimmed]) continue;

                const { data: existingProds, error: findErr } = await supabase
                    .from('products')
                    .select('id')
                    .ilike('item_name', nameTrimmed)
                    .limit(1);

                if (findErr) throw findErr;

                if (existingProds && existingProds.length > 0) {
                    productIdMap[nameTrimmed] = existingProds[0].id;
                } else {
                    const { data: newProd, error: prodErr } = await supabase
                        .from('products')
                        .insert([{
                            item_name: nameTrimmed,
                            category: item.category || "Uncategorized"
                        }])
                        .select('id, item_name, category')
                        .single();

                    if (prodErr) throw prodErr;
                    productIdMap[nameTrimmed] = newProd.id;
                    setProductsList(prev => [...prev, newProd]);
                }
            }

            // Guard: Verify all products were resolved properly
            for (const item of calculatedCart) {
                const resolvedId = productIdMap[item.itemName.trim()];
                if (!resolvedId) {
                    throw new Error(`Failed to resolve product ID for "${item.itemName}".`);
                }
            }

            // 3. Insert Invoice Header into `vendor_invoices`
            const paidAmountNum = parseFloat(paidAmount) || 0;

            const { data: invoiceData, error: invoiceError } = await supabase
                .from('vendor_invoices')
                .insert([{
                    invoice_no: purchaseData.invoiceNo.trim(),
                    date: purchaseData.date,
                    supplier_id: supplierId,
                    payment_method: purchaseData.paymentMethod || null,
                    global_vat: globalVatNum,
                    global_discount: globalDiscountNum,
                    grand_total: grandTotal,
                    amount_paid: paidAmountNum
                }])
                .select('id')
                .single();

            if (invoiceError) throw invoiceError;
            createdInvoiceId = invoiceData.id;

            // 4. Insert Line Items into `vendor_purchase_items`
            const itemsToInsert = calculatedCart.map(item => ({
                invoice_id: createdInvoiceId,
                product_id: productIdMap[item.itemName.trim()],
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

            alert("Purchase entry successfully saved!");
            handleClearList();

        } catch (error) {
            console.error("Database save failed:", error.message);
            if (createdInvoiceId) {
                await supabase.from('vendor_invoices').delete().eq('id', createdInvoiceId);
            }
            alert("Error saving data: " + error.message);
        }
    };

    return (
        <div className="space-y-4 max-w-5xl mx-auto">
            <Card className="p-2">
                <CardHeader className="flex w-full flex-col sm:flex-row sm:justify-between sm:items-center pb-2">
                    <CardTitle className="text-xl w-full">Vendor Purchase Entry</CardTitle>
                    <div className="flex flex-col gap-1 w-full items-center justify-center sm:flex-row sm:justify-end">
                        <div className="flex gap-1 justify-evenly">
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
                        </div>
                        <div>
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
                                    <option key={sup.id} value={sup.name} />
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
                            {/* <TableHead className="w-[4%] text-center"></TableHead> */}
                            <TableHead className="text-center w-[10%]" colSpan="2">#</TableHead>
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
                                    <TableCell className="text-center w-fit">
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
                                    <TableCell className="text-center w-[10px]">{index + 1}</TableCell>
                                    <TableCell className="font-medium  text-wrap">
                                        {item.itemName}
                                        {item.calcVatWithBonus && (
                                            <span className="block text-[10px] text-blue-600 font-normal  text-wrap">
                                                (VAT on Bonus Qty included)
                                            </span>
                                        )}
                                        {item.calcDiscountWithBonus && (
                                            <span className="block text-[10px] text-blue-600 font-normal">
                                                (Discount on Bonus Qty included)
                                            </span>
                                        )}
                                    </TableCell>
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
                            <TableCell colSpan={2} className="text-right text-sm">
                                <div className="flex items-center justify-end gap-1">
                                    <span>Global Inv. VAT:</span>
                                    <button 
                                        type="button" 
                                        onClick={() => {
                                            if (!isAutoVat) {
                                                setIsAutoVat(true);
                                            } else {
                                                setIsAutoVat(false);
                                                setGlobalVat(totalDirectVat ? totalDirectVat.toFixed(2) : '');
                                            }
                                        }}
                                        className={`text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
                                            isAutoVat 
                                                ? "bg-blue-600 text-white border-blue-600" 
                                                : "bg-muted text-muted-foreground border-input hover:bg-accent"
                                        }`}
                                        title={isAutoVat ? "Auto-calculating sum of item VATs. Click to switch to manual." : "Click to auto-calculate sum of item VATs"}
                                    >
                                        {isAutoVat ? "Auto" : "Calc"}
                                    </button>
                                </div>
                            </TableCell>
                            <TableCell className="py-0">
                                <input 
                                    className="rounded p-1 w-full border border-input bg-background text-foreground text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    type="number" 
                                    id="global-vat" 
                                    value={isAutoVat ? (totalDirectVat ? totalDirectVat.toFixed(2) : '') : globalVat}
                                    onChange={(e) => {
                                        setIsAutoVat(false);
                                        setGlobalVat(e.target.value);
                                    }}
                                    placeholder="0.00" 
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={7}></TableCell>
                            <TableCell colSpan={2} className="text-right text-sm">
                                <div className="flex items-center justify-end gap-1">
                                    <span>Global Inv. Discount:</span>
                                    <button 
                                        type="button" 
                                        onClick={() => {
                                            if (!isAutoDiscount) {
                                                setIsAutoDiscount(true);
                                            } else {
                                                setIsAutoDiscount(false);
                                                setGlobalDiscount(totalDirectDiscount ? totalDirectDiscount.toFixed(2) : '');
                                            }
                                        }}
                                        className={`text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
                                            isAutoDiscount 
                                                ? "bg-blue-600 text-white border-blue-600" 
                                                : "bg-muted text-muted-foreground border-input hover:bg-accent"
                                        }`}
                                        title={isAutoDiscount ? "Auto-calculating sum of item Discounts. Click to switch to manual." : "Click to auto-calculate sum of item Discounts"}
                                    >
                                        {isAutoDiscount ? "Auto" : "Calc"}
                                    </button>
                                </div>
                            </TableCell>
                            <TableCell className="py-0">
                                <input 
                                    className="rounded p-1 w-full border border-input bg-background text-foreground text-right focus:outline-none focus:ring-1 focus:ring-blue-500" 
                                    type="number" 
                                    id="global-discount" 
                                    value={isAutoDiscount ? (totalDirectDiscount ? totalDirectDiscount.toFixed(2) : '') : globalDiscount}
                                    onChange={(e) => {
                                        setIsAutoDiscount(false);
                                        setGlobalDiscount(e.target.value);
                                    }}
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
                <DialogContent className="sm:max-w-md">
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
                                        <option key={prod.id} value={prod.item_name} />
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

                            <div className="flex flex-col items-left sm:flex-row gap-2 pt-1 border-t mt-1 justify-between">
                                <div className="flex items-center gap-1">
                                    <input 
                                        type="checkbox" 
                                        id="calc-vat-bonus"
                                        checked={currentProduct.calcVatWithBonus}
                                        onChange={handleProductChange}
                                        className="h-4 w-4 rounded border-input text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    />
                                    <label htmlFor="calc-vat-bonus" className="text-xs font-medium text-foreground cursor-pointer select-none">
                                        Calculate VAT with Bonus Qty.
                                    </label>
                                </div>
                                <div className="flex items-center gap-1">
                                    <input 
                                        type="checkbox" 
                                        id="calc-discount-bonus"
                                        checked={currentProduct.calcDiscountWithBonus}
                                        onChange={handleProductChange}
                                        className="h-4 w-4 rounded border-input text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    />
                                    <label htmlFor="calc-discount-bonus" className="text-xs font-medium text-foreground cursor-pointer select-none">
                                        Calculate Discount with Bonus Qty.
                                    </label>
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