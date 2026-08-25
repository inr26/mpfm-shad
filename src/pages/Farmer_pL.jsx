import React, { useState, useEffect, useMemo } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  UpdateIcon,
  SearchIcon 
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
  CardFooter,
} from "@/components/ui/card";

// ==========================================
// DUMMY INITIAL DATA 
// Data mapped strictly for future Supabase integration referencing:
// "Accounts_Meher_Poultry_Feed_(2025-26) - Farmer Cycle P&L.csv"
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
    remarks: "Cycle completed on time.",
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
    remarks: "Minor feed shortage noted.",
  }
];

// ==========================================
// Farmer Cycle P&L Component
// ==========================================

export default function FarmerCycleP_L() {
  const [data, setData] = useState([]);
  const [draftData, setDraftData] = useState([]); // Holds mutable data during edit mode
  const [lastUpdated, setLastUpdated] = useState("");
  
  // States for toggles and UI
  const [isEditing, setIsEditing] = useState(false);
  const [searchParams, setSearchParams] = useState({ name: "", from: "", to: "" });
  const [activeSearch, setActiveSearch] = useState({ name: "", from: "", to: "" });

  // Simulate initial data fetch (To be replaced with Supabase GET request)
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // SUPABASE INTEGRATION POINT: const { data, error } = await supabase.from('farmer_pl').select('*');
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

  // Triggered by the isolated Update button to refresh the database list
  const handleRefreshList = async () => {
    console.log("Refreshing list from database...");
    await fetchData();
  };

  // --- Search Handling ---
  const handleSearchChange = (e, field) => {
    setSearchParams({ ...searchParams, [field]: e.target.value });
  };

  const applySearch = () => {
    setActiveSearch(searchParams);
  };

  // --- CRUD & Edit Mode Operations ---
  const toggleEditMode = async () => {
    if (isEditing) {
      // Save Mode: Commit draft data to main data state
      // SUPABASE INTEGRATION POINT: await supabase.from('farmer_pl').upsert(draftData);
      setData(draftData);
      console.log("Data saved:", draftData);
    } else {
      // Edit Mode: Clone current data into draft state for safe mutation
      setDraftData([...data]);
    }
    setIsEditing(!isEditing);
  };

  const handleDraftChange = (id, field, value) => {
    let parsedValue = value;
    // Strict numeric formatting for specific fields
    if (field === "revenueCollected" || field === "paidToFarmer") {
      parsedValue = value === "" ? "" : Number(value);
    }

    setDraftData((prev) => 
      prev.map((row) => 
        row.id === id ? { ...row, [field]: parsedValue } : row
      )
    );
  };

  const handleDeleteRow = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this row?");
    if (!confirmed) return;
    
    // Immediate removal from draft state during edit mode
    // SUPABASE INTEGRATION POINT: await supabase.from('farmer_pl').delete().eq('id', id);
    setDraftData((prev) => prev.filter((row) => row.id !== id));
  };

  // Derived state for table rendering
  const activeData = isEditing ? draftData : data;
  const filteredData = useMemo(() => {
    return activeData.filter((row) => {
      const matchName = row.farmerName.toLowerCase().includes(activeSearch.name.toLowerCase());
      const matchFrom = activeSearch.from ? new Date(row.startDate) >= new Date(activeSearch.from) : true;
      const matchTo = activeSearch.to ? new Date(row.startDate) <= new Date(activeSearch.to) : true;
      return matchName && matchFrom && matchTo;
    });
  }, [activeData, activeSearch]);


  return (
    // Strict Dark Theme Wrapper
    <div className="min-h-screen bg-[#09090b] text-gray-100 p-6 font-sans">
      <div className="space-y-6 max-w-[98%] mx-auto pb-10">
        
        {/* Top Header & Actions */}
        <div className="flex flex-col md:flex-row w-full items-start md:items-center justify-between gap-4">
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold text-white">Farmer Cycle P&L</h1>
            <span className="text-sm font-normal text-gray-400 select-none mt-1">
              Last Updated: {lastUpdated}
            </span>
          </div>
          
          <div className="flex items-center gap-3 bg-[#18181b] p-2 rounded-lg border border-gray-800">
            <AnimatedIconButton 
              icon={SyncIcon} 
              title="Sync Database"
              animationClass="anim-spin-once"
              className="bg-blue-600 hover:bg-blue-500 text-white"
              onClick={() => console.log("Syncing to Supabase...")}
            >
              Sync
            </AnimatedIconButton>

            {/* Isolated Update Button */}
            <AnimatedIconButton 
              icon={UpdateIcon} 
              title="Refresh List"
              variant="secondary"
              className="bg-indigo-600 hover:bg-indigo-500 text-white"
              animationClass="anim-pop"
              animationDuration={400}
              onClick={handleRefreshList}
            >
              Update
            </AnimatedIconButton>

            {/* Global Save/Edit Toggle */}
            <AnimatedIconButton 
              icon={isEditing ? SaveIcon : EditIcon} 
              title={isEditing ? "Save Changes" : "Edit Records"}
              variant="default"
              className={
                isEditing 
                  ? "bg-green-600 hover:bg-green-500 text-white" 
                  : "bg-amber-600 hover:bg-amber-500 text-white"
              }
              animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
              animationDuration={isEditing ? 300 : 400}
              onClick={toggleEditMode}
            >
              {isEditing ? "Save Data" : "Edit Data"}
            </AnimatedIconButton>
          </div>
        </div>

        {/* Search Panel */}
        <Card className="w-full bg-[#18181b] border-gray-800 shadow-md">
          <div className="flex flex-col md:flex-row items-end justify-between p-4 gap-4">
            <CardContent className="flex flex-wrap gap-6 p-0 items-end flex-grow">
              <div className="flex flex-col w-full md:w-auto">
                <label htmlFor="pl-name" className="text-sm text-gray-400 mb-1">Farmer Name</label>
                <input 
                  type="text" 
                  id="pl-name" 
                  placeholder="Search by name..."
                  className="px-3 py-2 rounded-md bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  value={searchParams.name}
                  onChange={(e) => handleSearchChange(e, 'name')}
                />
              </div>
              <div className="flex flex-col w-full md:w-auto">
                <label htmlFor="pl-from" className="text-sm text-gray-400 mb-1">From Date</label>
                <input 
                  type="date" 
                  id="pl-from" 
                  className="px-3 py-2 rounded-md bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]"
                  value={searchParams.from}
                  onChange={(e) => handleSearchChange(e, 'from')}
                />
              </div>
              <div className="flex flex-col w-full md:w-auto">
                <label htmlFor="pl-to" className="text-sm text-gray-400 mb-1">To Date</label>
                <input 
                  type="date" 
                  id="pl-to" 
                  className="px-3 py-2 rounded-md bg-[#27272a] border border-gray-700 text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]"
                  value={searchParams.to}
                  onChange={(e) => handleSearchChange(e, 'to')}
                />
              </div>
              <div className="p-0 flex-shrink-0">
                <AnimatedIconButton 
                  icon={SearchIcon} 
                  title="Apply Search"
                  variant="default"
                  className="bg-searchBtn hover:bg-searchHoverBtn text-black px-6 py-2"
                  // className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2"
                  animationClass="anim-pop"
                  animationDuration={300}
                  onClick={applySearch}
                />
              </div>
            </CardContent>       
          </div>
        </Card>

        {/* Data Table */}
        <div className="rounded-md border border-gray-800 overflow-x-auto bg-[#18181b]">
          <Table className="w-full text-sm whitespace-nowrap">
            <TableHeader className="bg-[#27272a] hover:bg-[#27272a]">
              {/* Category Groups Header */}
              <TableRow className="border-b border-gray-700">
                {isEditing && <TableHead className="w-[50px] border-r border-gray-700"></TableHead>}
                <TableHead colSpan={2} className="border-r border-gray-700 text-gray-400"></TableHead>
                <TableHead colSpan={3} className="text-center border-r border-gray-700 text-gray-300 font-semibold">Cycle Timeline</TableHead>
                <TableHead colSpan={5} className="text-center border-r border-gray-700 text-gray-300 font-semibold">Costs by Category</TableHead>
                <TableHead colSpan={6} className="text-center border-r border-gray-700 text-gray-300 font-semibold">Profit & Loss Calculation</TableHead>
                <TableHead colSpan={2} className="text-gray-400"></TableHead>
              </TableRow>
              
              {/* Individual Column Header */}
              <TableRow className="border-b border-gray-700">
                {isEditing && <TableHead className="text-red-400 w-[50px]">Act</TableHead>}
                <TableHead className="text-gray-300">Cycle ID</TableHead>
                <TableHead className="text-gray-300">Farmer Name</TableHead>
                <TableHead className="text-gray-300">Start Date</TableHead>
                <TableHead className="text-gray-300">Closing Date</TableHead>
                <TableHead className="text-gray-300">Duration (Days)</TableHead>
                <TableHead className="text-gray-300">Chicks</TableHead>
                <TableHead className="text-gray-300">Feed</TableHead>
                <TableHead className="text-gray-300">Medicine</TableHead>
                <TableHead className="text-gray-300">Supplies</TableHead>
                <TableHead className="text-gray-300">Farmer-Specific</TableHead>
                <TableHead className="text-gray-300">Total Investment</TableHead>
                <TableHead className="text-gray-300">Total Receivable</TableHead>
                <TableHead className="text-gray-300 bg-blue-900/20">Revenue Collected</TableHead>
                <TableHead className="text-gray-300 bg-blue-900/20">Paid to Farmer</TableHead>
                <TableHead className="text-gray-300">Net Profit/Loss</TableHead>
                <TableHead className="text-gray-300">Rolled Over Rev.</TableHead>
                <TableHead className="text-gray-300">Closing Mth Grp</TableHead>
                <TableHead className="text-gray-300">Remarks</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((row) => (
                  <TableRow key={row.id} className="border-b border-gray-800 hover:bg-[#27272a]/50 transition-colors">
                    
                    {/* Delete Column (Edit Mode Only) */}
                    {isEditing && (
                      <TableCell className="w-[50px]">
                        <AnimatedIconButton
                          icon={RemoveIcon}
                          title="Remove Row"
                          variant="destructive"
                          className="!bg-red-600 hover:!bg-red-500 text-white w-8 h-8 p-0 flex items-center justify-center rounded-md"
                          size="icon"
                          animationClass="anim-shake"
                          animationDuration={300}
                          onClick={() => handleDeleteRow(row.id)}
                        />
                      </TableCell>
                    )}

                    {/* Standard Display Fields */}
                    <TableCell className="font-medium text-gray-300">{row.id}</TableCell>
                    <TableCell>{row.farmerName}</TableCell>

                    {/* Editable Fields */}
                    <TableCell>
                      {isEditing ? (
                        <input 
                          type="date" 
                          value={row.startDate}
                          onChange={(e) => handleDraftChange(row.id, 'startDate', e.target.value)}
                          className="w-[130px] px-2 py-1 bg-[#09090b] border border-gray-600 rounded text-sm focus:border-blue-500 [color-scheme:dark]"
                        />
                      ) : row.startDate}
                    </TableCell>

                    <TableCell>
                      {isEditing ? (
                        <input 
                          type="date" 
                          value={row.closingDate}
                          onChange={(e) => handleDraftChange(row.id, 'closingDate', e.target.value)}
                          className="w-[130px] px-2 py-1 bg-[#09090b] border border-gray-600 rounded text-sm focus:border-blue-500 [color-scheme:dark]"
                        />
                      ) : row.closingDate}
                    </TableCell>

                    {/* Standard Display Fields */}
                    <TableCell className="text-center">{row.duration}</TableCell>
                    <TableCell>{row.chicks}</TableCell>
                    <TableCell>{row.feed}</TableCell>
                    <TableCell>{row.medicine}</TableCell>
                    <TableCell>{row.supplies}</TableCell>
                    <TableCell>{row.farmerSpecific}</TableCell>
                    <TableCell>{row.totalInvestment}</TableCell>
                    <TableCell>{row.totalReceivable}</TableCell>

                    {/* Editable Numeric Fields */}
                    <TableCell className={isEditing ? "" : "bg-blue-900/10 text-green-400 font-semibold"}>
                      {isEditing ? (
                        <input 
                          type="number" 
                          value={row.revenueCollected}
                          onChange={(e) => handleDraftChange(row.id, 'revenueCollected', e.target.value)}
                          className="w-[110px] px-2 py-1 bg-[#09090b] border border-gray-600 rounded text-sm focus:border-blue-500"
                        />
                      ) : row.revenueCollected}
                    </TableCell>

                    <TableCell className={isEditing ? "" : "bg-blue-900/10 text-orange-400 font-semibold"}>
                      {isEditing ? (
                        <input 
                          type="number" 
                          value={row.paidToFarmer}
                          onChange={(e) => handleDraftChange(row.id, 'paidToFarmer', e.target.value)}
                          className="w-[110px] px-2 py-1 bg-[#09090b] border border-gray-600 rounded text-sm focus:border-blue-500"
                        />
                      ) : row.paidToFarmer}
                    </TableCell>

                    {/* Standard Display Fields */}
                    <TableCell className={row.netPL >= 0 ? "text-green-500" : "text-red-500"}>
                      {row.netPL}
                    </TableCell>
                    <TableCell>{row.rolledOverRevenue}</TableCell>
                    <TableCell>{row.closingMonthGroup}</TableCell>

                    {/* Editable Text Field */}
                    <TableCell>
                      {isEditing ? (
                        <input 
                          type="text" 
                          value={row.remarks || ""}
                          placeholder="Add remark..."
                          onChange={(e) => handleDraftChange(row.id, 'remarks', e.target.value)}
                          className="w-[180px] px-2 py-1 bg-[#09090b] border border-gray-600 rounded text-sm focus:border-blue-500"
                        />
                      ) : <span className="text-gray-400 italic">{row.remarks}</span>}
                    </TableCell>

                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={isEditing ? 19 : 18} className="text-center py-8 text-gray-500">
                    No cycle records found.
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