<!-- Sheet/Page Name: Purchase List (Vendor Purchases)

Columns & Details:
    Date: from purchase entry page input
    Invoice #: from purchase entry page input
    Supplier: from purchase entry page input
    Category: from purchase entry page input
    Item Name: from purchase entry page input
    Qty/Unit: from purchase entry page input
    Bonus Unit: from purchase entry page input
    Wholesale ৳: from purchase entry page input
    VAT (Total): from purchase entry page input
    Discount: from purchase entry page input
    Total Amount: from purchase entry page input
    Amount Paid: from purchase entry page input
    Balance Owed: Total Amount minus Amount Paid
    Purchase Cost/Unit: Total Amount divided by Qty/Unit
    Status (PAID/DUE): if Balance Owed is not zero – DUE; if zero – PAID
    Payment Method: from purchase entry page input -->
    


Sheet/Page Name: POS

Columns & Details:  
    নংঃ invoice no, user entry, saved to sales records table  
    তারিখঃ user entry, saved to sales records table  
    নামঃ user entry, from Farmer Directory & Cycle Ledger table, cannot update Farmer Directory & Cycle Ledger, saved to sales records table  
    ঠিকানাঃ from Farmer Directory & Cycle Ledger table, auto-filled, cannot update Farmer Directory & Cycle Ledger, saved to sales records table  
    মোবাইলঃ from Farmer Directory & Cycle Ledger table, auto-filled, cannot update Farmer Directory & Cycle Ledger, saved to sales records table  
    Product Name: from current available inventory in inventory table, saved to sales records table  
    Quantity (Units): user entry, placeholder shows available stock from current inventory, saved to sales records table  
    Unit Price (৳): user entry, placeholder shows purchase cost from vendor_purchase_items table, saved to sales records table  
    ছাড়ঃ user entry, saved to sales records table  
    মোটঃ total minus discount (ছাড়)  
    অগ্রিমঃ user entry, saved to sales records table  
    বাকিঃ advance (অগ্রিম) minus total, saved to sales records table  
    নোটঃ user entry, saved to sales records table  
    

Sheet/Page Name: Sales Records

Columns & Details: 
    Invoice #: pulled from POS entry.
    Date: pulled from POS entry.
    Farmer Name: pulled from POS entry.
    Item Name: pulled from POS entry.
    Quantity: pulled from POS entry.
    Rate: pulled from POS entry.
    Sub-Total: calculated as Quantity * Rate.
    Discount %: pulled from POS entry.
    Total: invoice total from POS minus discount.
    Payment Received: pulled from POS.
    Balance: Total minus Payment Received.
    Notes: pulled from POS.
    Stock Check: logic - IF(currentStock < 0, 
          "❌ EXCEEDS STOCK! Overdraft by: " & ABS(currentStock), 
          IF(currentStock <= 5, 
            "⚠️ LOW STOCK: Only " & currentStock & " remaining overall", 
            "✅ OK"
    Category: sourced from vendor_purchase_items & vendor_invoices table.
    Wholesale Rate: current wholesale rate based on FIFO.
    Total Invest. Cost: calculated as Quantity * Rate (based on FIFO).


Sheet/Page Name: Inventory

Columns & Details:
    #: Serial No
    Item Name: from vendor_purchase_items and vendor_invoices tables
    Category: from vendor_purchase_items and vendor_invoices tables
    Purchases: from vendor_purchase_items and vendor_invoices tables
    Sales: from sales records table 
    Closing Stock: purchases minus sales (cannot be less than 0)
    Reorder Level: entered by user
    Status: if above reorder level show "OK", if below show "Low", if 0 show "Out"
    Supplier: from vendor_purchase_items and vendor_invoices tables
    Wholesale ৳: from vendor_purchase_items and vendor_invoices tables (FIFO method)
    Stock Value: current stock value based on FIFO


Sheet/Page Name: Farmer Directory & Cycle Ledger

Dialog:
    Farmer Name: user entry, saved to Farmer Directory table
    Mobile Number: user entry, saved to Farmer Directory table
    Address: user entry, saved to Farmer Directory table
    Date: joining date, user entry, saved to Farmer Directory table

Columns & Details:
    Parent Table: 
        #: create a unique user ID (one user can have more than one), format: {first part of the name+000}
        Farmer Name: from Dialog, saved to Farmer Directory
        Contact: from Dialog, saved to Farmer Directory
        Address: from Dialog, saved to Farmer Directory
        Status: user, saved to Farmer Directory
        Starting Date: from Dialog, saved to Farmer Directory

    Child Table: Cycle Management for {farmer}
        Cycle ID: unique ID, format: {first part of the name+Cy+(dd-mm-yy)}, generated when start date of the cycle is entered, saved to Farmer Cycle table
        Start Date: user entry, saved to Farmer Cycle table
        End Date: user entry, saved to Farmer Cycle table
        Duration (Days): end date - start date
        Opening Debt: remaining debt from previous cycle; if first cycle, remains 0
        Closing Balance: fetched from Farmer Cycle P&L table


Sheet/Page Name: Farmer Cycle P&L

Columns & Details:
    Cycle ID: retrieved from the farmer_cycles table.
    Farmer Name: from the farmers table.
    Start Date: from the farmer_cycles table.
    Closing Date: from the farmer_cycles table.
    Duration (Days): from the farmer_cycles table.
    Chicks: quantity (from sales_items and sales_invoices tables) * rate (from vendor_purchase_items using FIFO).
    Feed: quantity (from sales_items and sales_invoices tables) * rate (from vendor_purchase_items using FIFO).
    Medicine: quantity (from sales_items and sales_invoices tables) * rate (from vendor_purchase_items using FIFO).
    Supplies: quantity (from sales_items and sales_invoices tables) * rate (from vendor_purchase_items using FIFO).
    Farmer-Specific: from an expense table to be created in the future.
    Total Investment: sum of Chicks, Feed, Medicine, Supplies, and Farmer-Specific.
    Total Receivable: sum of Chicks, Feed, Medicine, Supplies, and Farmer-Specific (rates fetched from sales_items and sales_invoices using FIFO).
    Revenue Collected: user entry saved to the database.
    Paid to Farmer: user entry saved to the database.
    Net Profit & Loss: Revenue Collected - (Total Investment + Paid to Farmer).
    Rolled Over Revenue: debt from the previous cycle.
    Closing Mth Grp: self-explanatory.
    Remarks: user entry.


