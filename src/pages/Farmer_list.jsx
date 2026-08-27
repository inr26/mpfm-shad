import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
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
  ChevronDownIcon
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
const initialFarmersData = [
  {
    id: "0001",
    name: "Saikat",
    contact: "01700000000",
    address: "Tokipura",
    status: "Active",
    date: "2026-01-05",
    cycles: [
      {
        id: "c-101",
        cycle_id: "Saikat_Cy_26_01_01",
        startDate: "2026-01-05",
        endDate: "2026-02-20",
        duration: 46,
        openBal: 0,
        closeBal: 5000,
      },
    ],
  },
  {
    id: "0002",
    name: "Jobayer",
    contact: "01800000000",
    address: "Dhaka",
    status: "Active",
    date: "2026-01-10",
    cycles: [
      {
        id: "c-102",
        cycle_id: "Jobayer_Cy_26_01_01",
        startDate: "2026-01-10",
        endDate: "2026-02-25",
        duration: 46,
        openBal: 1200,
        closeBal: 0,
      },
    ],
  },
  {
    id: "0003",
    name: "Rahim",
    contact: "01900000000",
    address: "Bogura",
    status: "Inactive",
    date: "2026-02-01",
    cycles: [],
  },
];

// Helper to format date strings into "DD Mmm YYYY"
const formatDateToDdMmmYyyy = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const day = String(date.getDate()).padStart(2, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

// ==========================================
// EXPANDED CYCLE MANAGEMENT SECTION COMPONENT
// ==========================================
const FarmerCycleManager = ({ farmer, onUpdateCycles }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showActionColumn, setShowActionColumn] = useState(false);
  const [cycles, setCycles] = useState(farmer.cycles || []);

  const handleCreateCycle = () => {
    console.log("Creating new item...");
    const cycleCount = cycles.length + 1;
    const formattedCount = String(cycleCount).padStart(2, "0");
    const today = new Date().toISOString().split("T")[0];

    const newCycle = {
      id: `c-${Date.now()}`,
      cycle_id: `${farmer.name || "Farmer"}_Cy_26_01_${formattedCount}`,
      startDate: today,
      endDate: today,
      duration: 0,
      openBal: 0,
      closeBal: 0,
    };

    const updated = [...cycles, newCycle];
    setCycles(updated);
    onUpdateCycles(farmer.id, updated);
  };

  const handleDeleteCycle = (cycleId) => {
    const updated = cycles.filter((c) => c.id !== cycleId);
    setCycles(updated);
    onUpdateCycles(farmer.id, updated);
  };

  const handleInputChange = (id, field, value) => {
    const updated = cycles.map((c) => {
      if (c.id === id) {
        const item = { ...c, [field]: value };
        if (field === "startDate" || field === "endDate") {
          const start = new Date(item.startDate);
          const end = new Date(item.endDate);
          if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
            const diffTime = Math.abs(end - start);
            item.duration = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          }
        }
        return item;
      }
      return c;
    });
    setCycles(updated);
    onUpdateCycles(farmer.id, updated);
  };

  return (
    <div className="p-4 pl-12 bg-muted border-t border-b border-slate-200">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-sm text-white font-bold">
          Cycle Management for {farmer.name || "Farmer"}
        </h4>
        <div className="flex gap-2">
          {/* Create Entry Button */}
          <AnimatedIconButton
            icon={typeof CreateIcon !== "undefined" ? CreateIcon : AddIcon}
            title="Create Entry"
            variant="default"
            className="bg-okBtn hover:bg-okHoverBtn text-white"
            animationClass="anim-pop"
            animationDuration={300}
            onClick={handleCreateCycle}
          >
            {/* Create */}
          </AnimatedIconButton>

          {/* Edit / Save Toggle Button */}
          <AnimatedIconButton
            icon={isEditing ? SaveIcon : EditIcon}
            title={isEditing ? "Save Cycle Data" : "Edit Cycle Data"}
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
          
          {/* Remove / Action Column Toggle Button */}
          <AnimatedIconButton
            icon={showActionColumn ? SaveIcon : RemoveIcon}
            title={showActionColumn ? "Done Removing" : "Remove Mode"}
            variant={showActionColumn ? "default" : "destructive"}
            className={
              showActionColumn
                ? "bg-okBtn hover:bg-okHoverBtn hover:text-white"
                : "!bg-cancelBtn hover:!bg-cancelHoverBtn text-black hover:text-white"
            }
            size="icon"
            animationClass={showActionColumn ? "anim-bounce-click" : "anim-shake"}
            animationDuration={400}
            onClick={() => setShowActionColumn(!showActionColumn)}
            aria-label="Toggle Remove Mode"
          />
        </div>
      </div>

      <Table className="bg-transparent border shadow-sm rounded-md">
        <TableHeader className="bg-slate-100 !rounded-md">
          <TableRow>
            {showActionColumn && (
              <TableHead className="w-12 text-center text-xs text-black">Action</TableHead>
            )}
            <TableHead className="text-xs text-black">Cycle ID</TableHead>
            <TableHead className="text-xs text-black">Start Date</TableHead>
            <TableHead className="text-xs text-black">End Date</TableHead>
            <TableHead className="text-xs text-black">Duration (Days)</TableHead>
            <TableHead className="text-xs text-black">Opening Debt</TableHead>
            <TableHead className="text-xs text-black">Closing Balance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cycles.length > 0 ? (
            cycles.map((c) => (
              <TableRow key={c.id}>
                {/* ACTION COLUMN FOR CYCLES */}
                {showActionColumn && (
                  <TableCell className="text-center">
                    <AnimatedIconButton
                      icon={RemoveIcon}
                      title="Delete Cycle"
                      variant="ghost"
                      className="!bg-cancelBtn hover:!bg-cancelHoverBtn text-black hover:text-white"
                      animationClass="anim-shake"
                      animationDuration={300}
                      onClick={() => handleDeleteCycle(c.id)}
                    />
                  </TableCell>
                )}
                
                <TableCell className="text-xs font-medium">
                  {isEditing ? (
                    <input
                      type="text"
                      value={c.cycle_id}
                      onChange={(e) => handleInputChange(c.id, "cycle_id", e.target.value)}
                      className="border rounded px-2 py-1 w-full text-xs"
                    />
                  ) : (
                    c.cycle_id
                  )}
                </TableCell>
                <TableCell className="text-xs">
                  {isEditing ? (
                    <input
                      type="date"
                      value={c.startDate}
                      onChange={(e) => handleInputChange(c.id, "startDate", e.target.value)}
                      className="border rounded px-2 py-1 text-xs"
                    />
                  ) : (
                    formatDateToDdMmmYyyy(c.startDate)
                  )}
                </TableCell>
                <TableCell className="text-xs">
                  {isEditing ? (
                    <input
                      type="date"
                      value={c.endDate}
                      onChange={(e) => handleInputChange(c.id, "endDate", e.target.value)}
                      className="border rounded px-2 py-1 text-xs"
                    />
                  ) : (
                    formatDateToDdMmmYyyy(c.endDate)
                  )}
                </TableCell>
                <TableCell className="text-xs">{c.duration}</TableCell>
                <TableCell className="text-xs text-red-600 font-medium">
                  {isEditing ? (
                    <input
                      type="number"
                      value={c.openBal}
                      onChange={(e) => handleInputChange(c.id, "openBal", e.target.value)}
                      className="border rounded px-2 py-1 w-24 text-xs"
                    />
                  ) : (
                    `৳${Number(c.openBal).toLocaleString("en-IN")}`
                  )}
                </TableCell>
                <TableCell className="text-xs text-green-700 font-bold">
                  {isEditing ? (
                    <input
                      type="number"
                      value={c.closeBal}
                      onChange={(e) => handleInputChange(c.id, "closeBal", e.target.value)}
                      className="border rounded px-2 py-1 w-24 text-xs"
                    />
                  ) : (
                    `৳${Number(c.closeBal).toLocaleString("en-IN")}`
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={showActionColumn ? 7 : 6} className="text-center text-xs text-muted-foreground py-4">
                No cycle records available. Click "Create" to add one.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

// ==========================================
// MAIN FARMER DIRECTORY COMPONENT
// ==========================================
export default function FarmerDirectory() {
  const [farmers, setFarmers] = useState(initialFarmersData);
  const [showActionColumn, setShowActionColumn] = useState(false);
  const [expandedRows, setExpandedRows] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getCurrentDate = () => new Date().toISOString().split("T")[0];

  const [newFarmer, setNewFarmer] = useState({
    name: "",
    contact: "",
    address: "",
    date: getCurrentDate(),
  });

  const toggleRow = (id) => {
    setExpandedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const handleStatusChange = (id, newStatus) => {
    setFarmers((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: newStatus } : f))
    );
  };

  const handleDeleteFarmer = (id) => {
    setFarmers((prev) => prev.filter((f) => f.id !== id));
  };

  const handleUpdateCycles = (farmerId, newCycles) => {
    setFarmers((prev) =>
      prev.map((f) => (f.id === farmerId ? { ...f, cycles: newCycles } : f))
    );
  };

  const handleModalChange = (e) => {
    const { name, value } = e.target;
    if (name === "contact") {
      const digitsOnly = value.replace(/\D/g, "");
      if (digitsOnly.length <= 11) {
        setNewFarmer((prev) => ({ ...prev, [name]: digitsOnly }));
      }
    } else {
      setNewFarmer((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const nextIdNum =
      farmers.length > 0
        ? Math.max(...farmers.map((f) => parseInt(f.id, 10))) + 1
        : 1;
    const newId = String(nextIdNum).padStart(4, "0");

    const addedFarmer = {
      id: newId,
      ...newFarmer,
      status: "Active",
      cycles: [],
    };

    setFarmers([...farmers, addedFarmer]);
    setIsModalOpen(false);
    setNewFarmer({ name: "", contact: "", address: "", date: getCurrentDate() });
  };

  return (
    <div className="space-y-4">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center">
        <div className="flex flex-col">
          <span className="text-xl font-bold">Farmer Directory & Cycle Ledger</span>
          <span className="text-sm text-gray-500">
            Updated: {formatDateToDdMmmYyyy(getCurrentDate())}
          </span>
        </div>

        <div className="flex gap-2">
          {/* SYNC BUTTON */}
          <AnimatedIconButton
            icon={SyncIcon}
            title="Sync Database"
            animationClass="anim-spin-once"
            className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
            onClick={() => console.log("Syncing database...")}
          />

          {/* ADD FARMER BUTTON */}
          <AnimatedIconButton
            icon={AddIcon}
            title="Add New Farmer"
            variant="secondary"
                    className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white"
            animationClass="anim-pop"
            animationDuration={300}
            onClick={() => setIsModalOpen(true)}
          />

          {/* REMOVE / ACTION COLUMN TOGGLE BUTTON */}
          <AnimatedIconButton
            icon={showActionColumn ? SaveIcon : RemoveIcon}
            title={showActionColumn ? "Done Removing" : "Remove Mode"}
            variant={showActionColumn ? "default" : "destructive"}
            className={
              showActionColumn
                ? "bg-okBtn hover:bg-okHoverBtn hover:text-white"
                : "!bg-cancelBtn hover:!bg-cancelHoverBtn text-black hover:text-white"
            }
            size="icon"
            animationClass={showActionColumn ? "anim-bounce-click" : "anim-shake"}
            animationDuration={400}
            onClick={() => setShowActionColumn(!showActionColumn)}
          />
        </div>
      </div>

      {/* FARMERS TABLE */}
      <div className="farmers-table-container rounded-md border shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              {showActionColumn && (
                <TableHead className="w-12 text-center">Action</TableHead>
              )}
              <TableHead className="w-12 text-center"></TableHead>
              <TableHead>#</TableHead>
              <TableHead>Farmer Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Starting Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {farmers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={showActionColumn ? 8 : 7}
                  className="text-center py-6 text-muted-foreground"
                >
                  No farmer records found.
                </TableCell>
              </TableRow>
            ) : (
              farmers.map((row) => {
                const isExpanded = expandedRows.includes(row.id);

                return (
                  <React.Fragment key={row.id}>
                    <TableRow className="hover:bg-muted/30 transition-colors">
                      {/* ACTION COLUMN (Appears when top remove button is active) */}
                      {showActionColumn && (
                        <TableCell className="text-center">
                          <AnimatedIconButton
                            icon={RemoveIcon}
                            title="Delete Farmer"
                            variant="ghost"
                            className="!bg-cancelBtn hover:!bg-cancelHoverBtn text-black hover:text-white"
                            animationClass="anim-shake"
                            animationDuration={300}
                            onClick={() => handleDeleteFarmer(row.id)}
                          />
                        </TableCell>
                      )}

                      {/* EXPAND TOGGLE */}
                      <TableCell className="text-center">
                        {/* <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleRow(row.id)}
                          className="h-8 w-8 p-0"
                        >
                          {isExpanded ? "▼" : "▶"}
                        </Button> */}
                        <AnimatedIconButton 
                          icon={isExpanded ? ChevronDownIcon : ChevronRightIcon} 
                          title={isExpanded ? "Collapse Row" : "Expand Row"}
                          variant="defult"
                          size="sm"
                          className="h-8 w-8 p-0 rounded-lg border-white hover:bg-[#7692FF] bg-[#7692FF]"
                            // className="h-8 w-8 p-0 border border-gray-400 rounded-full flex items-center justify-center"
                          animationClass="anim-pop"
                          animationDuration={300}
                          // In your real table row, this onClick would be: () => toggleRow(row.id)
                          onClick={() => toggleRow(row.id)}
                          aria-label={isExpanded ? "Collapse" : "Expand"}
                        />
                      </TableCell>

                      <TableCell className="font-medium">{row.id}</TableCell>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.contact}</TableCell>
                      <TableCell>{row.address}</TableCell>

                      {/* STATUS DROPDOWN COLUMN */}
                      <TableCell>
                        <select
                          value={row.status || "Active"}
                          onChange={(e) => handleStatusChange(row.id, e.target.value)}
                          className={`px-2 py-1 rounded text-xs font-semibold border cursor-pointer focus:outline-none ${
                            row.status === "Active"
                              ? "bg-green-100 text-green-800 border-green-300"
                              : "bg-red-100 text-red-800 border-red-300"
                          }`}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </TableCell>

                      <TableCell>{formatDateToDdMmmYyyy(row.date)}</TableCell>
                    </TableRow>

                    {/* EXPANDED CYCLE SECTION */}
                    {isExpanded && (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={showActionColumn ? 8 : 7} className="p-0 border-0">
                          <FarmerCycleManager
                            farmer={row}
                            onUpdateCycles={handleUpdateCycles}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* ADD FARMER DIALOG MODAL */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <form onSubmit={handleAddSubmit}>
            <DialogHeader>
              <DialogTitle>Add New Farmer</DialogTitle>
            </DialogHeader>
            <DialogDescription className="flex flex-col gap-3 py-4">
              <input
                type="text"
                name="name"
                placeholder="Farmer Name"
                value={newFarmer.name}
                onChange={handleModalChange}
                required
                className="modal-input border p-2 rounded text-sm"
              />
              <input
                type="text"
                name="contact"
                placeholder="Mobile Number (11 digits)"
                value={newFarmer.contact}
                onChange={handleModalChange}
                required
                maxLength={11}
                pattern="\d{11}"
                className="modal-input border p-2 rounded text-sm"
              />
              <input
                type="text"
                name="address"
                placeholder="Address"
                value={newFarmer.address}
                onChange={handleModalChange}
                required
                className="modal-input border p-2 rounded text-sm"
              />
              <input
                type="date"
                name="date"
                value={newFarmer.date}
                onChange={handleModalChange}
                required
                className="modal-input border p-2 rounded text-sm"
              />
            </DialogDescription>
            <DialogFooter>
              <Button
                type="button"
                onClick={() => setIsModalOpen(false)}
                variant="default"
                className="bg-cancelBtn hover:bg-cancelHoverBtn text-white border-0"
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-okBtn hover:bg-okHoverBtn text-white">
                Add Farmer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}