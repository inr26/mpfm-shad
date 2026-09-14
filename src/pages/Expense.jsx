import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase"; 

import { 
  SyncIcon, 
  AddIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  SearchIcon 
} from "../components/layout/Icons";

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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";

import { Card } from "@/components/ui/card";

export default function Expense() {
    const [lastUpdated, setLastUpdated] = useState("dd-mmm-yyyy");
    
    const getTodayDate = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    const handleUpdateDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = today.toLocaleString('en-US', { month: 'short' });
        const year = today.getFullYear();
        setLastUpdated(`${day}-${month}-${year}`);
    };

    // Component States
    const [expenses, setExpenses] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editedExpenses, setEditedExpenses] = useState([]);
    
    // Sort State
    const [dateSortOrder, setDateSortOrder] = useState('desc');

    // Master Dropdown States
    const [categories, setCategories] = useState([]);
    const [farmersList, setFarmersList] = useState([]); // Objects containing { id, name }

    // Search & Filter States
    const [searchCategory, setSearchCategory] = useState("");
    const [searchFarmer, setSearchFarmer] = useState("");
    const [searchFromDate, setSearchFromDate] = useState("");
    const [searchToDate, setSearchToDate] = useState("");

    // Modal Form State
    const [newExpense, setNewExpense] = useState({
        date: getTodayDate(),
        category: "",
        farmerName: "",
        description: "",
        amount: "",
        remarks: ""
    });

    // 1. Fetch Dropdown Options (Farmers & Categories)
    const fetchMasterOptions = async () => {
        try {
            // Fetch Farmers from database
            const { data: farmerData, error: farmerErr } = await supabase
                .from('farmers')
                .select('id, name')
                .order('name', { ascending: true });
            
            if (farmerErr) throw farmerErr;
            if (farmerData) setFarmersList(farmerData);

            // Fetch Expense Categories from dropdown_options
            const { data: catData, error: catErr } = await supabase
                .from('dropdown_options')
                .select('dropdown_value')
                .eq('dropdown_category', 'Expense Category');

            if (!catErr && catData && catData.length > 0) {
                setCategories(catData.map(c => c.dropdown_value));
            } else {
                // Default fallback categories
                setCategories(["Rent", "Utilities", "Wages", "Transport", "Miscellaneous", "Farmer-Specific", "Advance"]);
            }
        } catch (error) {
            console.error("Error loading master options:", error.message);
        }
    };

    // 2. Fetch and Filter Expenses from Supabase View
    const fetchExpenses = async () => {
        try {
            let query = supabase
                .from('view_expenses_detail')
                .select('*')
                .order('date', { ascending: false });

            if (searchCategory) {
                query = query.eq('category', searchCategory);
            }
            if (searchFarmer) {
                query = query.ilike('farmer_name', `%${searchFarmer}%`);
            }
            if (searchFromDate) {
                query = query.gte('date', searchFromDate);
            }
            if (searchToDate) {
                query = query.lte('date', searchToDate);
            }

            const { data, error } = await query;
            if (error) throw error;
            
            if (data) {
                // Format mapped properties
                const formatted = data.map(item => ({
                    id: item.id,
                    date: item.date,
                    category: item.category,
                    farmerId: item.farmer_id,
                    farmerName: item.farmer_name || "",
                    description: item.description || "",
                    amount: item.amount,
                    remarks: item.remarks || ""
                }));
                setExpenses(formatted);
            }

            handleUpdateDate();
        } catch (error) {
            console.error('Error fetching expenses:', error.message);
        }
    };

    useEffect(() => {
        fetchMasterOptions();
        fetchExpenses();
    }, []);

    // Helper: Map farmer name string to farmer_id UUID
    const getFarmerIdByName = (name) => {
        if (!name) return null;
        const match = farmersList.find(f => f.name.trim().toLowerCase() === name.trim().toLowerCase());
        return match ? match.id : null;
    };

    // Sync Action
    const handleSync = (e) => {
        const btn = e.currentTarget;
        btn.classList.add('running');
        setTimeout(() => btn.classList.remove('running'), 1200);
        fetchMasterOptions();
        fetchExpenses();
    };

    // Modal Input Handlers
    const handleModalInputChange = (e) => {
        const { name, value } = e.target;
        setNewExpense(prev => ({ ...prev, [name]: value }));
    };

    // Create New Expense
    const handleSaveNewExpense = async (e) => {
        e.preventDefault();
        
        const farmerId = getFarmerIdByName(newExpense.farmerName);

        const payload = {
            date: newExpense.date,
            category: newExpense.category,
            farmer_id: farmerId,
            description: newExpense.description,
            amount: parseFloat(newExpense.amount) || 0,
            remarks: newExpense.remarks
        };

        try {
            const { error } = await supabase.from('expenses').insert([payload]);
            if (error) throw error;
            
            await fetchExpenses();
            setNewExpense({ date: getTodayDate(), category: "", farmerName: "", description: "", amount: "", remarks: "" });
            setIsModalOpen(false);
        } catch (error) {
            console.error("Error inserting new expense:", error.message);
        }
    };

    // Toggle Edit / Save Mode
    const toggleEditMode = async () => {
        if (isEditing) {
            setIsSaving(true);
            try {
                // Upsert/Update edited rows back to the expenses base table
                const updates = editedExpenses.map(item => ({
                    id: item.id,
                    date: item.date,
                    category: item.category,
                    farmer_id: getFarmerIdByName(item.farmerName),
                    description: item.description,
                    amount: parseFloat(item.amount) || 0,
                    remarks: item.remarks
                }));

                const { error } = await supabase.from('expenses').upsert(updates);
                if (error) throw error;

                await fetchExpenses();
            } catch (err) {
                console.error("Supabase update failed:", err.message);
            } finally {
                setIsSaving(false);
            }
        } else {
            setEditedExpenses([...expenses]);
        }
        setIsEditing(!isEditing);
    };

    const handleRowChange = (id, field, value) => {
        setEditedExpenses(prev => prev.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
    };

    // Delete Row
    const handleDelete = async (id) => {
        try {
            const { error } = await supabase.from('expenses').delete().eq('id', id);
            if (error) throw error;

            setEditedExpenses(prev => prev.filter(exp => exp.id !== id));
            setExpenses(prev => prev.filter(exp => exp.id !== id));
        } catch (error) {
            console.error("Failed to delete expense:", error.message);
        }
    };

    const formatDateToDisplay = (isoDateStr) => {
        if (!isoDateStr) return "";
        if (isoDateStr.includes("/")) return isoDateStr;
        const [yyyy, mm, dd] = isoDateStr.split("-");
        return `${dd}/${mm}/${yyyy}`;
    };

    const formatDateToISO = (displayDateStr) => {
        if (!displayDateStr) return "";
        if (displayDateStr.includes("-")) return displayDateStr;
        const [dd, mm, yyyy] = displayDateStr.split("/");
        return `${yyyy}-${mm}-${dd}`;
    };
    
    // Sort logic prior to render
    const dataToRender = isEditing ? editedExpenses : expenses;
    const sortedData = [...dataToRender].sort((a, b) => {
        const dateA = new Date(a.date || 0).getTime() || 0;
        const dateB = new Date(b.date || 0).getTime() || 0;
        return dateSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    return (
        <div className="space-y-4 max-w-[98%] mx-auto">
            <div className="flex flex-col w-full items-center justify-between gap-4">
                <div className="flex justify-between items-center w-full px-2">
                    <div className="flex flex-col text-xl font-bold text-foreground">
                        <span>Operational Expenses</span>
                        <span className="text-sm font-normal text-gray-500 select-none">
                            Updated: {lastUpdated}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <AnimatedIconButton 
                            icon={SyncIcon} 
                            title="Sync Database"
                            animationClass="anim-spin-once"
                            className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                            onClick={handleSync}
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

                        <AnimatedIconButton 
                            icon={isEditing ? SaveIcon : EditIcon} 
                            title={isEditing ? 'Save' : 'Edit'}
                            variant="default"
                            disabled={isSaving}
                            className={isEditing ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"}
                            animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
                            animationDuration={isEditing ? 300 : 400}
                            onClick={toggleEditMode}
                        />
                    </div>
                </div>

                {/* Filter / Search Bar */}
                <Card className="w-full p-2">
                    <div className="grid grid-cols-2 md:flex md:flex-row gap-4 items-end w-full">
                        {/* Category Dropdown Filter */}
                        <div className="flex flex-col flex-1 w-full">
                            <label htmlFor="search-category" className="text-sm font-medium text-gray-600 mb-1">Category</label>
                            <input 
                                id="search-category"
                                list="filter-category-options"
                                className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full"
                                value={searchCategory}
                                onChange={(e) => setSearchCategory(e.target.value)}
                                placeholder="All Categories"
                            />
                            <datalist id="filter-category-options">
                                {categories.map((cat, index) => (
                                    <option key={index} value={cat} />
                                ))}
                            </datalist>
                        </div>
                        
                        {/* Farmer Dropdown Filter */}
                        <div className="flex flex-col flex-1 w-full">
                            <label htmlFor="search-farmer" className="text-sm font-medium text-gray-600 mb-1">Farmer</label>
                            <input 
                                id="search-farmer"
                                list="filter-farmer-options"
                                className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full"
                                value={searchFarmer}
                                onChange={(e) => setSearchFarmer(e.target.value)}
                                placeholder="All Farmers"
                            />
                            <datalist id="filter-farmer-options">
                                {farmersList.map((farmer) => (
                                    <option key={farmer.id} value={farmer.name} />
                                ))}
                            </datalist>
                        </div>
                        
                        <div className="flex flex-col flex-1 w-full">
                            <label htmlFor="search-from" className="text-sm font-medium text-gray-600 mb-1">From</label>
                            <input 
                                id="search-from"
                                className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full" 
                                type="date" 
                                value={searchFromDate} 
                                onChange={(e) => setSearchFromDate(e.target.value)} 
                            />
                        </div>
                        
                        <div className="flex flex-col flex-1 w-full">
                            <label htmlFor="search-to" className="text-sm font-medium text-gray-600 mb-1">To</label>
                            <input 
                                id="search-to"
                                className="border rounded-md h-7 px-1 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full" 
                                type="date" 
                                value={searchToDate} 
                                onChange={(e) => setSearchToDate(e.target.value)} 
                            />
                        </div>
                        
                        <div className="col-span-2 md:col-span-1 md:w-auto mt-2 md:mt-0 flex">
                            <AnimatedIconButton 
                                icon={SearchIcon} 
                                title="Search"
                                variant="default"
                                className="bg-searchBtn hover:bg-searchHoverBtn text-black px-6 py-2"                                
                                size="icon"
                                animationClass="anim-pop"
                                animationDuration={300}
                                onClick={fetchExpenses}
                                aria-label="Search"
                            />                            
                        </div>
                    </div>
                </Card>
            </div>
            
            {/* Expense Data Table */}
            <div className="mt-4 overflow-x-auto rounded-md">
                <Table className="expense-table table-body">
                    <TableHeader className="bg-muted">
                        <TableRow>
                            {isEditing && <TableHead style={{ width: '50px' }}>Action</TableHead>}
                            <TableHead 
                                onClick={() => setDateSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} 
                                className="cursor-pointer hover:bg-muted/80 select-none"
                            >
                                Date {dateSortOrder === 'asc' ? '↑' : '↓'}
                            </TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Farmer (if specific)</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead>Remarks</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={isEditing ? 7 : 6} className="text-center py-8 text-gray-500">
                                    No expenses found matching the selected filters.
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedData.map((row) => (
                                <TableRow key={row.id}>
                                    {isEditing && (
                                        <TableCell style={{ textAlign: 'center' }}>
                                            <AnimatedIconButton
                                                icon={RemoveIcon}
                                                title="Remove Entry"
                                                variant="secondary"
                                                className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
                                                animationClass="anim-shake"
                                                animationDuration={300}
                                                onClick={() => handleDelete(row.id)}
                                            />
                                        </TableCell>
                                    )}
                                    <TableCell>
                                        {isEditing ? (
                                            <input 
                                                type="date" 
                                                className="w-full bg-transparent border-b focus:border-border hover:border-border/50 focus:outline-none px-1 py-0.5 transition-colors"
                                                value={formatDateToISO(row.date)} 
                                                onChange={(e) => handleRowChange(row.id, 'date', e.target.value)} 
                                            />
                                        ) : (
                                            formatDateToDisplay(row.date)
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {isEditing ? (
                                            <input 
                                                type="text" 
                                                list="filter-category-options"
                                                className="w-full bg-transparent border-b focus:border-border hover:border-border/50 focus:outline-none px-1 py-0.5 transition-colors" 
                                                value={row.category} 
                                                onChange={(e) => handleRowChange(row.id, 'category', e.target.value)} 
                                            />
                                        ) : row.category}
                                    </TableCell>
                                    <TableCell>
                                        {isEditing ? (
                                            <input 
                                                type="text" 
                                                list="filter-farmer-options"
                                                className="w-full bg-transparent border-b focus:border-border hover:border-border/50 focus:outline-none px-1 py-0.5 transition-colors" 
                                                value={row.farmerName} 
                                                onChange={(e) => handleRowChange(row.id, 'farmerName', e.target.value)} 
                                            />
                                        ) : row.farmerName}
                                    </TableCell>
                                    <TableCell>
                                        {isEditing ? (
                                            <input 
                                                type="text" 
                                                className="w-full bg-transparent border-b focus:border-border hover:border-border/50 focus:outline-none px-1 py-0.5 transition-colors" 
                                                value={row.description} 
                                                onChange={(e) => handleRowChange(row.id, 'description', e.target.value)} 
                                            />
                                        ) : row.description}
                                    </TableCell>
                                    <TableCell className="text-right font-medium">
                                        {isEditing ? (
                                            <input 
                                                type="number" 
                                                className="w-full text-right bg-transparent border-b focus:border-border hover:border-border/50 focus:outline-none px-1 py-0.5 transition-colors" 
                                                value={row.amount} 
                                                onChange={(e) => handleRowChange(row.id, 'amount', e.target.value)} 
                                            />
                                        ) : `৳${row.amount}`}
                                    </TableCell>
                                    <TableCell>
                                        {isEditing ? (
                                            <input 
                                                type="text" 
                                                className="w-full bg-transparent border-b focus:border-border hover:border-border/50 focus:outline-none px-1 py-0.5 transition-colors" 
                                                value={row.remarks} 
                                                onChange={(e) => handleRowChange(row.id, 'remarks', e.target.value)} 
                                            />
                                        ) : row.remarks}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
            
            {/* Modal Dialog */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent>
                    <form onSubmit={handleSaveNewExpense}>
                        <DialogHeader>
                            <DialogTitle>Add New Expense</DialogTitle>
                        </DialogHeader>
                        <DialogDescription className="flex flex-col gap-4 py-4 text-foreground">
                            <label className="flex gap-1">Date<span className="text-red-600">*</span></label>
                            <input 
                                type="date" 
                                name="date" 
                                className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                                value={newExpense.date} 
                                onChange={handleModalInputChange} 
                                required
                            />

                            <label className="flex gap-1">Expense Category<span className="text-red-600">*</span></label>
                            <input 
                                type="text" 
                                name="category" 
                                list="category-options" 
                                className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                                placeholder="Expense Category" 
                                value={newExpense.category} 
                                onChange={handleModalInputChange} 
                                autoComplete="off"
                                required
                            />
                            <datalist id="category-options">
                                {categories.map((category, index) => (
                                    <option key={index} value={category} />
                                ))}
                            </datalist>


                            <label className="flex gap-1">Farmer's Name<span className="text-red-600">*</span></label>
                            <input 
                                type="text" 
                                name="farmerName" 
                                list="farmer-options" 
                                className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                                placeholder="Farmer's Name (if applicable)" 
                                value={newExpense.farmerName} 
                                onChange={handleModalInputChange} 
                                autoComplete="off"
                            />
                            <datalist id="farmer-options">
                                {farmersList.map((farmer) => (
                                    <option key={farmer.id} value={farmer.name} />
                                ))}
                            </datalist>

                            <div className="flex flex-col gap-1">
                                <label className="flex gap-1">Expense Details<span className="text-red-600">*</span></label>
                                <input 
                                    type="text" 
                                    name="description" 
                                    className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                                    placeholder="Expense Description" 
                                    value={newExpense.description} 
                                    onChange={handleModalInputChange} 
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="flex gap-1">Amount (৳)<span className="text-red-600">*</span></label>
                                <input 
                                    type="number" 
                                    name="amount" 
                                    className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                                    placeholder="Expense Amount (৳)" 
                                    value={newExpense.amount} 
                                    onChange={handleModalInputChange} 
                                    required
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="flex gap-1">Remarks</label>
                                <input 
                                    type="text" 
                                    name="remarks" 
                                    className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                                    placeholder="Remarks" 
                                    value={newExpense.remarks} 
                                    onChange={handleModalInputChange} 
                            />
                            </div>
                        </DialogDescription>
                        <DialogFooter className="flex flex-row justify-end gap-2">
                            <Button 
                                type="button" 
                                onClick={() => setIsModalOpen(false)}
                                variant="default"
                                className="bg-cancelBtn hover:bg-cancelHoverBtn text-white border-0"
                            >
                                Cancel
                            </Button>
                            <Button 
                                type="submit" 
                                className="bg-okBtn hover:bg-okHoverBtn text-white"
                            >
                                Save Expense
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}