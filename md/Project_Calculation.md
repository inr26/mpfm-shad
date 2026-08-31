[SVG Repo](https://www.svgrepo.com/)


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
    


<!-- Sheet/Page Name: POS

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
 -->


 Sheet/Page Name: Purchase Returns (Vendor/Supplier)

Functionality: This page is designed for situations where the shop identifies a damaged product or needs to return one or more products.
- The user can search for the relevant purchase invoices in the vendor_invoices table within Supabase.
- The user can locate the specific product details from the vendor_purchase_items table.
- The system allows the entry of a product return within the identified purchase invoice, ensuring accurate and organized record-keeping.

- In the "Find Original Purchase Bill" card, the following search terms are available: Purchase Bill #, Vendor Name, Product, From Date, and To Date.  
- These fields are used by the user to search for bill invoices linked to the vendor_invoices and vendor_purchase_items tables.  
- The user can perform a search using any single field or a combination of these fields to locate the desired invoice.  
- The Purchase Bill #, Vendor Name, Product, From Date, and To Date fields are functioning correctly and should maintain their current behavior.  
- Ensure these fields are connected to the appropriate table within the Supabase database.  

- When the specified criteria are applied and the search button is clicked, the system should retrieve the relevant purchase bills.  
- The retrieved purchase bills should then be displayed within the Matching Purchase Bills card.  
- The display of the purchase bills should maintain the current arrangement and layout, ensuring consistency in presentation.  

- Clicking and selecting a bill using the "Select Bill" button will reproduce the chosen bill in its current arrangement as displayed on the .jsx page.  
- Once the user has made the desired changes, clicking the "Financial Settlement & Debit Note" button will save the modified bill invoice and replace its existing data with the updated version.  
- Additional suitable options should be added for the "Adjustment Method" selection.  
- If required, provide the schema for a new table or view to support the feature.  
- Deliver the complete, corrected code reflecting these changes.  
- This page is functioning correctly for the basic functions and features intended, with the only remaining requirement being to establish a connection to the appropriate Supabase table.
- Inquire whether any further modifications are desired.  
- Confirm if any previously used schema is needed for reference.  


- Provide a separate schema for a table or view to display details of returned products.
- Include the following professionally named columns:
        • Date - the date of product return invoice creation.
        • InvoiceID – Unique identifier for the invoice associated with the returned product.  

    • ProductName – Name of the returned product.  
    • CompanyName – Name of the company supplying the product.  
    • OriginalPurchaseQuantity – Total quantity purchased in the original transaction.  
    • ReturnedQuantity – Number of units returned.  
    • RemainingQuantity – Number of units remaining after the return.  
    • UnitPrice – Value per unit of the product.  
    • TotalReturnValue – Total monetary value of the returned quantity.  
    • ReturnReason – Stated reason for the return.  
    • AdjustmentMethod – Method used to adjust for the returned items.  
    • ReturnRemarksOrCourierInfo – Additional comments or courier-related information for the return.  



Failed to run sql query: ERROR:  42703: column vri.original_purchase_qty does not exist
LINE 7:   vri.original_purchase_qty AS "OriginalPurchaseQuantity",
          ^

The OriginalPurchaseQuantity should be retrieved from the original purchase invoice. qty_unit & bonus_unit

create table public.vendor_invoices (
  id uuid not null default gen_random_uuid (),
  invoice_no text not null,
  date date not null,
  supplier text not null,
  payment_method text null,
  global_vat numeric null default 0,
  global_discount numeric null default 0,
  grand_total numeric not null,
  amount_paid numeric null default 0,
  balance_owed numeric GENERATED ALWAYS as ((grand_total - amount_paid)) STORED null,
  status text GENERATED ALWAYS as (
    case
      when ((grand_total - amount_paid) <= (0)::numeric) then 'PAID'::text
      else 'DUE'::text
    end
  ) STORED null,
  created_at timestamp with time zone null default now(),
  constraint vendor_invoices_pkey primary key (id)
) TABLESPACE pg_default;

create index IF not exists idx_vendor_invoices_date_supplier on public.vendor_invoices using btree (date, supplier) TABLESPACE pg_default;


create table public.vendor_purchase_items (
  id uuid not null default gen_random_uuid (),
  invoice_id uuid null,
  item_name text null,
  category text null,
  qty_unit numeric not null,
  bonus_unit numeric null default 0,
  wholesale_price numeric not null,
  allocated_vat numeric null default 0,
  allocated_discount numeric null default 0,
  line_total numeric not null,
  purchase_cost_per_unit numeric not null,
  landed_cost_per_unit numeric null,
  created_at timestamp with time zone null default now(),
  constraint vendor_purchase_items_pkey primary key (id),
  constraint vendor_purchase_items_invoice_id_fkey foreign KEY (invoice_id) references vendor_invoices (id) on delete CASCADE,
  constraint vendor_purchase_items_item_name_fkey foreign KEY (item_name) references products (item_name) on delete RESTRICT,
  constraint vendor_purchase_items_qty_unit_check check ((qty_unit > (0)::numeric))
) TABLESPACE pg_default;

create index IF not exists idx_vendor_purchase_items_invoice_id on public.vendor_purchase_items using btree (invoice_id) TABLESPACE pg_default;

create index IF not exists idx_vendor_purchase_items_category on public.vendor_purchase_items using btree (category) TABLESPACE pg_default;

create trigger after_purchase_insert
after INSERT on vendor_purchase_items for EACH row
execute FUNCTION increase_stock_on_purchase ();