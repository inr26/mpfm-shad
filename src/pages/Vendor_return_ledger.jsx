import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { 
  SyncIcon, 
  AddIcon, 
  CreateIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  UpdateIcon,
  SearchIcon,
  GoToIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  PaymentIcon
} from "../components/layout/Icons";

// Products Returned to Suppliers/Vendors

export default function VendorReturnsLedger() {
    const navigate = useNavigate();

    const [isEditing, setIsEditing] = useState(false);
    const [showSaveButton, setShowSaveButton] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    
    // State to simulate row expansion in the component pool
    const [isExpanded, setIsExpanded] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    


    return (
        <div className="relative w-full min-w-[140px]">
            <div className="relative flex items-center justify-between pb-1">
                <span className="text-xl font-bold">Products Returned to Suppliers/Vendors</span>
                <div className="flex gap-1 flex-col sm:flex-row">
                    <div className="flex flex-row sm:flex-row gap-1">
                        {/* Sync Action */}
                        <AnimatedIconButton 
                            icon={SyncIcon} 
                            title="Sync Database"
                            animationClass="anim-spin-once"
                            className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                            onClick={() => console.log("Syncing...")}
                            />
                        {/* 12. Go To Action */}
                        <AnimatedIconButton 
                            icon={GoToIcon} 
                            title="Go to Page"
                            variant="default"
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            animationClass="anim-pop"
                            animationDuration={300}
                            onClick={() => navigate("/vendor_returns")}
                            />
                    </div>
                    <div className="flex justify-end items-center w-full">
                        {/* Toggle: Edit / Save Data */}
                        <AnimatedIconButton 
                            icon={isEditing ? SaveIcon : EditIcon} 
                            title={isEditing ? "Save Data" : "Edit Data"}
                            variant="default"
                            className={
                                isEditing 
                                ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
                                : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"
                            }
                            animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
                            animationDuration={isEditing ? 300 : 400}
                            onClick={() => setIsEditing(!isEditing)}
                            />                        
                    </div>
                </div>
            </div>

            <Card className="p-2">
                <CardHeader className="">
                    <CardTitle className="text-lg">Locate Product Return Bill</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[repeat(5,minmax(0,1fr))_auto] gap-2 items-end w-full">
                    {/* Bill */}
                    <div className="flex flex-col w-full">
                    <label htmlFor="search-bill" className="text-sm font-medium text-foreground mb-1">Purchase Bill #</label>
                    <input 
                        id="search-bill"
                        list="bill-list"
                        type="text"
                        placeholder="e.g. PB-2026-101"
                        className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                    />
                    
                    </div>
        
                    {/* Vendor */}
                    <div className="flex flex-col w-full">
                    <label htmlFor="search-vendor" className="text-sm font-medium text-foreground mb-1">Vendor Name</label>
                    <input 
                        id="search-vendor"
                        list="vendor-list"
                        type="text"
                        placeholder="e.g. Square Pharma..."
                        className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                    />
                    
                    </div>
        
                    {/* Product */}
                    <div className="flex flex-col w-full">
                    <label htmlFor="search-product" className="text-sm font-medium text-foreground mb-1">Product</label>
                    <input 
                        id="search-product"
                        list="product-list"
                        type="text"
                        placeholder="e.g. Renamox..."
                        className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                    />
                    
                    </div>
        
                    {/* From Date */}
                    <div className="flex flex-col w-full">
                    <label htmlFor="search-from" className="text-sm font-medium text-foreground mb-1">From</label>
                    <input 
                        id="search-from"
                        type="date"
                        className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                    />
                    </div>
        
                    {/* To Date */}
                    <div className="flex flex-col w-full">
                    <label htmlFor="search-to" className="text-sm font-medium text-foreground mb-1">To</label>
                    <input 
                        id="search-to"
                        type="date"
                        className="w-full rounded p-1 border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                    />
                    </div>
        
                    {/* Search Button */}
                    <div className="flex w-fit justify-end">
                    <AnimatedIconButton 
                        icon={isSearching ? SyncIcon : SearchIcon} 
                        title={isSearching ? "Searching..." : "Search"}
                        variant="default"
                        className="bg-searchBtn hover:bg-searchHoverBtn text-black"
                        animationClass={isSearching ? "anim-spin" : "anim-pop"}
                        animationDuration={300}
                    />
                    </div>
                </CardContent>
            </Card>
            
            <Table>
                <TableHeader>
                    <TableRow>
                        {isEditing && <TableHead className="w-[50px] text-center">Act</TableHead>} {/* Hidden */}
                        <TableHead>Date</TableHead> {/* Date */}
                        <TableHead>Invoice #</TableHead> {/* InvoiceID */}
                        <TableHead>Product Name</TableHead> {/* ProductName */}
                        <TableHead>Company Name</TableHead> {/* CompanyName */}
                        <TableHead>Original Inv Qty</TableHead> {/* OriginalPurchaseQuantity */}
                        <TableHead>Original Bonus Units</TableHead> {/* BonusUnits */}
                        <TableHead>Returned Quantity</TableHead> {/* ReturnedQuantity */}
                        <TableHead>Returned Bonus Quantity</TableHead> {/* ReturnedBonusQuantity */}
                        <TableHead>Remaining Quantity</TableHead> {/* RemainingQuantity */}
                        <TableHead>Unit Price</TableHead> {/* UnitPrice */}
                        <TableHead>Total Return Value</TableHead> {/* TotalReturnValue */}
                        <TableHead>Return Reason</TableHead> {/* ReturnReason */}
                        <TableHead>Adjustment Method</TableHead> {/* AdjustmentMethod */}            
                        <TableHead>Note</TableHead> {/* ReturnRemarksOrCourierInfo */}
                    </TableRow>
                </TableHeader>
                <TableBody>
                        {/* <TableRow key={row.id}>
                            {isEditing && (
                            <TableCell className="text-center">
                                <AnimatedIconButton
                                icon={RemoveIcon}
                                title="Remove Entry"
                                variant="secondary"
                                className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white mx-auto"
                                size="icon"
                                animationClass="anim-shake"
                                animationDuration={300}
                                onClick={() => handleRemoveRow(row.id)}
                                aria-label="Remove Entry"
                                />
                            </TableCell>
                            )}
                            
                        </TableRow> */}
                        
                        <TableRow>
                        <TableCell colSpan={isEditing ? 10 : 9} className="text-center py-6 text-gray-500 font-medium">
                            No matching ledger records found.
                        </TableCell>
                        </TableRow>
                    
                </TableBody>
            </Table>
        </div>
    )
}