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


export default function POS() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="p-2">
        <CardHeader>
          <CardTitle className="text-xl pb-2">POS</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex justify-between w-full gap-2">
            <div className="flex flex-col w-1/2">
              <label htmlFor="inv-no" className="font-bangla text-sm font-medium text-foreground">নংঃ</label>
              <input 
                type="number" name="" id="inv-no"
                className="w-full rounded p-1 cursor-pointer border border-input" />
            </div>
            <div className="flex flex-col w-1/2">
              <label htmlFor="pos-date" className="font-bangla text-sm font-medium text-foreground">তারিখঃ</label>
              <input 
                type="date" name="" id="pos-date"
                className="w-full rounded p-1 cursor-pointer border border-input" />
            </div>
          </div>
          <div className="flex flex-col">
            <label htmlFor="pos-name" className="font-bangla text-sm font-medium text-foreground">নামঃ</label>
            <input 
              type="text" name="" id="pos-name"
              className="w-full rounded-sm cursor-pointer border border-input" />
          </div>
          <div className="flex flex-col">
            <label htmlFor="pos-address" className="font-bangla text-sm font-medium text-foreground">ঠিকানাঃ</label>
            <input 
              type="text" name="" id="pos-address"
              className="w-full rounded-sm cursor-pointer border border-input" />
          </div>
          <div className="flex flex-col w-full">
            <label htmlFor="pos-cell" className="font-bangla text-sm font-medium text-foreground">মোবাইলঃ</label>
            <input 
              type="number" name="" id="pos-cell" maxLength={11} minLength={11}
              className="w-full rounded-sm cursor-pointer border border-input" />
          </div>
        </CardContent>
        <CardFooter className="my-2 p-2">
          <Button 
            type="button"
            variant="default"
            className="w-full mt-2 bg-cartBtn hover:bg-cartHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]"
            >Select Products</Button>
        </CardFooter>
      </Card>
      
      {/* Added w-full to the wrapper div to match the card width */}
      <div className="w-full overflow-x-auto">
        <Table className="w-full table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[10%]">#</TableHead>
              <TableHead className="w-[40%] font-bangla text-sm font-medium text-foreground">পণ্যের বিবরণ</TableHead>
              <TableHead className="w-[15%] font-bangla text-sm font-medium text-foreground">পরিমাণ</TableHead>
              <TableHead className="w-[15%] font-bangla text-sm font-medium text-foreground">দর</TableHead>
              <TableHead className="w-[20%] font-bangla text-sm font-medium text-foreground text-right">টাকা</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={5} className="text-center">No items added yet...</TableCell>
            </TableRow>
          </TableBody>
          <TableFooter className="p-0 m-0">
            <TableRow>
              <TableCell colSpan={3}></TableCell>
              <TableCell className="font-bangla text-sm font-medium text-foreground text-right">ছাড়ঃ</TableCell>
              <TableCell>
                <input 
                  type="number" 
                  placeholder="Enter discount" 
                  id="pos-discount"
                  className="cursor-pointer w-full p-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={3}></TableCell>
              <TableCell className="font-bangla text-sm font-medium text-foreground text-right">মোটঃ</TableCell>
              <TableCell></TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={3}></TableCell>
              <TableCell className="font-bangla text-sm font-medium text-foreground text-right">অগ্রিমঃ</TableCell>
              <TableCell>
                <input 
                  type="number" 
                  placeholder="Enter advance" 
                  id="pos-advance"
                  className="w-full cursor-pointer p-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={3}></TableCell>
              <TableCell className="font-bangla text-sm font-medium text-foreground text-right">বাকিঃ</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
        <div className="flex w-full justify-between gap-2 mt-2 p-2">
          <Button className="w-1/3 bg-cancelBtn hover:bg-cancelHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">Clear Cart</Button>
          <div className="w-1/3"></div>
          <Button className="w-1/3 bg-okBtn hover:bg-okHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]">Save</Button>
        </div>
      </div>
    </div>
  )
}