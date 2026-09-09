import React, { useState, useEffect, useRef } from "react";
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
// CUSTOM SEARCHABLE DROPDOWN
// ==========================================
function SearchableSelect({ options = [], value, onChange, placeholder, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);
  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div
        className={`w-full p-2 bg-[#27272a] border border-gray-700 rounded-md flex justify-between items-center cursor-pointer transition-colors hover:border-gray-500 ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span className={selectedOption ? "text-white" : "text-gray-400"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="text-gray-400 text-xs">▼</span>
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1 bg-[#1f1f22] border border-gray-600 rounded-md shadow-xl max-h-60 overflow-auto">
          <div className="p-2 sticky top-0 bg-[#1f1f22] border-b border-gray-700">
            <input
              type="text"
              autoFocus
              className="w-full p-2 bg-[#27272a] border border-gray-600 rounded-md text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <div className="py-1">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div
                  key={opt.value}
                  className="px-3 py-2 hover:bg-blue-600 cursor-pointer text-sm text-gray-200 hover:text-white transition-colors"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    setSearch("");
                  }}
                >
                  {opt.label}
                </div>
              ))
            ) : (
              <div className="p-3 text-sm text-gray-500 text-center">
                No results found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 1. RECEIVE PAYMENT MODAL (SALES REVENUE)
// ==========================================
export function ReceivePaymentModal({
  isOpen,
  onClose,
  onSaveSuccess,
  farmers = [],
  cycles = [],
}) {
  const [paymentData, setPaymentData] = useState({
    date: getTodayDate(),
    farmer_id: "",
    cycle_id: "",
    chicken_sold_kg: "",
    price_per_kg: "",
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPaymentData({
        date: getTodayDate(),
        farmer_id: "",
        cycle_id: "",
        chicken_sold_kg: "",
        price_per_kg: "",
        notes: "",
      });
    }
  }, [isOpen]);

  const handleFarmerChange = (selectedFarmerId) => {
    setPaymentData((prev) => ({
      ...prev,
      farmer_id: selectedFarmerId,
      cycle_id: "", 
    }));
  };

  const handleCycleChange = (selectedCycleId) => {
    setPaymentData((prev) => ({ ...prev, cycle_id: selectedCycleId }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({ ...prev, [name]: value }));
  };

  const calculatedRevenue =
    (parseFloat(paymentData.chicken_sold_kg) || 0) *
    (parseFloat(paymentData.price_per_kg) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!paymentData.farmer_id) {
      alert("Please select a valid Farmer.");
      return;
    }

    if (calculatedRevenue <= 0) {
      alert("Please enter valid weight and price to generate revenue.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("farmer_payments").insert([
        {
          date: paymentData.date,
          farmer_id: paymentData.farmer_id,
          cycle_id: paymentData.cycle_id || null,
          chicken_sold_kg: parseFloat(paymentData.chicken_sold_kg) || 0,
          price_per_kg: parseFloat(paymentData.price_per_kg) || 0,
          legacy_received_after_sales: calculatedRevenue,
          paid_amount: 0,
          notes: paymentData.notes.trim() || null,
        },
      ]);

      if (error) throw error;

      if (onSaveSuccess) onSaveSuccess();
      onClose();
    } catch (error) {
      console.error("Error inserting payment receipt:", error);
      alert(`Failed to save payment: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const farmerOptions = farmers.map((f) => ({
    value: f.id,
    label: `${f.name} (${f.farmer_custom_id})`,
  }));

  const availableCycles = cycles.filter(
    (c) => c.farmer_id === paymentData.farmer_id
  );
  
  const cycleOptions = availableCycles.map((c) => ({
    value: c.id,
    label: c.cycle_custom_id,
  }));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#18181b] border border-gray-800 text-white overflow-y-auto max-h-[90vh]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Receive Payment (Sales)</DialogTitle>
            <DialogDescription className="text-gray-400">
              Record revenue generated from selling a farmer's 🐔.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-1">
              <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                Payment Date <span className="text-red-600">*</span>
              </label>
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
              <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                Farmer <span className="text-red-600">*</span>
              </label>
              <SearchableSelect
                options={farmerOptions}
                value={paymentData.farmer_id}
                onChange={handleFarmerChange}
                placeholder="-- Search & Select Farmer --"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                Cycle ID <span className="text-red-600">*</span>
              </label>
              <SearchableSelect
                options={cycleOptions}
                value={paymentData.cycle_id}
                onChange={handleCycleChange}
                placeholder="-- Search & Select Cycle --"
                disabled={!paymentData.farmer_id || cycleOptions.length === 0}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                  Amount of 🐔 sold (kg) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="chicken_sold_kg"
                  step="any"
                  min="0"
                  className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                  placeholder="e.g. 150.5"
                  value={paymentData.chicken_sold_kg}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                  Price of 🐔 (৳ p/kg) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="price_per_kg"
                  step="any"
                  min="0"
                  className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                  placeholder="e.g. 180"
                  value={paymentData.price_per_kg}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-blue-400 font-semibold uppercase">
                Calculated Revenue (৳)
              </label>
              <input
                type="text"
                readOnly
                className="w-full p-2 bg-[#1f1f22] border border-gray-700 rounded-md text-blue-300 font-semibold cursor-not-allowed"
                value={`৳ ${calculatedRevenue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}`}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">
                Note / Remarks
              </label>
              <input
                type="text"
                name="notes"
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white placeholder-gray-500"
                placeholder="e.g. Sold flock #2 to market"
                value={paymentData.notes}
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

// ==========================================
// 2. PAY FARMER MODAL (SETTLEMENT/PAYOUT)
// ==========================================
export function PayFarmerModal({
  isOpen,
  onClose,
  onSaveSuccess,
  farmers = [],
  cycles = [],
}) {
  const [paymentData, setPaymentData] = useState({
    date: getTodayDate(),
    farmer_id: "",
    cycle_id: "",
    paid_amount: "",
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPaymentData({
        date: getTodayDate(),
        farmer_id: "",
        cycle_id: "",
        paid_amount: "",
        notes: "",
      });
    }
  }, [isOpen]);

  const handleFarmerChange = (selectedFarmerId) => {
    setPaymentData((prev) => ({
      ...prev,
      farmer_id: selectedFarmerId,
      cycle_id: "",
    }));
  };

  const handleCycleChange = (selectedCycleId) => {
    setPaymentData((prev) => ({ ...prev, cycle_id: selectedCycleId }));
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

    if (!paymentData.paid_amount || parseFloat(paymentData.paid_amount) <= 0) {
      alert("Please enter a valid payment amount.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("farmer_payments").insert([
        {
          date: paymentData.date,
          farmer_id: paymentData.farmer_id,
          cycle_id: paymentData.cycle_id || null,
          chicken_sold_kg: 0,
          price_per_kg: 0,
          legacy_received_after_sales: 0,
          paid_amount: parseFloat(paymentData.paid_amount) || 0,
          notes: paymentData.notes.trim() || null,
        },
      ]);

      if (error) throw error;

      if (onSaveSuccess) onSaveSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving farmer payment:", error);
      alert(`Failed to save payment: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const farmerOptions = farmers.map((f) => ({
    value: f.id,
    label: `${f.name} (${f.farmer_custom_id})`,
  }));

  const availableCycles = cycles.filter(
    (c) => c.farmer_id === paymentData.farmer_id
  );

  const cycleOptions = availableCycles.map((c) => ({
    value: c.id,
    label: c.cycle_custom_id,
  }));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#18181b] border border-gray-800 text-white">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Pay Farmer</DialogTitle>
            <DialogDescription className="text-gray-400">
              Record a cash settlement / payout made directly to the farmer.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-1">
              <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                Payment Date<span className="text-red-600">*</span>
              </label> 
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
              <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                Farmer<span className="text-red-600">*</span>
              </label>
              <SearchableSelect
                options={farmerOptions}
                value={paymentData.farmer_id}
                onChange={handleFarmerChange}
                placeholder="-- Search & Select Farmer --"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                Cycle ID<span className="text-red-600">*</span>
              </label>
              <SearchableSelect
                options={cycleOptions}
                value={paymentData.cycle_id}
                onChange={handleCycleChange}
                placeholder="-- Search & Select Cycle --"
                disabled={!paymentData.farmer_id || cycleOptions.length === 0}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="flex gap-1 text-xs text-gray-400 font-semibold uppercase">
                Payment made to farmer (৳)<span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                name="paid_amount"
                step="any"
                min="0"
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 text-green-400 font-medium placeholder-gray-500"
                placeholder="Amount given to farmer"
                value={paymentData.paid_amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-semibold uppercase">
                Note / Remarks
              </label>
              <input
                type="text"
                name="notes"
                className="w-full p-2 bg-[#27272a] border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-white placeholder-gray-500"
                placeholder="e.g. Cash settlement for Cycle #2"
                value={paymentData.notes}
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
              {isSubmitting ? "Saving..." : "Save Payout"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}