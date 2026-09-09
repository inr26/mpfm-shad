import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

// Helper for today's date
const getTodayDate = () => new Date().toISOString().split("T")[0];

// ==========================================
// 1. MAKE PAYMENT TO FARMER MODAL
// ==========================================
export function PaymentFarmerModal({ 
  isOpen, 
  onClose, 
  onSaveSuccess, 
  farmers = [], 
  cycles = [] 
}) {
  const [paymentData, setPaymentData] = useState({
    date: getTodayDate(),
    farmer_id: "",
    cycle_id: "",
    paid_amount: "",
    received_after_sales: "0",
    notes: "",
  });

  const [availableCycles, setAvailableCycles] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setPaymentData({
        date: getTodayDate(),
        farmer_id: "",
        cycle_id: "",
        paid_amount: "",
        received_after_sales: "0",
        notes: "",
      });
      setAvailableCycles([]);
    }
  }, [isOpen]);

  const handleFarmerChange = (e) => {
    const selectedFarmerId = e.target.value;
    setPaymentData((prev) => ({ 
      ...prev, 
      farmer_id: selectedFarmerId,
      cycle_id: "" 
    }));

    if (selectedFarmerId) {
      const filtered = cycles.filter((c) => c.farmer_id === selectedFarmerId);
      setAvailableCycles(filtered);
    } else {
      setAvailableCycles([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!paymentData.farmer_id) {
      alert("Please select a valid Farmer.");
      return;
    }

    const { error } = await supabase.from('farmer_payments').insert([
      {
        date: paymentData.date,
        farmer_id: paymentData.farmer_id,
        cycle_id: paymentData.cycle_id || null,
        paid_amount: parseFloat(paymentData.paid_amount) || 0,
        received_after_sales: parseFloat(paymentData.received_after_sales) || 0,
        notes: paymentData.notes.trim() || null,
      }
    ]);

    if (error) {
      console.error("Error inserting payment record:", error);
      alert(`Failed to save payment: ${error.message}`);
    } else {
      if (onSaveSuccess) onSaveSuccess();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#18181b] border border-gray-800 text-white">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Make Payment to Farmer</DialogTitle>
            <DialogDescription className="text-gray-400">
              Record a new incoming payment or cash settlement after 🐔 Sales.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Payment Date</label>
              <input 
                type="date" 
                name="date" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white [color-scheme:dark]"
                value={paymentData.date} 
                onChange={handleChange} 
                required
              />
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Farmer</label>
              <select
                name="farmer_id"
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                value={paymentData.farmer_id}
                onChange={handleFarmerChange}
                required
              >
                <option value="">-- Select Farmer --</option>
                {farmers.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.farmer_custom_id})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Cycle ID</label>
              <select
                name="cycle_id"
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                value={paymentData.cycle_id}
                onChange={handleChange}
              >
                <option value="">-- Select Cycle --</option>
                {availableCycles.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.cycle_custom_id}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Amount of 🐔 sold (in kg.)</label>
              <input 
                type="number" 
                name="received_after_sales" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                placeholder="Amount " 
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Price of 🐔 (৳ p/kg)</label>
              <input 
                type="number" 
                name="received_after_sales" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                placeholder="Amount " 
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Received After Sales (৳)</label>
              <input 
                type="number" 
                name="received_after_sales" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                placeholder="Received Amount (৳)" 
                value={paymentData.received_after_sales} 
                onChange={handleChange} 
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Note / Remarks</label>
              <input 
                type="text" 
                name="notes" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white placeholder-gray-500"
                placeholder="e.g. Settlement for flock #2" 
                value={paymentData.notes} 
                onChange={handleChange} 
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-end gap-2">
            <Button 
              type="button" 
              onClick={onClose}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-md"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-md"
            >
              Save Payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ==========================================
// 2. PAYMENT RECEIPT MODAL (COLLECT PAYMENT)
// ==========================================
export function PaymentReceiptModal({ 
  isOpen, 
  onClose, 
  onSaveSuccess, 
  farmers = [], 
  cycles = [] 
}) {
  const [receiptData, setReceiptData] = useState({
    date: getTodayDate(),
    farmer_id: "",
    cycle_id: "",
    received_after_sales: "",
    notes: "",
  });

  const [availableCycles, setAvailableCycles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setReceiptData({
        date: getTodayDate(),
        farmer_id: "",
        cycle_id: "",
        received_after_sales: "",
        notes: "",
      });
      setAvailableCycles([]);
    }
  }, [isOpen]);

  const handleFarmerChange = (e) => {
    const selectedFarmerId = e.target.value;
    setReceiptData((prev) => ({ 
      ...prev, 
      farmer_id: selectedFarmerId,
      cycle_id: "" 
    }));

    if (selectedFarmerId) {
      const filtered = cycles.filter((c) => c.farmer_id === selectedFarmerId);
      setAvailableCycles(filtered);
    } else {
      setAvailableCycles([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setReceiptData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!receiptData.farmer_id) {
      alert("Please select a valid Farmer.");
      return;
    }

    if (!receiptData.received_after_sales || parseFloat(receiptData.received_after_sales) <= 0) {
      alert("Please enter a valid received amount.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("farmer_payments").insert([
        {
          date: receiptData.date,
          farmer_id: receiptData.farmer_id,
          cycle_id: receiptData.cycle_id || null,
          received_after_sales: parseFloat(receiptData.received_after_sales) || 0,
          paid_amount: 0,
          notes: receiptData.notes.trim() || null,
        },
      ]);

      if (error) throw error;

      if (onSaveSuccess) onSaveSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving payment receipt:", error);
      alert(`Failed to save payment receipt: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#18181b] border border-gray-800 text-white">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Payment Receipt</DialogTitle>
            <DialogDescription className="text-gray-400">
              Record payment received from 🐔 poultry sales.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            {/* Payment Date */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Date</label>
              <input 
                type="date" 
                name="date" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white [color-scheme:dark]"
                value={receiptData.date} 
                onChange={handleChange} 
                required
              />
            </div>

            {/* Farmer Select */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Farmer Name</label>
              <select
                name="farmer_id"
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                value={receiptData.farmer_id}
                onChange={handleFarmerChange}
                required
              >
                <option value="">-- Select Farmer --</option>
                {farmers.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.farmer_custom_id})
                  </option>
                ))}
              </select>
            </div>

            {/* Cycle Select */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Cycle ID</label>
              <select
                name="cycle_id"
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                value={receiptData.cycle_id}
                onChange={handleChange}
              >
                <option value="">-- Select Cycle --</option>
                {availableCycles.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.cycle_custom_id}
                  </option>
                ))}
              </select>
            </div>

            {/* Received Amount */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">
                Received Amount <span className="text-gray-500 text-[10px] lowercase">(after sales)</span>
              </label>
              <input 
                type="number" 
                name="received_after_sales" 
                step="any"
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                placeholder="Received Amount (৳)" 
                value={receiptData.received_after_sales} 
                onChange={handleChange} 
                required
              />
            </div>

            {/* Note */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Note</label>
              <input 
                type="text" 
                name="notes" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white placeholder-gray-500"
                placeholder="e.g. Received from poultry sales" 
                value={receiptData.notes} 
                onChange={handleChange} 
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-end gap-2">
            <Button 
              type="button" 
              onClick={onClose}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-md transition-colors"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-md transition-colors"
            >
              {isSubmitting ? "Saving..." : "Save Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}