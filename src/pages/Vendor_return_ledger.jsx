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
  SearchIcon, 
  SyncIcon,
  GoToIcon 
} from "../components/layout/Icons";

// Products Returned to Suppliers/Vendors

export default function VendorReturnsLedger() {
    const navigate = useNavigate();


    return (
        <div className="relative w-full min-w-[140px]">
            <div className="relative flex items-center justify-between">
                <span className="text-wrap sm:text-wrap">Products Returned to Suppliers/Vendors</span>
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
        </div>
    )
}