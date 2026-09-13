import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { supabase } from "@/lib/supabase";
import { 
  SyncIcon, AddIcon, CreateIcon, EditIcon, SaveIcon, RemoveIcon, 
  ChevronRightIcon, ChevronDownIcon
} from "../components/layout/Icons";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";

const formatDateToDdMmmYyyy = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const day = String(date.getDate()).padStart(2, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

// Generates Cycle ID in cy_[farmer_custom_id]_[dd-mm-yy] format based on start date
const generateCycleCustomId = (farmerCustomId, startDateStr) => {
  if (!startDateStr) return "";
  const date = new Date(startDateStr);
  if (isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);
  const baseId = farmerCustomId ? farmerCustomId.trim() : "farmer";
  return `cy_${baseId}_${day}-${month}-${year}`;
};

const FarmerCycleManager = ({ farmer, cycles, onRefresh }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showActionColumn, setShowActionColumn] = useState(false);
  const [localCycles, setLocalCycles] = useState(cycles);
  

  

  useEffect(() => { 
    setLocalCycles(cycles); 
  }, [cycles]);

  const handleCreateCycle = async () => {
    const today = new Date().toISOString().split("T")[0];
    const generatedCycleId = generateCycleCustomId(farmer.farmer_custom_id, today);

    const { error } = await supabase.from('farmer_cycles').insert([{
      farmer_id: farmer.id,
      cycle_custom_id: generatedCycleId,
      start_date: today,
      end_date: null,
      opening_debt: 0
    }]);

    if (!error) {
      onRefresh();
    } else {
      console.error("Error creating cycle:", error);
    }
  };

  const handleDeleteCycle = async (id) => {
    if (window.confirm("Are you sure you want to delete this cycle?")) {
      await supabase.from('farmer_cycles').delete().eq('id', id);
      onRefresh();
    }
  };

  const handleSaveAll = async () => {
    const promises = localCycles.map(c => {
      const updatedCycleId = c.start_date ? generateCycleCustomId(farmer.farmer_custom_id, c.start_date) : "";
      return supabase.from('farmer_cycles').update({
        cycle_custom_id: updatedCycleId,
        start_date: c.start_date || null,
        end_date: c.end_date || null,
        opening_debt: c.opening_debt || 0
      }).eq('id', c.id);
    });

    await Promise.all(promises);
    setIsEditing(false);
    setShowActionColumn(false);
    onRefresh();
  };

  const handleToggleEditMode = () => {
    if (isEditing) {
      handleSaveAll();
    } else {
      setIsEditing(true);
      setShowActionColumn(true);
    }
  };

  const handleInputChange = (id, field, value) => {
    setLocalCycles(localCycles.map((c) => {
      if (c.id === id) {
        const item = { ...c, [field]: value };
        if (field === "start_date") {
          item.cycle_custom_id = value ? generateCycleCustomId(farmer.farmer_custom_id, value) : "";
        }
        return item;
      }
      return c;
    }));
  };

  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="p-4 pl-12 bg-muted border-t border-b border-slate-200">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-sm font-bold">Cycle Management for {farmer.name}</h4>
        <div className="flex gap-2">
          <AnimatedIconButton 
            icon={CreateIcon || AddIcon} 
            title="Create cycle" 
            className="bg-okBtn hover:bg-okHoverBtn text-white" 
            onClick={handleCreateCycle} 
          />
          {isEditing ? (
            <AnimatedIconButton 
              icon={SaveIcon} 
              title="Save Cycles" 
              className="bg-green-600 hover:bg-green-500 text-white" 
              onClick={handleSaveAll} 
            />
          ) : (
            <AnimatedIconButton 
              icon={EditIcon} 
              title="Edit Cycles" 
              className="bg-amber-600 hover:bg-amber-500 text-white" 
              onClick={handleToggleEditMode} 
            />
          )}
        </div>
      </div>
      <Table className="bg-transparent border shadow-sm rounded-md">
        <TableHeader className="bg-slate-100">
          <TableRow>
            {showActionColumn && <TableHead className="w-12 text-center text-xs text-black">Action</TableHead>}
            <TableHead className="text-xs text-black">Cycle ID</TableHead>
            <TableHead className="text-xs text-black">Start Date</TableHead>
            <TableHead className="text-xs text-black">End Date</TableHead>
            <TableHead className="text-xs text-black">Duration (Days)</TableHead>
            <TableHead className="text-xs text-black">Opening Debt</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {localCycles.length > 0 ? (
            localCycles.map((c) => (
              <TableRow key={c.id}>
                {showActionColumn && (
                  <TableCell className="text-center">
                    <AnimatedIconButton 
                      icon={RemoveIcon} 
                      className="!bg-cancelBtn hover:!bg-cancelHoverBtn text-white" 
                      onClick={() => handleDeleteCycle(c.id)} 
                    />
                  </TableCell>
                )}
                <TableCell className="text-xs font-medium">
                  {c.start_date ? (c.cycle_custom_id || generateCycleCustomId(farmer.farmer_custom_id, c.start_date)) : ""}
                </TableCell>
                <TableCell className="text-xs">
                  {isEditing ? (
                    <input 
                      type="date" 
                      value={c.start_date || ""} 
                      onChange={(e) => handleInputChange(c.id, "start_date", e.target.value)} 
                      className="border rounded px-2 py-1 text-xs" 
                    />
                  ) : (
                    formatDateToDdMmmYyyy(c.start_date)
                  )}
                </TableCell>
                <TableCell className="text-xs">
                  {isEditing ? (
                    <input 
                      type="date" 
                      value={c.end_date || ""} 
                      onChange={(e) => handleInputChange(c.id, "end_date", e.target.value)} 
                      className="border rounded px-2 py-1 text-xs" 
                    />
                  ) : (
                    formatDateToDdMmmYyyy(c.end_date)
                  )}
                </TableCell>
                <TableCell className="text-xs">{calculateDuration(c.start_date, c.end_date)}</TableCell>
                <TableCell className="text-xs text-red-600 font-medium">
                  {isEditing ? (
                    <input 
                      type="number" 
                      value={c.opening_debt || 0} 
                      onChange={(e) => handleInputChange(c.id, "opening_debt", e.target.value)} 
                      className="border rounded px-2 py-1 w-24 text-xs" 
                    />
                  ) : (
                    `৳${Number(c.opening_debt || 0).toLocaleString()}`
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={showActionColumn ? 6 : 5} className="text-center text-xs text-muted-foreground py-4">
                No cycle records available. Click "Create cycle" to add one.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default function FarmerDirectory() {
  const [farmers, setFarmers] = useState([]);
  const [farmerCycles, setFarmerCycles] = useState({});
  const [showActionColumn, setShowActionColumn] = useState(false);
  const [expandedRows, setExpandedRows] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const getCurrentDate = () => new Date().toISOString().split("T")[0];
  
  const [newFarmer, setNewFarmer] = useState({ 
    name: "", 
    contact: "", 
    address: "", 
    status: "Active",
    starting_date: "" 
  });

  useEffect(() => { 
    fetchDatabase(); 
  }, []);

  const fetchDatabase = async () => {
    const { data: fData } = await supabase.from('farmers').select('*').order('created_at', { ascending: false });
    const { data: cData } = await supabase.from('farmer_cycles').select('*').order('start_date', { ascending: true });
    
    setFarmers(fData || []);
    
    const cycleMap = {};
    if (cData) {
      cData.forEach(cycle => {
        if (!cycleMap[cycle.farmer_id]) cycleMap[cycle.farmer_id] = [];
        cycleMap[cycle.farmer_id].push(cycle);
      });
    }
    setFarmerCycles(cycleMap);
  };

  const toggleRow = (id) => setExpandedRows(prev => prev.includes(id) ? prev.filter(rId => rId !== id) : [...prev, id]);

  const handleStatusChange = async (id, newStatus) => {
    await supabase.from('farmers').update({ status: newStatus }).eq('id', id);
    fetchDatabase();
  };

  const handleFarmerInputChange = (id, field, value) => {
    setFarmers((prev) => 
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const handleToggleFarmerEditMode = async () => {
    if (showActionColumn) {
      const { data: dbData } = await supabase.from('farmers').select('id, name, contact, address, starting_date');
      const updates = [];
      
      for (const f of farmers) {
        const original = dbData?.find(dbRow => dbRow.id === f.id);
        if (
          original && (
            original.name !== f.name || 
            (original.contact || "") !== (f.contact || "") || 
            (original.address || "") !== (f.address || "") || 
            (original.starting_date || "") !== (f.starting_date || "")
          )
        ) {
          updates.push(
            supabase.from('farmers').update({
              name: f.name,
              contact: f.contact || null,
              address: f.address || null,
              starting_date: f.starting_date || null
            }).eq('id', f.id)
          );
        }
      }
      
      if (updates.length > 0) {
        await Promise.all(updates);
      }
      fetchDatabase();
    }
    setShowActionColumn(!showActionColumn);
  };

  const handleDeleteFarmer = async (id) => {
    if (window.confirm("Are you sure you want to delete this farmer and all associated cycles?")) {
      await supabase.from('farmers').delete().eq('id', id);
      fetchDatabase();
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    
    if (!newFarmer.starting_date) {
      alert("Please select a Starting Date.");
      return;
    }

    const rawFirstName = newFarmer.name.trim().split(/\s+/)[0] || "farmer";
    const firstName = rawFirstName.toLowerCase();

    let maxSeq = 0;
    farmers.forEach(f => {
      if (f.farmer_custom_id && f.farmer_custom_id.toLowerCase().startsWith(`${firstName}_`)) {
        const parts = f.farmer_custom_id.split('_');
        const num = parseInt(parts[parts.length - 1], 10);
        if (!isNaN(num) && num > maxSeq) {
          maxSeq = num;
        }
      }
    });

    const nextNumber = String(maxSeq + 1).padStart(3, "0");
    const customFarmerId = `${firstName}_${nextNumber}`;
    
    const { error } = await supabase.from('farmers').insert([{
      farmer_custom_id: customFarmerId, 
      name: newFarmer.name,
      contact: newFarmer.contact || null,
      address: newFarmer.address || null,
      status: newFarmer.status,
      starting_date: newFarmer.starting_date
    }]);

    if (error) {
      console.error("Supabase Insert Error:", error);
      alert(`Failed to save farmer: ${error.message || error.details}`);
      return;
    }

    setIsModalOpen(false);
    setNewFarmer({ name: "", contact: "", address: "", status: "Active", starting_date: "" });
    fetchDatabase();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex flex-col w-full">
          <span className="text-xl font-bold">Farmer Directory & Cycle Ledger</span>
          <span className="text-sm text-gray-500">Updated: {formatDateToDdMmmYyyy(getCurrentDate())}</span>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row justify-end items-end sm:items-center w-full">
          <div className="flex flex-row  gap-2 sm:flex-row">
            <AnimatedIconButton 
              icon={SyncIcon} 
              title="Sync Database"
              animationClass="anim-spin-once"
              className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
              onClick={fetchDatabase}
            />
            <AnimatedIconButton 
              icon={AddIcon} 
              title="Add New Entry"
              variant="secondary"
              className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white"
              animationClass="anim-pop"
              animationDuration={300}
              onClick={() => setIsModalOpen(true)}
            />
          </div>
          <AnimatedIconButton 
            icon={showActionColumn ? SaveIcon : EditIcon} 
            title={showActionColumn ? "Save Changes" : "Edit / Remove Farmers"}
            variant="default"
            className={showActionColumn ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"} 
            onClick={handleToggleFarmerEditMode} 
          />
        </div>
      </div>

      <div className="farmers-table-container rounded-md border shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              {showActionColumn && <TableHead className="w-12 text-center">Action</TableHead>}
              <TableHead className="w-12 text-center"></TableHead>
              <TableHead>Farmer ID</TableHead>
              <TableHead>Farmer Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Starting Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {farmers.map((row) => {
              const isExpanded = expandedRows.includes(row.id);
              return (
                <React.Fragment key={row.id}>
                  <TableRow className="hover:bg-muted/30">
                    {showActionColumn && (
                      <TableCell className="text-center">
                        <AnimatedIconButton icon={RemoveIcon} className="!bg-cancelBtn text-white" onClick={() => handleDeleteFarmer(row.id)} />
                      </TableCell>
                    )}
                    <TableCell className="text-center">
                      <AnimatedIconButton 
                        icon={isExpanded ? ChevronDownIcon : ChevronRightIcon} 
                        className="h-8 w-8 p-0 border-white hover:bg-[#7692FF] bg-[#7692FF]" 
                        onClick={() => toggleRow(row.id)} 
                      />
                    </TableCell>
                    <TableCell className="font-semibold text-slate-700">{row.farmer_custom_id}</TableCell>
                    <TableCell className="font-bold">
                      {showActionColumn ? (
                        <input 
                          type="text" 
                          value={row.name} 
                          onChange={(e) => handleFarmerInputChange(row.id, "name", e.target.value)} 
                          className="border rounded px-2 py-1 w-full text-sm font-normal" 
                        />
                      ) : (
                        row.name
                      )}
                    </TableCell>
                    <TableCell>
                      {showActionColumn ? (
                        <input 
                          type="text" 
                          value={row.contact || ""} 
                          onChange={(e) => handleFarmerInputChange(row.id, "contact", e.target.value.replace(/\D/g, "").slice(0, 11))} 
                          className="border rounded px-2 py-1 w-full text-sm font-normal" 
                        />
                      ) : (
                        row.contact
                      )}
                    </TableCell>
                    <TableCell>
                      {showActionColumn ? (
                        <input 
                          type="text" 
                          value={row.address || ""} 
                          onChange={(e) => handleFarmerInputChange(row.id, "address", e.target.value)} 
                          className="border rounded px-2 py-1 w-full text-sm font-normal" 
                        />
                      ) : (
                        row.address
                      )}
                    </TableCell>
                    <TableCell>
                      <select 
                        value={row.status || "Active"} 
                        onChange={(e) => handleStatusChange(row.id, e.target.value)} 
                        className={`px-2 py-1 rounded text-xs font-semibold border ${row.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </TableCell>
                    <TableCell>
                      {showActionColumn ? (
                        <input 
                          type="date" 
                          value={row.starting_date ? row.starting_date.split('T')[0] : ''} 
                          onChange={(e) => handleFarmerInputChange(row.id, "starting_date", e.target.value)} 
                          className="border rounded px-2 py-1 text-sm font-normal" 
                        />
                      ) : (
                        formatDateToDdMmmYyyy(row.starting_date)
                      )}
                    </TableCell>
                  </TableRow>
                  {isExpanded && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={8} className="p-0 border-0">
                        <FarmerCycleManager farmer={row} cycles={farmerCycles[row.id] || []} onRefresh={fetchDatabase} />
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <form onSubmit={handleAddSubmit}>
            <DialogHeader><DialogTitle>Add New Farmer</DialogTitle></DialogHeader>
            <DialogDescription className="flex flex-col gap-2 py-2">
              <div className="flex flex-col gap-1 w-full">
                <label htmlFor="fl-name" className="text-white m-0 p-0">Farmer Name<span className="text-cancelBtn pl-1">*</span></label>
                <input 
                  type="text" 
                  placeholder="Farmer Name" 
                  value={newFarmer.name} 
                  onChange={(e) => setNewFarmer({ ...newFarmer, name: e.target.value })} 
                  required 
                  className="border p-1 rounded text-sm" 
                  id="fl-name"
                />
              </div>
              <div className="flex flex-col gap-1 w-full">
                <label htmlFor="fl-cell" className="text-white m-0 p-0">Mobile No.</label>
                <input 
                  type="number"
                  maxLength={11} minLength={11} 
                  placeholder="Mobile Number" 
                  value={newFarmer.contact} 
                  onChange={(e) => setNewFarmer({ ...newFarmer, contact: e.target.value.replace(/\D/g, "").slice(0, 11) })} 
                  pattern="\d{11}" 
                  className="border p-1 rounded text-sm" 
                  id="fl-cell"
                />
              </div>
              <div className="flex flex-col gap-1 w-full">
                <label htmlFor="fl-address" className="text-white m-0 p-0">Address</label>
                <input 
                  type="text" 
                  placeholder="Address" 
                  value={newFarmer.address} 
                  onChange={(e) => setNewFarmer({ ...newFarmer, address: e.target.value })} 
                  className="border p-1 rounded text-sm" 
                  id="fl-address"
                />
              </div>
              <div className="flex flex-col gap-1 w-full">
                <label htmlFor="fl-date" className="text-white m-0 p-0">Date<span className="text-cancelBtn pl-1">*</span></label>
                <input 
                  type="date" 
                  placeholder="Starting Date" 
                  value={newFarmer.starting_date} 
                  onChange={(e) => setNewFarmer({ ...newFarmer, starting_date: e.target.value })} 
                  required 
                  className="border p-1 rounded text-sm" 
                  id="fl-date"                  
                />
              </div>
            </DialogDescription>
            <DialogFooter>
              <Button type="button" onClick={() => setIsModalOpen(false)} className="bg-cancelBtn text-white">Cancel</Button>
              <Button type="submit" className="bg-okBtn text-white">Add Farmer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}