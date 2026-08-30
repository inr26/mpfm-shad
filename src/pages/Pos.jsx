import { useState } from 'react';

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

const dummyCustomers = [
  { id: '1', name: 'মোঃ রফিকুল ইসলাম', address: 'হাসনাবাদ, রায়পুরা', phone: '01711223344' },
  { id: '2', name: 'আব্দুল করিম', address: 'মেহেরপুর, নরসিংদী', phone: '01899887766' },
  { id: '3', name: 'সুমন আহমেদ', address: 'শাওড়াতলী বাজার', phone: '01900112233' },
];

const dummyItemList = [
  { id: '1', name: 'Doxivet', available: '10' },
  { id: '2', name: 'Biosol', available: '5' },
  { id: '3', name: 'Hicomox', available: '3' }
];

export default function POS() {

  const today = new Date().toISOString().split('T')[0];
  const [posDate, setPosDate] = useState(today);
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerCellNo, setCustomerCellNo] = useState('');

  const navigate = useNavigate();
  // Cart & Calculation States
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState('');
  const [advance, setAdvance] = useState('');
  const [note, setNote] = useState('');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemQuantity, setItemQuantity] = useState('');
  const [itemPrice, SetItemPrice] = useState(''); 

  const handleCustomerChange = (e) => {
    const selectName = e.target.value;
    setCustomerName(selectName);

    const foundCustomer = dummyCustomers.find(
      (c) => c.name.toLocaleLowerCase() === selectName.toLocaleLowerCase()
    );

    if (foundCustomer) {
      setCustomerAddress(foundCustomer.address);
      setCustomerCellNo(foundCustomer.phone);
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    
    const quantityToUse = itemQuantity ? Number(itemQuantity) : 1;

    if (!itemName || !itemPrice) return;

    const selectedProduct = dummyItemList.find(
      (item) => item.name.toLowerCase() === itemName.toLowerCase()
    );

    if (selectedProduct && quantityToUse > Number(selectedProduct.available)) {
      alert(`Warning: The entered quantity (${quantityToUse}) exceeds the available amount (${selectedProduct.available}).`);
      return; 
    }

    const newItem = {
      cartId: Date.now(),
      name: itemName,
      quantity: quantityToUse,
      price: Number(itemPrice),
      total: quantityToUse * Number(itemPrice),
    };

    setCart((prev) => [...prev, newItem]);

    setIsModalOpen(false);
    setItemName('');
    setItemQuantity('');
    SetItemPrice('');
  };

  const handleRemoveFromCart = (cartId) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleClearCart = () => {
    setCustomerName('');
    setCustomerAddress('');
    setCustomerCellNo('');
    setCart([]);
    setDiscount('');
    setAdvance('');
    setNote('');
    setPosDate(today);
    setItemName('');
    setItemQuantity('');
    SetItemPrice('');
    setIsModalOpen(false);
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = Number(discount) || 0;
  const advanceAmount = Number(advance) || 0;
  const dueAmount = totalAmount - discountAmount - advanceAmount;

  const selectedProduct = dummyItemList.find(
    (item) => item.name.toLowerCase() === itemName.toLowerCase()
  );

  const handleSaveSale = () => {
    if (cart.length === 0) {
      alert("Please add at least one product to the cart before saving.");
      return;
    }

    const saleRecord = {
      date: posDate,
      customer: {
        name: customerName,
        address: customerAddress,
        phone: customerCellNo
      },
      items: cart,
      summary: {
        total: totalAmount,
        discount: discountAmount,
        advance: advanceAmount,
        due: dueAmount,
        note: note
      }
    };

    console.log("Sale Saved Successfully:", saleRecord);
    alert("Sale saved successfully! Check the console for the data structure.");
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <Card className="p-2">
        <CardHeader className="flex justify-between">
          <CardTitle className="text-xl pb-2">POS</CardTitle>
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
                    onClick={() => navigate("/returns_refunds")}
                  >
                    Process Return
            </AnimatedIconButton>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex justify-between w-full gap-2">
            <div className="flex flex-col w-1/2">
              <label htmlFor="inv-no" className="flex gap-1 font-bangla text-sm font-medium text-foreground">নংঃ<p className="text-cancelBtn">*</p></label>
              <input 
                type="number" name="" id="inv-no" required
                className="w-full rounded p-1 cursor-pointer border border-input bg-background text-foreground" />
            </div>
            <div className="flex flex-col w-1/2">
              <label htmlFor="pos-date" className="flex gap-1 font-bangla text-sm font-medium text-foreground">তারিখঃ<p className="text-cancelBtn">*</p></label>
              <input 
                type="date" name="" id="pos-date" required
                value={posDate}
                onChange={(e) => setPosDate(e.target.value)}
                className="w-full rounded p-1 cursor-pointer border border-input bg-background text-foreground" />
            </div>
          </div>
          <div className="flex flex-col">
            <label htmlFor="pos-name" className="flex gap-1 font-bangla text-sm font-medium text-foreground">
              নামঃ<p className="text-cancelBtn">*</p>
            </label>
            <input 
              type="text" name="" id="pos-name" required
              className="w-full rounded-sm cursor-pointer border border-input bg-background text-foreground p-1"
              list="customer-list"
              placeholder="Search or type customer name..."
              value={customerName}
              onChange={handleCustomerChange} />
              <datalist id="customer-list">
                {dummyCustomers.map((customer) => (
                  <option key={customer.id} value={customer.name}>
                    {customer.phone} - {customer.address}
                  </option>
                ))}
              </datalist>
          </div>
          <div className="flex flex-col">
            <label htmlFor="pos-address" className="flex gap-1 font-bangla text-sm font-medium text-foreground">ঠিকানাঃ<p className="text-cancelBtn">*</p></label>
            <input 
              type="text" name="" id="pos-address" required
              className="w-full rounded-sm cursor-pointer border border-input bg-background text-foreground p-1" 
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder="ঠিকানা..."
            />
          </div>
          <div className="flex flex-col w-full">
            <label htmlFor="pos-cell" className="flex gap-1 font-bangla text-sm font-medium text-foreground">মোবাইলঃ<p className="text-cancelBtn">*</p></label>
            <input 
              type="number" name="" id="pos-cell" maxLength={11} minLength={11} required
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
            >Select Products</Button>
        </CardFooter>
      </Card>
      
      <div className="w-full overflow-x-auto">
        <Table className="w-full table-fixed">
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="w-[5%] text-center"></TableHead>
              <TableHead className="w-[8%] text-center">#</TableHead>
              <TableHead className="w-[37%] font-bangla text-sm font-medium text-foreground ">পণ্যের বিবরণ</TableHead>
              <TableHead className="w-[15%] font-bangla text-sm font-medium text-foreground text-center">পরিমাণ</TableHead>
              <TableHead className="w-[15%] font-bangla text-sm font-medium text-foreground text-center">দর</TableHead>
              <TableHead className="w-[20%] font-bangla text-sm font-medium text-foreground text-right text-center">টাকা</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cart.map((item, index) => (
              <TableRow key={item.cartId}>
                <TableCell className="text-center px-1">
                  {/* <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleRemoveFromCart(item.cartId)}
                    className="h-7 w-7 p-0 text-cancelBtn hover:bg-cancelBtn hover:text-white transition-colors"
                    title="Delete item"
                  >
                    ✕
                  </Button> */}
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
                <TableCell>{item.name}</TableCell>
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
                  id="pos-discount"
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
                  id="pos-advance"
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
            
            {/* Corrected Note Layout */}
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
          {/* <div className="w-2/4"></div>           */}
          <Button onClick={handleClearCart} className="bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">Clear Cart</Button>
          <Button onClick={() => {handleSaveSale(); handleClearCart();}} className="bg-okBtn hover:bg-okHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">Save</Button>
        </div>
      </div>

      {/* Controlled POS Modal */}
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
                <label htmlFor="pos-item-name" className="flex gap-1 text-sm font-medium text-foreground">Product Name<p className='text-cancelBtn'>*</p></label>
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
                  {dummyItemList.map((item) => (
                    <option key={item.id} value={item.name} />
                  ))}
                </datalist>
              </div>
              
              <div className="flex flex-col gap-1">
                <label htmlFor="pos-quantity" className="flex gap-1 text-sm font-medium text-foreground">Quantity (Units)<p className='text-cancelBtn'>*</p></label>
                <input 
                  type="number" 
                  id="pos-quantity" 
                  min="1"
                  value={itemQuantity}
                  onChange={(e) => setItemQuantity(e.target.value)}
                  placeholder={selectedProduct ? `Available: ${selectedProduct.available}` : 'Enter quantity...'}
                  required
                  className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              
              <div className="flex flex-col gap-1">
                <label htmlFor="pos-u-price" className="flex gap-1 text-sm font-medium text-foreground">Unit Price (৳)<p className='text-cancelBtn'>*</p></label>
                <input 
                  type="number" 
                  id="pos-u-price" 
                  min="0"
                  step="any"
                  value={itemPrice}
                  onChange={(e) => SetItemPrice(e.target.value)}
                  placeholder="Enter unit price..."
                  required
                  className="w-full rounded p-2 text-sm border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <DialogFooter className="flex gap-1 sm:gap-0 flex-row justify-end">
              <DialogClose render={
                <Button 
                  type="button" 
                  onClick={() => {
                    setIsModalOpen(false);
                    setItemName('');
                    setItemQuantity('');
                    SetItemPrice('');
                  }}
                  variant="default"
                  className="bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white"
                  >Cancel</Button>} />
              <Button type="submit" variant="default"
                className="bg-okBtn hover:bg-okHoverBtn hover:text-white"
                >Add to Cart</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}