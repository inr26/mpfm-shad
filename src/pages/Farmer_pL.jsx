import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  AddIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  CreateIcon,
  UpdateIcon, 
} from "../components/layout/Icons";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

// ==========================================
// DUMMY INITIAL DATA
// ==========================================


// ==========================================
// Farmer Cycle P&L page
// ==========================================

export default function FarmerCycleP_L() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("dd-mmm-yyyy");
  

  const handleUpdateDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = today.toLocaleString('en-US', { month: 'short' });
        const year = today.getFullYear();
        setLastUpdated(`${day}-${month}-${year}`);
    };




  return (
    <div className="space-y-4 max-w-[98%] mx-auto">
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex flex-col justify-between w-full px-2">
          <span>Farmer Cycle P&L</span>
          <span className="text-sm font-normal text-gray-500 select-none">
            Updated: {lastUpdated}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AnimatedIconButton 
            icon={SyncIcon} 
            title="Sync Database"
            animationClass="anim-spin-once"
            className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
            onClick={() => console.log("Syncing...")}
          >
          </AnimatedIconButton>
          <AnimatedIconButton
            icon={RemoveIcon}
            title="Remove Entry"
            variant="secondary"
            className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
            size="icon"
            animationClass="anim-shake"
            animationDuration={300}
            onClick={() => console.log("Opening Remove Modal...")}
            aria-label="Remove Entry"
          />

          <AnimatedIconButton 
                icon={isUpdating ? SaveIcon : UpdateIcon} 
                title={isUpdating ? "Save Update" : "Update Item"}
                variant={isUpdating ? "default" : "secondary"}
                className={
                  isUpdating 
                    ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
                    : "bg-icnUpdateBtn hover:bg-icnUpdateHoverBtn hover:text-white"
                }
                size="icon"
                animationClass={isUpdating ? "anim-bounce-click" : "anim-pop"}
                animationDuration={400}
                onClick={() => setIsUpdating(!isUpdating)}
                aria-label={isUpdating ? "Save" : "Update"}
              />
        </div>
      </div>
      <Table>
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead colSpan={2}></TableHead>
            <TableHead colSpan={3} className="text-center">Cycle</TableHead>
            <TableHead colSpan={5} className="text-center">Costs by Category</TableHead>
            <TableHead colSpan={6} className="text-center">Profit & Loss Calculation</TableHead>
            <TableHead colSpan={2}></TableHead>
          </TableRow>
          <TableRow>
            <TableHead>Cycle ID</TableHead>
            <TableHead>Farmer Name</TableHead>
            <TableHead>Start Date</TableHead>
            <TableHead>Closing Date</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Chicks</TableHead>
            <TableHead>Feed</TableHead>
            <TableHead>Medicine</TableHead>
            <TableHead>Supplies</TableHead>
            <TableHead>Farmer-Specific</TableHead>
            <TableHead>Total Investment</TableHead>
            <TableHead>Total Receivable</TableHead>
            <TableHead>Revenue Collected</TableHead>
            <TableHead>Paid to Farmer</TableHead>
            <TableHead>Net Profit & Loss</TableHead>
            <TableHead>Rolled Over Revenue</TableHead>
            <TableHead>Closing Month Group</TableHead>
            <TableHead></TableHead>
            <TableHead></TableHead>
            
          </TableRow>
        </TableHeader>
      </Table>
    </div>
  )
}