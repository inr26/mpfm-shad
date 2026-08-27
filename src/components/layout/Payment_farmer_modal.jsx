import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatedIconButton } from "./AnimatedIconButton";
import { Button } from "@base-ui/react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";


export function PaymentFarmerModal({ 
  isOpen, 
  onClose, 
  onSavePayment, 
  farmers = [], 
  cycleIds = [] 
}) {
  const getTodayDate = () => new Date().toISOString().split("T")[0];

  const [paymentData, setPaymentData] = useState({
    date: getTodayDate(),
    farmerName: "",
    cycleId: "",
    amount: "",
    remarks: "",
  });

  // Automatically set current date whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      setPaymentData({
        date: getTodayDate(),
        farmerName: "",
        cycleId: "",
        amount: "",
        remarks: "",
      });
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSavePayment) {
      onSavePayment(paymentData);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#18181b] border border-gray-800 text-white">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Make Payment to Farmer</DialogTitle>
            <DialogDescription className="text-gray-400">
              Record a new outgoing payment and assign it to a cycle.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            {/* Auto-populated date input (Editable) */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Payment Date</label>
              <input 
                type="date" 
                name="date" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white [color-scheme:dark]"
                value={paymentData.date} 
                onChange={handleChange} 
                required
              />
            </div>
            
            {/* Farmer Name Select */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Farmer Name</label>
              <input 
                type="text" 
                name="farmerName" 
                list="modal-farmer-options" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white"
                placeholder="Farmer's Name" 
                value={paymentData.farmerName} 
                onChange={handleChange} 
                autoComplete="off"
                required
              />
              <datalist id="modal-farmer-options">
                {farmers.map((farmer, index) => (
                  <option key={index} value={farmer} />
                ))}
              </datalist>
            </div>

            {/* Cycle ID Select */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Cycle ID</label>
              <input 
                type="text" 
                name="cycleId" 
                list="modal-cycle-options" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white"
                placeholder="Cycle ID" 
                value={paymentData.cycleId} 
                onChange={handleChange} 
                autoComplete="off"
              />
              <datalist id="modal-cycle-options">
                {cycleIds.map((cycle, index) => (
                  <option key={index} value={cycle} />
                ))}
              </datalist>
            </div>

            {/* Payment Amount */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Payment Amount (৳)</label>
              <input 
                type="number" 
                name="amount" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white"
                placeholder="Expense Amount (৳)" 
                value={paymentData.amount} 
                onChange={handleChange} 
                required
              />
            </div>

            {/* Note / Remarks */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">Note / Remarks</label>
              <input 
                type="text" 
                name="remarks" 
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-white"
                placeholder="Remarks / Notes" 
                value={paymentData.remarks} 
                onChange={handleChange} 
              />
            </div>
          </div>
          <DialogFooter className="flex flex-row justify-end">
            <Button 
              type="button" 
              onClick={onClose}
              className="bg-cancelBtn hover:bg-cancelHoverBtn text-white px-4 py-2 rounded-md transition-colors"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="default"
              className="bg-okBtn hover:bg-okHoverBtn text-white px-4 py-2 rounded-md transition-colors"
            >
              Save Payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}