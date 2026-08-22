import React, { useState } from "react";
import { Button } from "@/components/ui/button"
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { SyncIcon, AddIcon, EditIcon, SaveIcon, RemoveIcon } from "../components/layout/Icons";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const dummyInventoryData = [
  { id: '0001', itemName: 'Glucovet WSP 500gm', category: 'Medicine', openStock: '', purchases: 11, sales: 3, closeStock: 8, reorderLvl: '', status: 'OK', supplier: 'The Acme Labrotaries Ltd', wholesale: 120.00, retail: 100.00, profitUnit: -20.00, profitPercent: '-16.67%' },
  { id: '0002', itemName: 'Nephrocare Liquid 100ml', category: 'Medicine', openStock: '', purchases: 11, sales: 1, closeStock: 10, reorderLvl: '', status: 'OK', supplier: 'Square Pharmaceuticals PLC', wholesale: 250.00, retail: null, profitUnit: -250.00, profitPercent: '-100.00%' },
  { id: '0003', itemName: 'Nephrocare Liquid 500ml', category: 'Medicine', openStock: '', purchases: 11, sales: 2, closeStock: 9, reorderLvl: '', status: 'OK', supplier: 'Square Pharmaceuticals PLC', wholesale: 1170.00, retail: null, profitUnit: -1170.00, profitPercent: '-100.00%' },
  { id: '0004', itemName: 'Two-Plus Liquid 100ml', category: 'Medicine', openStock: '', purchases: 11, sales: 3, closeStock: 8, reorderLvl: '', status: 'OK', supplier: 'Square Pharmaceuticals PLC', wholesale: 150.00, retail: null, profitUnit: -150.00, profitPercent: '-100.00%' },
  { id: '0005', itemName: 'Mycostop Powder 1000gm', category: 'Medicine', openStock: '', purchases: 6, sales: 0, closeStock: 6, reorderLvl: '', status: 'OK', supplier: 'Renata PLC', wholesale: 1537.50, retail: null, profitUnit: -1537.50, profitPercent: '-100.00%' },
  { id: '0006', itemName: 'Vita ADE 100ml', category: 'Medicine', openStock: '', purchases: 12, sales: 1, closeStock: 11, reorderLvl: '', status: 'OK', supplier: 'The Acme Labrotaries Ltd', wholesale: 213.00, retail: null, profitUnit: -213.00, profitPercent: '-100.00%' },
  { id: '0007', itemName: 'Renamox 30% Powder 100gm', category: 'Medicine', openStock: '', purchases: 60, sales: 6, closeStock: 54, reorderLvl: '', status: 'OK', supplier: 'Renata PLC', wholesale: 198.65, retail: null, profitUnit: -198.65, profitPercent: '-100.00%' },
  { id: '0008', itemName: 'Dmeria Vet Solution 100ml', category: 'Medicine', openStock: '', purchases: 9, sales: 2, closeStock: 7, reorderLvl: '', status: 'OK', supplier: 'SK+F', wholesale: 550.00, retail: null, profitUnit: -550.00, profitPercent: '-100.00%' },
  { id: '0009', itemName: 'Xinc Care 1L Solution', category: 'Medicine', openStock: '', purchases: 17, sales: 0, closeStock: 17, reorderLvl: '', status: 'OK', supplier: 'SK+F', wholesale: 232.00, retail: null, profitUnit: -232.00, profitPercent: '-100.00%' },
  { id: '0010', itemName: 'Amprol EP Vet Powder 100gm', category: 'Medicine', openStock: '', purchases: 20, sales: 6, closeStock: 14, reorderLvl: '', status: 'OK', supplier: 'SK+F', wholesale: 202.40, retail: null, profitUnit: -202.40, profitPercent: '-100.00%' },
];

export default function Inventory () {
    return (
        <div className="space-y-2 max-w-4xl mx-auto">
            <Table className="space-y-4 max-w-4xl mx-auto">
                <TableHeader>
                    <div className="flex ">
                        <TableCaption className="flex flex-row text-lg font-bold text-foreground">Shop Inventory</TableCaption>

                        <AnimatedIconButton 
                            icon={SyncIcon} 
                            title="Sync Database"
                            animationClass="anim-spin-once"
                            onClick={() => console.log("Syncing...")}
                        >
                        </AnimatedIconButton>
                    </div>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Item Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Open Stock</TableHead>
                        <TableHead>Purchases</TableHead>
                        <TableHead>Sales</TableHead>
                        <TableHead>Close Stock</TableHead>
                        <TableHead>Reorder Level</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Wholesale ৳</TableHead>
                        <TableHead>Retail ৳</TableHead>
                        <TableHead>Profit/Unit</TableHead>
                        <TableHead>Profit %</TableHead>
                    </TableRow>
                </TableHeader>

            </Table>
        </div>
    )
}