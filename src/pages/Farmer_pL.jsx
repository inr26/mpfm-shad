import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  AddIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  CreateIcon,
  UpdateIcon, 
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
  Card,
  CardContent,
} from "@/components/ui/card";

// ==========================================
// DUMMY INITIAL DATA 
// Matches schema for: "Accounts_Meher_Poultry_Feed_(2025-26) - Farmer Cycle P&L.csv"
// ==========================================
const initialDummyData = [
  {
    id: "CYC-001",
    farmerName: "Rahim Uddin",
    startDate: "2025-01-10",
    closingDate: "2025-02-28",
    duration: 49,
    chicks: 1000,
    feed: 45000,
    medicine: 3500,
    supplies: 1200,
    farmerSpecific: 500,
    totalInvestment: 50200,
    totalReceivable: 62000,
    revenueCollected: 50000,
    paidToFarmer: 10000,
    netPL: 1800,
    rolledOverRevenue: 12000,
    closingMonthGroup: "Feb-2025",
  },
  {
    id: "CYC-002",
    farmerName: "Karim Mia",
    startDate: "2025-01-15",
    closingDate: "2025-03-05",
    duration: 49,
    chicks: 800,
    feed: 36000,
    medicine: 2800,
    supplies: 1000,
    farmerSpecific: 0,
    totalInvestment: 39800,
    totalReceivable: 51000,
    revenueCollected: 45000,
    paidToFarmer: 9000,
    netPL: 2200,
    rolledOverRevenue: 6000,
    closingMonthGroup: "Mar-2025",
  }
];

// ==========================================
// Farmer Cycle P&L page
// ==========================================

