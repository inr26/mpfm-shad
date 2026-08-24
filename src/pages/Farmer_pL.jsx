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

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// ==========================================
// DUMMY INITIAL DATA
// ==========================================


// ==========================================
// Farmer Cycle P&L page
// ==========================================

export default function FarmerCycleP_L() {
  const [isEditing, setIsEditing] = useState(false);
  const [showSaveButton, setShowSaveButton] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  

  const handleUpdateDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = today.toLocaleString('en-US', { month: 'short' });
        const year = today.getFullYear();
        setLastUpdated(`${day}-${month}-${year}`);
    };




  return (
    <div className="space-y-4 max-w-[98%] mx-auto">
      <div className="flex flex-col w-full items-center gap-4">
        <div className="flex flex-col justify-between w-full px-2" items-center align-center>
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
            icon={showSaveButton ? SaveIcon : RemoveIcon} 
            title={showSaveButton ? "Save Item" : "Remove Item"}
            variant={showSaveButton ? "default" : "destructive"}
            className={
              showSaveButton 
                ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
                : "!bg-cancelBtn hover:!bg-cancelHoverBtn text-black hover:text-white"
            }
            size="icon"
            animationClass={showSaveButton ? "anim-bounce-click" : "anim-shake"}
            animationDuration={400}
            onClick={() => setShowSaveButton(!showSaveButton)}
            aria-label={showSaveButton ? "Save" : "Remove"}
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

          <AnimatedIconButton 
            icon={isEditing ? SaveIcon : EditIcon} 
            title={isEditing ? "Save" : "Edit"}
            variant="default"
            className={
              isEditing 
                ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
                : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"
            }
            animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
            animationDuration={isEditing ? 300 : 400}
            onClick={() => setIsEditing(!isEditing)}
          >
            {/* {isEditing ? "Save Cycle" : "Edit Cycle"} */}
          </AnimatedIconButton>
        <Card>
          <CardContent className="flex items-center w-full">
            <div className="flex flex-col p-2">
              <label htmlFor="pl-farmer">Farmer Name</label>
              <input type="text" list="farmer-name" id="pl-farmer" />
            </div>
            <div>
              <span></span>
              <Button type="button" className="w-full md:w-auto h-7 px-8 bg-primary text-primary-foreground hover:bg-primary/90">
                Search
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Table>
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead colSpan={2}></TableHead>
            <TableHead colSpan={3} className="text-center">Cycle</TableHead>
            <TableHead colSpan={5} className="text-center">Costs by Category</TableHead>
            <TableHead colSpan={6} className="text-center">Profit & Loss Calculation</TableHead>
            <TableHead colSpan={3}></TableHead>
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
    </div>
  )
}

// - Deliver the complete code for `Farmer_pL.jsx`, ensuring it is fully operational, efficient, and structured for readability.  
// - Integrate data referencing from a `.csv` file, including a dummy dataset at the start of the code for initial testing purposes.  
// - Resolve all alignment issues in the layout to improve both readability and presentation consistency.  
// - Optimize the code for seamless integration with Supabase as the backend service.  
// - Add an "edit" button that, when clicked, converts the cells in the **Start Date**, **Closing Date**, **Revenue Collected**, and **Paid to Farmer** columns into editable input fields, enabling direct user input.  
// - Ensure that clicking the save button stores the updated data, while clicking the update button refreshes the displayed list.  
// - In the `<Update/save>` code snippet, retain only the update button and remove the save option, keeping the provided general position intact.  
// - Implement a delete button at the start of each row in the table, enabling deletion of the respective row.  
// - Ensure that clicking save commits the changes and restores the buttons to their default state.  
// keep overall position intact.