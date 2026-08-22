import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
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
import { FileX, FileX2Icon } from "lucide-react"


export default function POS2() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="p-2">
        <CardHeader>
          <CardTitle className="text-xl">POS</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex justify-between w-full gap-2">
            <div className="flex flex-col w-1/2">
              <label htmlFor="inv-no" className="text-sm font-medium text-foreground">নংঃ</label>
              <input 
                type="number" name="" id="inv-no"
                className="w-full rounded p-1 cursor-pointer border border-input" />
            </div>
            <div className="flex flex-col w-1/2">
              <label htmlFor="pos-date" className="text-sm font-medium text-foreground">তারিখঃ</label>
              <input 
                type="date" name="" id="pos-date"
                className="w-full rounded p-1 cursor-pointer border border-input" />
            </div>
          </div>
          <div className="flex flex-col">
            <label htmlFor="pos-name">নামঃ</label>
            <input 
              type="text" name="" id="pos-name"
              className="w-full rounded-sm cursor-pointer border border-input" />
          </div>
          <div className="flex flex-col">
            <label htmlFor="pos-address">ঠিকানাঃ</label>
            <input 
              type="text" name="" id="pos-address"
              className="w-full rounded-sm cursor-pointer border border-input" />
          </div>
          <div className="flex flex-col w-full">
            <label htmlFor="pos-cell">মোবাইলঃ</label>
            <input 
              type="number" name="" id="pos-cell" maxLength={11} minLength={11}
              className="w-full rounded-sm cursor-pointer border border-input" />
          </div>
        </CardContent>
        <CardFooter className="my-2">
          <Button 
            type="button"
            variant="default"
            className="w-full mt-2"
            >Select Products</Button>
        </CardFooter>
      </Card>
      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>পণ্যের বিবরণ</TableHead>
              <TableHead>পরিমাণ</TableHead>
              <TableHead>দর</TableHead>
              <TableHead>টাকা</TableHead>
            </TableRow>
          </TableHeader>
        </Table>
      </div>
    </div>
  )
}