export default function FarmerCycleP_L() {
  const [data, setData] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("");
  
  // Row-level editing states
  const [editingRowId, setEditingRowId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // Simulate initial data fetch (Replace with Supabase fetch)
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // TODO: Replace with Supabase GET request
    setData(initialDummyData);
    handleUpdateDate();
  };

  const handleUpdateDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = today.toLocaleString('en-US', { month: 'short' });
    const year = today.getFullYear();
    setLastUpdated(`${day}-${month}-${year}`);
  };

  // Triggered by the Update button in the top bar to refresh the list
  const handleRefreshList = async () => {
    console.log("Refreshing list from database...");
    await fetchData();
  };

  // --- CRUD Operations ---
  const handleDeleteRow = async (id) => {
    // TODO: Add Supabase DELETE request here
    const confirmed = window.confirm("Are you sure you want to delete this cycle?");
    if (!confirmed) return;
    
    setData((prev) => prev.filter((row) => row.id !== id));
  };

  const handleEditClick = (row) => {
    setEditingRowId(row.id);
    setEditFormData({
      startDate: row.startDate,
      closingDate: row.closingDate,
      revenueCollected: row.revenueCollected,
      paidToFarmer: row.paidToFarmer,
    });
  };

  const handleFormChange = (e, field) => {
    setEditFormData({
      ...editFormData,
      [field]: e.target.value,
    });
  };

  const handleSaveClick = async (id) => {
    // TODO: Add Supabase UPDATE request here using `editFormData` payload
    
    setData((prev) => 
      prev.map((row) => 
        row.id === id ? { ...row, ...editFormData } : row
      )
    );
    setEditingRowId(null); // Resets buttons to default state
  };

  const handleCancelClick = () => {
    setEditingRowId(null);
  };

  return (
    <div className="space-y-4 max-w-[98%] mx-auto pb-10">
      <div className="flex flex-col w-full gap-4">
        
        {/* Header Section */}
        <div className="flex flex-row justify-between w-full px-2 items-center">
          <span className="text-xl font-bold">Farmer Cycle P&L</span>
          <span className="text-sm font-normal text-gray-500 select-none">
            Updated: {lastUpdated}
          </span>
        </div>
        
        {/* Action Bar */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <AnimatedIconButton 
              icon={SyncIcon} 
              title="Sync Database"
              animationClass="anim-spin-once"
              className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
              onClick={() => console.log("Syncing to Supabase...")}
            />
            
            {/* Updated top bar snippet: Retained Update button only */}
            <AnimatedIconButton 
              icon={UpdateIcon} 
              title="Update List"
              variant="secondary"
              className="bg-icnUpdateBtn hover:bg-icnUpdateHoverBtn hover:text-white"
              size="icon"
              animationClass="anim-pop"
              animationDuration={400}
              onClick={handleRefreshList}
              aria-label="Update"
            />
          </div>

          <Card className="w-full md:w-auto border-none shadow-none bg-transparent">
            <CardContent className="flex items-end gap-2 p-0">
              <div className="flex flex-col">
                <label htmlFor="pl-farmer" className="text-sm mb-1 font-medium">Search Farmer</label>
                <input 
                  type="text" 
                  id="pl-farmer" 
                  placeholder="Enter name..."
                  className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                />
              </div>
              <Button type="button" className="h-9 px-6 bg-primary text-primary-foreground hover:bg-primary/90">
                Search
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Table Section */}
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead colSpan={3}></TableHead>
                <TableHead colSpan={3} className="text-center border-x border-gray-300">Cycle</TableHead>
                <TableHead colSpan={5} className="text-center border-x border-gray-300">Costs by Category</TableHead>
                <TableHead colSpan={6} className="text-center border-x border-gray-300">Profit & Loss Calculation</TableHead>
                <TableHead colSpan={2}></TableHead>
              </TableRow>
              <TableRow className="whitespace-nowrap">
                <TableHead className="w-[50px]">Actions</TableHead>
                <TableHead>Cycle ID</TableHead>
                <TableHead>Farmer Name</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>Closing Date</TableHead>
                <TableHead>Duration (Days)</TableHead>
                <TableHead>Chicks</TableHead>
                <TableHead>Feed</TableHead>
                <TableHead>Medicine</TableHead>
                <TableHead>Supplies</TableHead>
                <TableHead>Farmer-Specific</TableHead>
                <TableHead>Total Investment</TableHead>
                <TableHead>Total Receivable</TableHead>
                <TableHead>Revenue Collected</TableHead>
                <TableHead>Paid to Farmer</TableHead>
                <TableHead>Net Profit & Loss</TableHead>
                <TableHead>Rolled Over Revenue</TableHead>
                <TableHead>Closing Mth Grp</TableHead>
                <TableHead className="text-right">Manage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row) => {
                const isEditing = editingRowId === row.id;

                return (
                  <TableRow key={row.id} className="whitespace-nowrap">
                    {/* Delete Action at Start */}
                    <TableCell>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => handleDeleteRow(row.id)}
                        title="Delete Row"
                      >
                        <RemoveIcon className="w-4 h-4" />
                      </Button>
                    </TableCell>
                    
                    <TableCell className="font-medium">{row.id}</TableCell>
                    <TableCell>{row.farmerName}</TableCell>
                    
                    {/* Editable: Start Date */}
                    <TableCell>
                      {isEditing ? (
                        <input
                          type="date"
                          value={editFormData.startDate || ""}
                          onChange={(e) => handleFormChange(e, "startDate")}
                          className="border rounded px-2 py-1 w-[130px]"
                        />
                      ) : (
                        row.startDate
                      )}
                    </TableCell>

                    {/* Editable: Closing Date */}
                    <TableCell>
                      {isEditing ? (
                        <input
                          type="date"
                          value={editFormData.closingDate || ""}
                          onChange={(e) => handleFormChange(e, "closingDate")}
                          className="border rounded px-2 py-1 w-[130px]"
                        />
                      ) : (
                        row.closingDate
                      )}
                    </TableCell>
                    
                    <TableCell>{row.duration}</TableCell>
                    <TableCell>৳ {row.chicks.toLocaleString()}</TableCell>
                    <TableCell>৳ {row.feed.toLocaleString()}</TableCell>
                    <TableCell>৳ {row.medicine.toLocaleString()}</TableCell>
                    <TableCell>৳ {row.supplies.toLocaleString()}</TableCell>
                    <TableCell>৳ {row.farmerSpecific.toLocaleString()}</TableCell>
                    <TableCell className="font-bold">৳ {row.totalInvestment.toLocaleString()}</TableCell>
                    <TableCell className="font-bold">৳ {row.totalReceivable.toLocaleString()}</TableCell>
                    
                    {/* Editable: Revenue Collected */}
                    <TableCell>
                      {isEditing ? (
                        <input
                          type="number"
                          value={editFormData.revenueCollected || ""}
                          onChange={(e) => handleFormChange(e, "revenueCollected")}
                          className="border rounded px-2 py-1 w-[100px]"
                        />
                      ) : (
                        `৳ ${row.revenueCollected.toLocaleString()}`
                      )}
                    </TableCell>

                    {/* Editable: Paid to Farmer */}
                    <TableCell>
                      {isEditing ? (
                        <input
                          type="number"
                          value={editFormData.paidToFarmer || ""}
                          onChange={(e) => handleFormChange(e, "paidToFarmer")}
                          className="border rounded px-2 py-1 w-[100px]"
                        />
                      ) : (
                        `৳ ${row.paidToFarmer.toLocaleString()}`
                      )}
                    </TableCell>
                    
                    <TableCell>৳ {row.netPL.toLocaleString()}</TableCell>
                    <TableCell>৳ {row.rolledOverRevenue.toLocaleString()}</TableCell>
                    <TableCell>{row.closingMonthGroup}</TableCell>
                    
                    {/* Row Management (Edit/Save) */}
                    <TableCell className="text-right">
                      {isEditing ? (
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" onClick={() => handleSaveClick(row.id)} className="bg-green-600 hover:bg-green-700 h-7 px-3">
                            Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={handleCancelClick} className="h-7 px-3">
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          onClick={() => handleEditClick(row)}
                          className="h-7 px-3"
                        >
                          <EditIcon className="w-3 h-3 mr-1" /> Edit
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={19} className="text-center h-24 text-gray-500">
                    No data available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

// - Deliver the complete code for `Farmer_pL.jsx`, ensuring it is fully operational, efficient, and structured for readability.  
// - Integrate data referencing from a `.csv` file, including a dummy dataset at the start of the code for initial testing purposes.  
// - Resolve all alignment issues in the layout to improve both readability and presentation consistency.  
// - Optimize the code for seamless integration with Supabase as the backend service.  
// - Add an "edit" button that, when clicked, converts the cells in the **Start Date**, **Closing Date**, **Revenue Collected**, and **Paid to Farmer** columns into editable input fields, enabling direct user input.  
// - Ensure that clicking the save button stores the updated data, while clicking the update button refreshes the displayed list.  
// - In the `<Update/save>` code snippet, retain only the update button and remove the save option, keeping the provided general position intact.  
// - Implement a delete button at the start of each row in the table, enabling deletion of the respective row.  
// - Ensure that clicking save commits the changes and restores the buttons to their default state.  
// keep overall position intact.