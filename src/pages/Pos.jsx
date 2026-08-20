import { Button } from "@/components/ui/button"


export default function POS() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="pos-head border-b pb-2 p-0 m-0">
        <h1 className="text-xl font-bold tracking-tight">POS</h1>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row">
          {/* Invoice Number Field */}
          <div className="flex flex-col gap-1 flex-1">
            <label className="text-sm font-medium text-foreground" htmlFor="inv-no">
              নংঃ
            </label>
            <input 
              type="number" 
              id="inv-no" 
              className="flex w-full cursor-pointer rounded-md border border-input bg-background p-1 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {/* Date Field */}
          <div className="flex flex-col gap-1 flex-1">
            <label className="text-sm font-medium text-foreground" htmlFor="pos-date">
              তারিখঃ
            </label>
            <input 
              type="date" 
              id="pos-date" 
              className="flex w-full cursor-pointer rounded-md border 
                border-input bg-background p-1 text-sm 
                text-foreground ring-offset-background 
                focus-visible:outline-none focus-visible:ring-2 
                focus-visible:ring-ring"
            />
          </div>
        </div>

        {/* Customer Details */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-foreground" htmlFor="pos-name">
            নামঃ
          </label>
          <input 
            type="text" 
            id="pos-name" 
            className="flex w-full rounded-md cursor-pointer border border-input bg-background p-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-foreground" htmlFor="pos-address">
            ঠিকানাঃ
          </label>
          <input 
            type="text" 
            id="pos-address" 
            className="flex w-full rounded-md cursor-pointer border border-input bg-background p-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-foreground" htmlFor="pos-cell">
            মোবাইলঃ
          </label>
          <input 
            type="number" 
            minLength={11}
            maxLength={11} 
            id="pos-cell" 
            placeholder="11 Digit Phone Number"
            className="flex w-full cursor-pointer rounded-md border border-input bg-background p-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex justify-center">
          {/* <button className="mt-2 w-full rounded-md px-2 py-1 text-sm font-medium text-center border bg-cartBtn hover:bg-cartHoverBtn text-black hover:text-white transition-colors">
            Select Products
          </button> */}
          <Button type="button" 
            variant="default"
            className="mt-2 w-full rounded-md px-2 py-1 text-sm font-medium text-center border bg-cartBtn hover:bg-cartHoverBtn text-black hover:text-white transition-colors"
            >
              Select Products
          </Button>
        </div>

      </div>

      <div className="bg-table">
        <table className="w-full rounded">
          <thead>
            <tr>
              <th className="border-t border-b w-auto">#</th>
              <th className="border w-auto">পণ্যের বিবরণ</th>
              <th className="border w-auto">পরিমাণ</th>
              <th className="border w-auto">দর</th>
              <th className="border-t border-b w-auto">টাকা</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b justify-center text-center" colSpan="5">No items added yet...</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td className="border-r" colSpan={3}></td>
              <td className="border-b pl-2">ছাড়ঃ</td>
              <td className="border">
                <input className="cursor-pointer bg-inherit w-full pl-1" type="number" name="" id="pos-discount" placeholder="Enter Discount" />
              </td>
            </tr>
            <tr>
              <td className="border-r" colSpan={3}></td>
              <td className="border-b pl-2">মোটঃ</td>
              <td className="border"></td>
            </tr>
            <tr>
              <td className="border-r" colSpan={3}></td>
              <td className="border-b pl-2">অগ্রিমঃ</td>
              <td className="border">
                <input className="cursor-pointer bg-inherit pl-1 w-full" type="number" name="" id="pos-discount" placeholder="Enter Cash Received" />
              </td>
            </tr>
            <tr>
              <td className="border-r" colSpan={3}></td>
              <td className="pl-2">বাকিঃ</td>
              <td className="border"></td>
            </tr>
            <tr className="border-b border-t">
              <td className="whitespace-nowrap">নোটঃ</td>
              <td colSpan="4">
                <input 
                  type="text" name="" id="pos-note" className="cursor-text w-full p-1 text-sm bg-inherit placeholder:text-muted-foreground rounded border border-transparent focus:outline-none" />
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-row w-full justify-between gap-3">
        <Button type="button" 
          variant="default"
          className="bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white text-black px-2 py-1 rounded border w-1/2 text-sm font-medium text-center"
          >
          Clear Cart
        </Button>
        <Button type="submit" 
          variant="default"
          className="bg-okBtn hover:bg-okHoverBtn hover:text-white text-black px-2 py-1 rounded border w-1/2 text-sm font-medium text-center"
          >
          Save
        </Button>
      </div>
    </div>
  )
}