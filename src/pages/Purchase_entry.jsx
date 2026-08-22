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
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"


export default function Purchase_entry () {
    return (
        <div className="space-y-4 max-w-4xl mx-auto">
            <Card className="p-2">
                <CardHeader>
                    <CardTitle className="text-xl pb-2">Vendor Purchase Entry</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-1">
                    <div className="flex justify-between w-full gap-2">
                        <div className="flex flex-col w-1/2">
                            <label htmlFor="purchase-inv" className="text-sm font-medium text-foreground">Invoice No.</label>
                            <input 
                                type="number" 
                                id="purchase-inv"
                                className="w-full rounded p-1 cursor-pointer border border-input" />
                        </div>
                        <div className="flex flex-col w-1/2">
                            <label htmlFor="purchase-date" className="text-sm font-medium text-foreground">Date</label>
                            <input 
                                type="date" 
                                id="purchase-date"
                                className="w-full rounded p-1 cursor-pointer border border-input" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="purchase-supplier" className="text-sm font-medium text-foreground">Supplier/Vendor</label>
                        <input 
                            type="text" 
                            id=""
                            className="w-full rounded p-1 cursor-pointer border border-input" />
                    </div>
                </CardContent>
                <CardFooter className="my-2 p-2">
                    <Button 
                        type="button"
                        className="w-full mt-2 bg-cartBtn hover:bg-cartHoverBtn hover:text-white transition-all duration-100 ease-in-out active:scale-[0.98]"
                        >Add product...</Button>
                </CardFooter>
            </Card>
            <div className="w-full">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Item Description</TableHead>
                            <TableHead>Unit</TableHead>
                            <TableHead>Bonus Unit</TableHead>
                            <TableHead>Wholesale ৳</TableHead>
                            <TableHead>VAT</TableHead>
                            <TableHead>Discount</TableHead>
                            <TableHead className="text-center">Sub-Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell colspan={8} className="text-center">No items added yet...</TableCell>
                        </TableRow>
                    </TableBody>
                    <TableFooter className="py-2 px-4">
                        <TableRow>
                            <TableCell colspan={5}></TableCell>
                            <TableCell colspan={2}>Total VAT:</TableCell>
                            <TableCell>
                                <input 
                                    type="number" 
                                    id="purchase-vat" 
                                    placeholder=""
                                    className="w-full cursor-pointer p-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"                                    
                                    />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colspan={5}></TableCell>
                            <TableCell colspan={2}>Total Discount:</TableCell>
                            <TableCell>
                                <input 
                                    type="number" 
                                    id="purchase-vat" 
                                    placeholder=""
                                    className="w-full cursor-pointer p-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colspan={5}></TableCell>
                            <TableCell colspan={2}>Grand Total:</TableCell>
                            <TableCell>
                                <input 
                                    type="number" 
                                    id="purchase-vat"
                                    placeholder=""
                                    className="w-full cursor-pointer p-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colspan={5}></TableCell>
                            <TableCell colspan={2}>Paid:</TableCell>
                            <TableCell>
                                <input 
                                    type="number" 
                                    id="purchase-vat"
                                    className="w-full cursor-pointer p-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    placeholder=""
                                    />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colspan={5}></TableCell>
                            <TableCell colspan={2}>Remaining:</TableCell>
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