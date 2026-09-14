import { useState, useEffect } from 'react';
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { 
  RemoveIcon, 
  GoToIcon,
  SyncIcon 
} from "../components/layout/Icons";

export default function POS() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  
  // Database States
  const [customers, setCustomers] = useState([]);
  const [farmerCycles, setFarmerCycles] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  
  // Form States
  const [posDate, setPosDate] = useState(today);
  const [invoiceNo, setInvoiceNo] = useState('');
  const [selectedFarmerId, setSelectedFarmerId] = useState(null);
  const [selectedCycleId, setSelectedCycleId] = useState(null);
  const [selectedFarmerCustomId, setSelectedFarmerCustomId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerCellNo, setCustomerCellNo] = useState('');

  // Cart & Calculation States
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState('');
  const [advance, setAdvance] = useState('');
  const [note, setNote] = useState('');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemQuantity, setItemQuantity] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [qtyPlaceholder, setQtyPlaceholder] = useState("Enter quantity...");
  const [pricePlaceholder, setPricePlaceholder] = useState("Enter unit price...");

  // Initialize Data
  useEffect(() => {
    fetchInitialData();
    generateSuggestedInvoiceID();
  }, []);

  const fetchInitialData = async () => {
    try {
      // 1. Fetch Farmers
      const { data: farmerData } = await supabase
        .from('farmers')
        .select('*')
        .order('name');
      if (farmerData) setCustomers(farmerData);

      // 2. Fetch Farmer Cycles
      const { data: cycleData } = await supabase
        .from('farmer_cycles')
        .select('*')
        .order('start_date', { ascending: false });
      if (cycleData) setFarmerCycles(cycleData);

      // 3. Fetch Products
      const { data: productData } = await supabase
        .from('products')
        .select('*');
      if (productData) setProducts(productData);

      // 4. Fetch Inventory Summary View
      const { data: invData } = await supabase
        .from('view_inventory_summary')
        .select('*');
      if (invData) setInventory(invData);

    } catch (error) {
      console.error("Error fetching POS data:", error);
    }
  };

  const generateSuggestedInvoiceID = async () => {
    try {
      const { data } = await supabase
        .from('sales_invoices')
        .select('invoice_no')
        .order('created_at', { ascending: false })
        .limit(1);
      
      if (data && data.length > 0) {
        const lastId = parseInt(data[0].invoice_no, 10);
        setInvoiceNo(isNaN(lastId) ? "1001" : (lastId + 1).toString());
      } else {
        setInvoiceNo("1001");
      }
    } catch (error) {
      setInvoiceNo("1001");
    }
  };

  // Dynamic Placeholders & Price Auto-Fill
  useEffect(() => {
    const fetchDynamicPlaceholders = async () => {
      const selectedProduct = inventory.find(
        (item) => item.item_name === itemName
      );

      if (selectedProduct) {
        setQtyPlaceholder(`Available units: ${selectedProduct.closing_stock}`);
        
        const costInfo = selectedProduct.cost_per_unit ? ` | Cost: ৳${selectedProduct.cost_per_unit}` : '';
        if (selectedProduct.wholesale_rate) {
          setPricePlaceholder(`Wholesale: ৳${selectedProduct.wholesale_rate}${costInfo}`);
        } else {
          setPricePlaceholder(`Enter unit price...${costInfo}`);
        }
      } else {
        setQtyPlaceholder("Enter quantity...");
        setPricePlaceholder("Enter unit price...");
      }
    };

    if (itemName) fetchDynamicPlaceholders();
  }, [itemName, inventory]);

  // Derived matching farmers list based on customerName
  const matchingFarmers = customers.filter(
    (c) => customerName.trim() !== '' && c.name.trim().toLowerCase() === customerName.trim().toLowerCase()
  );
  const isFarmerMatched = matchingFarmers.length > 0;

  const updateFarmerCycleSelection = (farmerId) => {
    if (!farmerId) {
      setSelectedCycleId(null);
      return;
    }
    // Find active cycle (end_date is null) or latest cycle for farmer
    const farmerActiveCycle = farmerCycles.find(
      (c) => c.farmer_id === farmerId && !c.end_date
    ) || farmerCycles.find((c) => c.farmer_id === farmerId);

    setSelectedCycleId(farmerActiveCycle ? farmerActiveCycle.id : null);
  };

  const handleCustomerChange = (e) => {
    const selectName = e.target.value;
    setCustomerName(selectName);

    const matches = customers.filter(
      (c) => selectName.trim() !== '' && c.name.trim().toLowerCase() === selectName.trim().toLowerCase()
    );

    if (matches.length > 0) {
      const firstMatch = matches[0];
      setSelectedFarmerCustomId(firstMatch.farmer_custom_id);
      setSelectedFarmerId(firstMatch.id);
      setCustomerAddress(firstMatch.address || '');
      setCustomerCellNo(firstMatch.contact || '');
      updateFarmerCycleSelection(firstMatch.id);
    } else {
      setSelectedFarmerCustomId('');
      setSelectedFarmerId(null);
      setSelectedCycleId(null);
    }
  };

  const handleFarmerCustomIdChange = (e) => {
    const customId = e.target.value;
    setSelectedFarmerCustomId(customId);

    const foundCustomer = customers.find(
      (c) => c.farmer_custom_id === customId
    );

    if (foundCustomer) {
      setSelectedFarmerId(foundCustomer.id);
      setCustomerAddress(foundCustomer.address || '');
      setCustomerCellNo(foundCustomer.contact || '');
      updateFarmerCycleSelection(foundCustomer.id);
    } else {
      setSelectedFarmerId(null);
      setSelectedCycleId(null);
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    const quantityToUse = itemQuantity ? Number(itemQuantity) : 1;
    const sanitizedItemName = itemName.trim();
    
    if (!sanitizedItemName || !itemPrice) return;

    const selectedProduct = inventory.find(
      (item) => item.item_name.trim() === sanitizedItemName 
    ) || products.find((p) => p.item_name.trim() === sanitizedItemName);

    if (!selectedProduct) {
      alert("Invalid selection. Please select an exact product from the list.");
      return;
    }

    if (selectedProduct.closing_stock !== undefined && quantityToUse > Number(selectedProduct.closing_stock)) {
      alert(`Warning: Requested quantity (${quantityToUse}) exceeds available stock (${selectedProduct.closing_stock}).`);
      return; 
    }

  const newItem = {
    cartId: Date.now(),
    productId: selectedProduct.product_id || selectedProduct.id,
    name: selectedProduct.item_name,
    quantity: quantityToUse,
    costPerUnit: Number(selectedProduct.cost_per_unit || 0),
    price: Number(itemPrice),
    total: quantityToUse * Number(itemPrice),
  };

  setCart((prev) => [...prev, newItem]);
  setIsModalOpen(false);
  setItemName('');
  setItemQuantity('');
  setItemPrice('');
};

  const handleRemoveFromCart = (cartId) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleClearCart = () => {
    setCustomerName('');
    setCustomerAddress('');
    setCustomerCellNo('');
    setSelectedFarmerCustomId('');
    setSelectedFarmerId(null);
    setSelectedCycleId(null);
    setCart([]);
    setDiscount('');
    setAdvance('');
    setNote('');
    setItemName('');
    setItemQuantity('');
    setItemPrice('');
    setIsModalOpen(false);
    generateSuggestedInvoiceID();
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = Number(discount) || 0;
  const advanceAmount = Number(advance) || 0;
  const grandTotal = totalAmount - discountAmount;
  const dueAmount = grandTotal - advanceAmount;

  const handleSaveSale = async () => {
    if (!invoiceNo.trim()) {
      alert("Please enter an Invoice Number.");
      return;
    }

    if (cart.length === 0) {
      alert("Please add at least one product to the cart before saving.");
      return;
    }

    let createdInvoiceId = null;

    try {
      // 1. Insert Sales Invoice
      const { data: invoiceData, error: invoiceError } = await supabase
        .from('sales_invoices')
        .insert({
          invoice_no: invoiceNo,
          date: posDate,
          farmer_id: selectedFarmerId || null,
          cycle_id: selectedCycleId || null,
          discount: discountAmount,
          grand_total: grandTotal,
          amount_paid: advanceAmount,
          notes: note
        })
        .select()
        .single();

      if (invoiceError) throw invoiceError;
      
      createdInvoiceId = invoiceData.id;

      // 2. Insert Sales Items with required product_id foreign key
      const itemsToInsert = cart.map((item) => ({
        invoice_id: invoiceData.id,
        product_id: item.productId,
        qty: item.quantity,
        unit_price: item.price
      }));

      const { error: itemsError } = await supabase
        .from('sales_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      alert("Sale saved successfully!");
      handleClearCart();
      fetchInitialData();
    } catch (error) {
      console.error("Error saving sale:", error);
      
      if (createdInvoiceId) {
        await supabase.from('sales_invoices').delete().eq('id', createdInvoiceId);
      }
      
      alert(`Failed to save sale. The invoice has been safely reversed. Error: ${error.message}`);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <Card className="p-2">
        <CardHeader className="flex justify-between">
          <CardTitle className="text-xl pb-2">POS</CardTitle>
          <div className='flex flex-col sm:flex-row gap-1 justify-end items-end'>
            <AnimatedIconButton 
                    icon={SyncIcon} 
                    title="Sync Database"
                    animationClass="anim-spin-once"
                    className="p-2 bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                    onClick={fetchInitialData}
                    size="icon"
                  />
            <div className='flex gap'>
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
                onClick={() => navigate("/returns_refunds")}
              >
                Process Return
              </AnimatedIconButton>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex justify-between w-full gap-2">
            <div className="flex flex-col w-1/2">
              <label htmlFor="inv-no" className="flex gap-1 font-bangla text-sm font-medium text-foreground">
                নংঃ<p className="text-cancelBtn">*</p>
              </label>
              <input 
                type="text" 
                id="inv-no" 
                required
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                placeholder="Enter Invoice No..."
                className="w-full rounded p-1 cursor-pointer border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500" 
              />
            </div>
            <div className="flex flex-col w-1/2">
              <label htmlFor="pos-date" className="flex gap-1 font-bangla text-sm font-medium text-foreground">
                তারিখঃ<p className="text-cancelBtn">*</p>
              </label>
              <input 
                type="date" 
                id="pos-date" 
                required
                value={posDate}
                onChange={(e) => setPosDate(e.target.value)}
                className="w-full rounded p-1 cursor-pointer border border-input bg-background text-foreground" 
              />
            </div>
          </div>
          <div className="flex w-full justify-between gap-2">
            <div className='flex flex-col w-full'>
              <label htmlFor="pos-name" className="flex gap-1 font-bangla text-sm font-medium text-foreground">
                নামঃ<p className="text-cancelBtn">*</p>
              </label>
              <input 
                type="text" 
                id="pos-name" 
                required
                className="w-full rounded-sm cursor-pointer border border-input bg-background text-foreground p-1"
                list="customer-list"
                placeholder="Search or type customer name..."
                value={customerName}
                onChange={handleCustomerChange} 
              />
              <datalist id="customer-list">
                {Array.from(new Set(customers.map((c) => c.name))).map((name, index) => (
                  <option key={index} value={name} />
                ))}
              </datalist>
            </div>
            {isFarmerMatched && (
              <div className='flex flex-col w-full'>
                <label htmlFor="pos-fl-id" className="flex gap-1 font-bangla text-sm font-medium text-foreground">
                  Farmer ID <span className='text-cancelBtn'>*</span>
                </label>
                <select 
                  id="pos-fl-id" 
                  required
                  className="w-full rounded-sm cursor-pointer border border-input bg-background text-foreground p-1"
                  value={selectedFarmerCustomId}
                  onChange={handleFarmerCustomIdChange}
                >
                  {matchingFarmers.map((customer) => (
                    <option key={customer.id} value={customer.farmer_custom_id}>
                      {customer.farmer_custom_id} {customer.contact ? `- ${customer.contact}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="flex flex-col">
            <label htmlFor="pos-address" className="flex gap-1 font-bangla text-sm font-medium text-foreground">
              ঠিকানাঃ<p className="text-cancelBtn">*</p>
            </label>
            <input 
              type="text" 
              id="pos-address" 
              required
              className="w-full rounded-sm cursor-pointer border border-input bg-background text-foreground p-1" 
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder="ঠিকানা..."
            />
          </div>
          <div className="flex flex-col w-full">
            <label htmlFor="pos-cell" className="flex gap-1 font-bangla text-sm font-medium text-foreground">
              মোবাইলঃ<p className="text-cancelBtn">*</p>
            </label>
            <input 
              type="text" 
              id="pos-cell" 
              maxLength={11} 
              required
              className="w-full rounded-sm cursor-pointer border border-input bg-background text-foreground p-1"
              value={customerCellNo}
              onChange={(e) => setCustomerCellNo(e.target.value)}
              placeholder="017xxxxxxxx"
            />
          </div>
        </CardContent>
        <CardFooter className="my-2 p-2 items-center justify-center">
          <Button 
            type="button"
            variant="default"
            className="mt-2 bg-cartBtn hover:bg-cartHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]"
            onClick={() => setIsModalOpen(true)}
          >
            Select Products
          </Button>
        </CardFooter>
      </Card>
      
      <div className="w-full overflow-x-auto">
        <Table className="w-full table-fixed">
          <TableHeader className="bg-muted">
            <TableRow>
              {/* <TableHead className="w-[5%] text-center"></TableHead> */}
              <TableHead className="w-[20%] text-center" colSpan="2">#</TableHead>
              <TableHead className="w-[37%] font-bangla text-sm font-medium text-foreground">পণ্যের বিবরণ</TableHead>
              <TableHead className="w-[15%] font-bangla text-sm font-medium text-foreground text-center">পরিমাণ</TableHead>
              <TableHead className="w-[15%] font-bangla text-sm font-medium text-foreground text-center">দর</TableHead>
              <TableHead className="w-[20%] font-bangla text-sm font-medium text-foreground text-center">টাকা</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cart.map((item, index) => (
              <TableRow key={item.cartId}>
                <TableCell className="text-center px-1">
                  <AnimatedIconButton
                    icon={RemoveIcon}
                    title="Remove Entry"
                    variant="secondary"
                    className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
                    size="icon"
                    animationClass="anim-shake"
                    animationDuration={300}
                    onClick={() => handleRemoveFromCart(item.cartId)}
                    aria-label="Remove Entry"
                  />
                </TableCell>
                <TableCell className="text-center">
                  {String(index + 1).padStart(2, '0')}
                </TableCell>
                <TableCell className="text-left text-wrap">{item.name}</TableCell>
                <TableCell className="text-center">{item.quantity}</TableCell>
                <TableCell className="text-right">{item.price}</TableCell>
                <TableCell className="text-right">{item.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
            
            {cart.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="empty-cart text-center py-4 text-muted-foreground">
                  No items added yet...
                </TableCell>
              </TableRow>
            )}
          </TableBody>

          <TableFooter className="p-0 m-0 py-2">
            <TableRow>
              <TableCell colSpan={4}></TableCell>
              <TableCell className="font-bangla text-sm font-medium text-foreground text-right">ছাড়ঃ</TableCell>
              <TableCell>
                <input 
                  type="number" 
                  placeholder="Enter discount" 
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="cursor-pointer w-full p-1 text-sm border border-input bg-background text-foreground rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={4}></TableCell>
              <TableCell className="font-bangla text-sm font-medium text-foreground text-right">মোটঃ</TableCell>
              <TableCell className="text-right text-foreground font-medium">৳{totalAmount.toFixed(2)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={4}></TableCell>
              <TableCell className="font-bangla text-sm font-medium text-foreground text-right">অগ্রিমঃ</TableCell>
              <TableCell>
                <input 
                  type="number" 
                  placeholder="Enter advance" 
                  min="0"
                  value={advance}
                  onChange={(e) => setAdvance(e.target.value)}
                  className="w-full cursor-pointer p-1 text-sm border border-input bg-background text-foreground rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={4}></TableCell>
              <TableCell className="font-bangla text-sm font-medium text-foreground text-right">বাকিঃ</TableCell>
              <TableCell className="text-right text-foreground font-medium">৳{dueAmount.toFixed(2)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={6} className="p-2">
                <div className="flex items-center gap-2 w-full">
                  <span className="font-bangla text-sm font-medium text-foreground whitespace-nowrap">নোটঃ</span>
                  <input
                    type="text"
                    placeholder="Enter note..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full p-1 text-sm border border-input bg-background text-foreground rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>

        <div className="flex w-full justify-center gap-2 mt-4 p-2">
          <Button onClick={handleClearCart} className="bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">
            Clear Cart
          </Button>
          <Button onClick={handleSaveSale} className="bg-okBtn hover:bg-okHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">
            Save Sale
          </Button>
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-sm">
          <form onSubmit={handleAddToCart}>
            <DialogHeader>
              <DialogTitle>Select Product</DialogTitle>
              <DialogDescription className="hidden">
                Add products to your cart.
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex flex-col gap-4 py-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="pos-item-name" className="flex gap-1 text-sm font-medium text-foreground">
                  Product Name<p className='text-cancelBtn'>*</p>
                </label>
                <input 
                  type="text" 
                  id="pos-item-name"
                  list="product-datalist"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Select product..."
                  required
                  className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <datalist id="product-datalist">
                  {inventory.map((item) => (
                    <option key={item.product_id || item.item_name} value={item.item_name} />
                  ))}
                </datalist>
              </div>
              
              <div className="flex flex-col gap-1">
                <label htmlFor="pos-quantity" className="flex gap-1 text-sm font-medium text-foreground">
                  Quantity (Units)<p className='text-cancelBtn'>*</p>
                </label>
                <input 
                  type="number" 
                  id="pos-quantity" 
                  min="1"
                  max={
                    inventory.find(item => item.item_name.trim() === itemName.trim())?.closing_stock || undefined
                  }
                  value={itemQuantity}
                  onChange={(e) => setItemQuantity(e.target.value)}
                  placeholder={qtyPlaceholder}
                  required
                  className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              
              <div className="flex flex-col gap-1">
                <label htmlFor="pos-u-price" className="flex gap-1 text-sm font-medium text-foreground">
                  Unit Price (৳)<p className='text-cancelBtn'>*</p>
                </label>
                <input 
                  type="number" 
                  id="pos-u-price" 
                  min="0"
                  step="any"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  placeholder={pricePlaceholder}
                  required
                  className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <DialogFooter className="flex gap-1 sm:gap-0 flex-row justify-end">
              <DialogClose asChild>
                <Button 
                  type="button" 
                  onClick={() => {
                    setIsModalOpen(false);
                    setItemName('');
                    setItemQuantity('');
                    setItemPrice('');
                  }}
                  variant="default"
                  className="bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" variant="default" className="bg-okBtn hover:bg-okHoverBtn hover:text-white">
                Add to Cart
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}