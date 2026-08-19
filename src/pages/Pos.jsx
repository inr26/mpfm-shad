import { useState } from 'react';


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

const Pos = () => {
  const today = new Date().toISOString().split('T')[0];
  const [posDate, setPosDate] = useState(today);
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
    <div className="pos-wrapper">
      <h2>POS</h2>
      <div className='pos-head'>
        <div className='pos-line-1'>
          <div className='pos-no-group'>
            <label htmlFor="pos-no">নংঃ</label>
            <input type="number" id='pos-no' />
          </div>
          <div className="pos-date-group">
            <label htmlFor="pos-date">তারিখ:</label>
            <input
              id="pos-date"
              type="date"
              value={posDate}
              onChange={(e) => setPosDate(e.target.value)}
            />
          </div>
        </div>
        <div className='pos-line-2'>
          <label htmlFor="pos-name">নামঃ</label>
          <input
            id='pos-name'
            type='text'
            list="customer-list"
            placeholder="Search or type customer name..."
            value={customerName}
            onChange={handleCustomerChange}
          />
          <datalist id="customer-list">
            {dummyCustomers.map((customer) => (
              <option key={customer.id} value={customer.name}>
                {customer.phone} - {customer.address}
              </option>
            ))}
          </datalist>
        </div>
        <div className='pos-line-3'>
          <label htmlFor="pos-address">ঠিকানাঃ</label>
          <input
            type="text"
            id='pos-address'
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            placeholder="ঠিকানা..."
          />
        </div>
        <div className='pos-line-4'>
          <label htmlFor="pos-cell">মোবাইলঃ</label>
          <input
            type="text"
            id='pos-cell'
            value={customerCellNo}
            onChange={(e) => setCustomerCellNo(e.target.value)}
            placeholder="017xxxxxxxx"
          />
        </div>
        <button
          className='popup-btn add-product-btn btn-primary'
          onClick={() => setIsModalOpen(true)}
        >
          Add Product to Cart
        </button>
      </div>

      <p className="section-title">Billing and Invoice Generation for Chicks, Feed & Medicine</p>

      {/* Replaced 'cart-container' with 'table-container' and 'cart-table' with 'table-body' */}
      <div className='table-container cart-section'>
        <div className='cart-wrapper'>
          <table className='table-body'>
            <thead>
              <tr>
                <th>#</th>
                <th>পণ্যের বিবরণ</th>
                <th>পরিমাণ</th>
                <th>দর</th>
                <th>টাকা</th>
              </tr>
            </thead>
            
            <tbody>
              {cart.map((item, index) => (
                <tr key={item.cartId}>
                  <td className="text-center">
                    {String(index + 1).padStart(2, '0')}
                  </td>
                  <td>{item.name}</td>
                  <td className="text-center">{item.quantity}</td>
                  <td className="text-right">{item.price}</td>
                  <td className="text-right">{item.total.toFixed(2)}</td>
                </tr>
              ))}
              
              {cart.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-cart">
                    No items added yet...
                  </td>
                </tr>
              )}
            </tbody>

            {/* Footer Summary Section */}
            <tfoot className="table-footer">
              <tr>
                <td colSpan="3" rowSpan="4" className="align-top"></td>
                <td className="text-right font-bold">ছাড়ঃ</td>
                <td className="p-0">
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="tfoot-input"
                  />
                </td>
              </tr>
              <tr>
                <td className="text-right font-bold">মোটঃ</td>
                <td className="text-right">
                  ৳{totalAmount.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="text-right font-bold">অগ্রিমঃ</td>
                <td className="p-0">
                  <input
                    type="number"
                    min="0"
                    value={advance}
                    onChange={(e) => setAdvance(e.target.value)}
                    className="tfoot-input"
                  />
                </td>
              </tr>
              <tr>
                <td className="text-right font-bold">বাকিঃ</td>
                <td className="text-right">
                  ৳{dueAmount.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td colSpan="5">
                  <div className="note-wrapper">
                    <strong className="note-label">নোটঃ</strong>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="note-input"
                    />
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Save Sale Action Button */}
      <div className="pos-action-buttons">
        <button 
          className='list-clear clear-cart btn-primary'
          onClick={handleClearCart}
          >
          Clear Cart
        </button>

        <button 
          className='save-db-btn btn-primary save-sale-btn'
          onClick={() => {handleSaveSale(); handleClearCart();}}
          >
          Save
        </button>
      </div>

      {/* Product Entry Modal */}
      {isModalOpen && (
        <div className='pos-modal-overlay'>
          <div className='pos-modal-content'>
            <h3>Select Product</h3>
            <form onSubmit={handleAddToCart}>

              <div className='modal-field'>
                <label htmlFor='modal-item-name'>Product Name:</label>
                <input 
                  type="text"
                  id='modal-item-name'
                  list='product-datalist'
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder='Select product...'
                  required
                />
                <datalist id='product-datalist'>
                  {dummyItemList.map((item) => (
                    <option key={item.id} value={item.name} />
                  ))}
                </datalist>
              </div>

              <div className='modal-field'>
                <label htmlFor='modal-item-quantity'>Quantity (Units):</label>
                <input 
                  type="number"
                  id='modal-item-quantity'
                  min="1"
                  value={itemQuantity}
                  onChange={(e) => setItemQuantity(e.target.value)}
                  placeholder={selectedProduct ? `Available: ${selectedProduct.available}` : 'Enter quantity...'}
                  required
                />
              </div>

              <div className='modal-field'>
                <label htmlFor="modal-item-price">Unit Price (৳)</label>
                <input 
                  type='number'
                  id='modal-item-price'
                  min='0'
                  step='any'
                  value={itemPrice}
                  onChange={(e) => SetItemPrice(e.target.value)}
                  placeholder='Enter unit price...'
                  required
                />
              </div>

              <div className='modal-actions'>
                <button type='submit' className='btn-cart-in btn-primary'>Add to Cart</button>
                <button 
                  type='button'
                  className='btn-cart-close btn-primary'
                  onClick={() => {
                    setIsModalOpen(false);
                    setItemName('');
                    setItemQuantity('');
                    SetItemPrice('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pos;