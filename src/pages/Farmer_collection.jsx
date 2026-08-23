import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  AddIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  CreateIcon 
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
// FarmerCollectionLog page
// ==========================================
export default function FarmerCollectionLog() {
    return (
        <div>
            <div className="w-full flex justify-between">
                <div className="flex flex-col">
                    <span>Farmer’s Collection Log</span>
                    <span>Updated:</span>
                </div>
                <div className="flex gap-2">
                    <AnimatedIconButton 
                        icon={SyncIcon} 
                        title="Sync Database"
                        animationClass="anim-spin-once"
                        className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                        onClick={() => console.log("Syncing...")}
                    >
                    </AnimatedIconButton>

                    <AnimatedIconButton 
                        icon={AddIcon} 
                        title="Add New Entry"
                        variant="secondary"
                        className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white"
                        animationClass="anim-pop"
                        animationDuration={300}
                        onClick={() => console.log("Opening Add Modal...")}
                        >
                    </AnimatedIconButton>

                    <AnimatedIconButton
                        icon={RemoveIcon}
                        title="Remove Entry"
                        variant="secondary"
                        className="p-4 bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
                        size="icon"
                        animationClass="anim-shake"
                        animationDuration={300}
                        onClick={() => console.log("Opening Remove Modal...")}
                        aria-label="Remove Entry"
                        />
                </div>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                    {/* Conditional Action Column Header */}
                    {!showSaveButton && <th style={{ width: '50px' }}>Action</th>}
                    <TableHead>Cycle ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Farmer Name</TableHead>
                    <TableHead>Amount Paid</TableHead>
                    <TableHead>Payment MeTableHeadod / Notes</TableHead>
                    <TableHead>Remarks</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {collectionLog.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={showSaveButton ? "6" : "7"} style={{ textAlign: 'center', padding: '20px' }}>
                        No collection data found.
                        </TableCell>
                    </TableRow>
                    ) : (
                    collectionLog.map((row) => (
                        <TableRow key={row.id}>
                        {/* Conditional Delete Button */}
                        {!showSaveButton && (
                            <TableCell>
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
                            </TableCell>
                        )}
                        <TableCell>{row.cycleId}</TableCell>
                        <TableCell>{row.date}</TableCell>
                        <TableCell>{row.farmerName}</TableCell>
                        <TableCell>৳{parseFloat(row.amountPaid).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell>{row.paymentMethod}</TableCell>
                        <TableCell>{row.remarks}</TableCell>
                        </TableRow>
                    ))
                    )}
                </TableBody>
            </Table>

            <Dialog>
                <DialogHeader>
                    <DialogTitle>Add New Collection Entry</DialogTitle>
                </DialogHeader>
            </Dialog>
        </div>
    )
}