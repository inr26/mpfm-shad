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

export default function VendorReturnsLedger() {
    return (
        <div>
            <span>Returned products to Suppliers/Vendors</span>
        </div>
    )
}