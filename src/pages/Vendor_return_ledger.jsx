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
                <div className="flex gap-1 ">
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
                        <TableHead>Date</TableHead>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Product Name</TableHead>
                        <TableHead>Company Name</TableHead>
                        <TableHead>Original Inv Qty</TableHead>
                        <TableHead>Original Bonus Units</TableHead>
                        <TableHead>Returned Quantity</TableHead>
                        <TableHead>Remaining Quantity</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Total Return Value</TableHead>
                        <TableHead>Return Reason</TableHead>
                        <TableHead>Adjustment Method</TableHead>
                        <TableHead>Note</TableHead> //ReturnRemarksOrCourierInfo
                    </TableRow>
                </TableHeader>
            </Table>
        </div>
    )
}