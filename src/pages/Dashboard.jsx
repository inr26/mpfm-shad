import React, { useState, useEffect, useMemo, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter 
} from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, BarChart, Bar 
} from "recharts";
import { 
  TrendingUp, CreditCard, DollarSign, Users, Package, Activity,
  Trophy, AlertTriangle, ChevronRight, Plus, ShoppingCart,
  ArrowUpRight, ArrowDownRight, CalendarDays, ShoppingBag,
  Percent, Receipt, BarChart3, ArrowRight, Wallet, RotateCcw
} from "lucide-react";
import { DashboardIcon } from "@/components/layout/SvgIcons";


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
  ChevronDownIcon,
  PaymentIcon,
  CollectPaymentIcon
} from "../components/layout/Icons";

// ==========================================
// 1. UTILITY FUNCTIONS (Outside Component)
// ==========================================

const formatCurrency = (val, options = {}) => {
  if (val === null || val === undefined || val === "") return "—";
  const { showSign = false, compact = false } = options;
  
  const num = Number(val);
  const prefix = num < 0 ? "-" : (showSign && num > 0 ? "+" : "");
  const absVal = Math.abs(num);
  
  let formatted;
  if (compact && absVal >= 100000) {
    if (absVal >= 10000000) {
      formatted = `${(absVal / 10000000).toFixed(2)}Cr`;
    } else {
      formatted = `${(absVal / 100000).toFixed(2)}L`;
    }
  } else {
    formatted = absVal.toLocaleString("en-US", { 
      minimumFractionDigits: 0, 
      maximumFractionDigits: 0 
    });
  }
  
  return `${prefix}৳${formatted}`;
};

const formatNumber = (val) => {
  if (val === null || val === undefined) return "—";
  return Number(val).toLocaleString("en-US");
};

const formatPercent = (val, digits = 1) => {
  if (val === null || val === undefined) return "—";
  return `${Number(val).toFixed(digits)}%`;
};

const formatDateTime = (date) => {
  const d = date || new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-US', { month: 'short' });
  const time = d.toLocaleTimeString('en-US', { 
    hour: '2-digit', minute: '2-digit', hour12: true 
  });
  return `${day}-${month}-${d.getFullYear()} ${time}`;
};

const getMonthYearKey = (date) => {
  return date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
};

// ==========================================
// 2. DATE RANGE CONFIGURATION
// ==========================================

const DATE_RANGES = [
  { id: 'this_month', label: 'This Month' },
  { id: 'last_6_months', label: 'Last 6 Months' },
  { id: 'this_year', label: 'This Year' },
  { id: 'all_time', label: 'All Time' },
];

const getDateRangeBounds = (rangeId) => {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  let start = new Date();
  
  switch (rangeId) {
    case 'this_month':
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      break;
    case 'last_6_months':
      start = new Date(now.getFullYear(), now.getMonth() - 5, 1, 0, 0, 0);
      break;
    case 'this_year':
      start = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
      break;
    case 'all_time':
      start = new Date(2000, 0, 1);
      break;
    default:
      start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  }
  
  const duration = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - duration);
  
  return { 
    current: { start: start.toISOString(), end: end.toISOString() },
    previous: { start: prevStart.toISOString(), end: prevEnd.toISOString() }
  };
};

// ==========================================
// 3. CUSTOM HOOK: useDashboardData
// ==========================================

const useDashboardData = (dateRange) => {
  const [kpis, setKpis] = useState({ 
    revenue: 0, purchases: 0, generalExpenses: 0, totalExpenses: 0, netProfit: 0, receivables: 0, payables: 0,
    prevRevenue: 0, prevPurchases: 0, prevGeneralExpenses: 0, prevTotalExpenses: 0, prevNetProfit: 0 
  });
  const [metrics, setMetrics] = useState({
    activeFarmers: 0,
    totalFarmers: 0,
    totalSalesInvoices: 0,
    totalPurchaseInvoices: 0,
    avgOrderValue: 0,
    grossMargin: 0,
    profitMargin: 0,
  });
  const [trendData, setTrendData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [topFarmers, setTopFarmers] = useState([]);
  const [topSellingItems, setTopSellingItems] = useState([]);
  const [inventoryAlerts, setInventoryAlerts] = useState([]);
  const [topCustomerReturns, setTopCustomerReturns] = useState([]);
  const [topShopReturns, setTopShopReturns] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const calculateKpis = (salesData, vendorData, expenseData, vendorPaymentsData) => {
    let rev = 0, purch = 0, genExp = 0, rec = 0, pay = 0;
    
    salesData?.forEach(s => {
      rev += Number(s.grand_total || 0);
      rec += Number(s.balance_owed || 0);
    });
    
    vendorData?.forEach(v => {
      purch += Number(v.grand_total || 0);
      // Calculate payables using grand_total minus amount_paid on the invoice
      pay += Number(v.grand_total || 0) - Number(v.amount_paid || 0);
    });

    // Subtract additional payments made via vendor_payments
    vendorPaymentsData?.forEach(vp => {
      pay -= Number(vp.paid_amount || 0);
    });

    expenseData?.forEach(e => {
      genExp += Number(e.amount || 0);
    });

    const totalExp = purch + genExp;

    return { 
      revenue: rev, 
      purchases: purch, 
      generalExpenses: genExp,
      totalExpenses: totalExp,
      netProfit: rev - totalExp, 
      receivables: rec, 
      payables: pay 
    };
  };

  const calculateTrends = (salesData, vendorData, expenseData, rangeId) => {
    const bounds = getDateRangeBounds(rangeId);
    const monthCount = rangeId === 'this_month' ? 0 : 
                       rangeId === 'this_year' ? 11 : 5;
    
    const tData = {};
    for (let i = monthCount; i >= 0; i--) {
      const d = new Date(bounds.current.end);
      d.setMonth(d.getMonth() - i);
      const key = getMonthYearKey(d);
      tData[key] = { month: key, revenue: 0, expense: 0 };
    }

    salesData?.forEach(s => {
      const d = new Date(s.date);
      const m = getMonthYearKey(d);
      if (tData[m]) tData[m].revenue += Number(s.grand_total || 0);
    });

    vendorData?.forEach(v => {
      const d = new Date(v.date);
      const m = getMonthYearKey(d);
      if (tData[m]) tData[m].expense += Number(v.grand_total || 0);
    });

    expenseData?.forEach(e => {
      const d = new Date(e.date);
      const m = getMonthYearKey(d);
      if (tData[m]) tData[m].expense += Number(e.amount || 0);
    });

    return Object.values(tData);
  };

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    const bounds = getDateRangeBounds(dateRange);
    const { start, end } = bounds.current;
    const { start: prevStart, end: prevEnd } = bounds.previous;

    try {
      // Parallel fetch for CURRENT period including returns tables/views
      const currentPromises = [
        supabase
          .from('sales_invoices')
          .select('date, grand_total, balance_owed, farmers(name, contact, id)')
          .gte('date', start)
          .lte('date', end),
        supabase
          .from('vendor_invoices')
          .select('date, grand_total, balance_owed, amount_paid')
          .gte('date', start)
          .lte('date', end),
        supabase
          .from('expenses')
          .select('date, amount')
          .gte('date', start)
          .lte('date', end),
        supabase
          .from('view_sales_ledger')
          .select('item_name, Category, Quantity, "Sub-Total", date')
          .gte('date', start)
          .lte('date', end),
        supabase
          .from('view_inventory_summary')
          .select('item_name, category, closing_stock, reorder_level, status, id')
          .in('status', ['Low', 'Out'])
          .order('closing_stock', { ascending: true })
          .limit(5),
        supabase
          .from('farmers')
          .select('id', { count: 'exact', head: true }),
        supabase
          .from('view_farmer_returns_detail')
          .select('"ProductName", "ReturnedQuantity", "Date"')
          .gte('Date', start)
          .lte('Date', end),
        supabase
          .from('view_vendor_returns_detail')
          .select('"ProductName", "ReturnedQuantity", "Date"')
          .gte('Date', start)
          .lte('Date', end),
        supabase
          .from('vendor_payments')
          .select('date, paid_amount')
          .gte('date', start)
          .lte('date', end),
      ];

      // Parallel fetch for PREVIOUS period (trend indicators)
      const prevPromises = [
        supabase
          .from('sales_invoices')
          .select('grand_total')
          .gte('date', prevStart)
          .lte('date', prevEnd),
        supabase
          .from('vendor_invoices')
          .select('grand_total, amount_paid')
          .gte('date', prevStart)
          .lte('date', prevEnd),
        supabase
          .from('expenses')
          .select('amount')
          .gte('date', prevStart)
          .lte('date', prevEnd),
        supabase
          .from('vendor_payments')
          .select('paid_amount')
          .gte('date', prevStart)
          .lte('date', prevEnd),
      ];

      const [
        [salesRes, vendorRes, expenseRes, ledgerRes, invRes, farmersRes, farmerReturnsRes, vendorReturnsRes, vendorPaymentsRes],
        [prevSalesRes, prevVendorRes, prevExpenseRes, prevVendorPaymentsRes]
      ] = await Promise.all([
        Promise.all(currentPromises),
        Promise.all(prevPromises)
      ]);

      if (salesRes.error) throw new Error(`Sales: ${salesRes.error.message}`);
      if (vendorRes.error) throw new Error(`Vendor: ${vendorRes.error.message}`);
      if (expenseRes.error) console.warn('General Expenses fetch warning:', expenseRes.error);
      if (vendorPaymentsRes.error) console.warn('Vendor Payments fetch warning:', vendorPaymentsRes.error);
      if (ledgerRes.error) console.warn('Ledger fetch warning:', ledgerRes.error);
      if (invRes.error) console.warn('Inventory fetch warning:', invRes.error);
      if (farmersRes.error) console.warn('Farmers count warning:', farmersRes.error);
      if (farmerReturnsRes.error) console.warn('Farmer returns fetch warning:', farmerReturnsRes.error);
      if (vendorReturnsRes.error) console.warn('Vendor returns fetch warning:', vendorReturnsRes.error);

      // Calculate Current KPIs
      const currentKpis = calculateKpis(salesRes.data, vendorRes.data, expenseRes.data || [], vendorPaymentsRes.data || []);
      const prevKpis = calculateKpis(prevSalesRes.data, prevVendorRes.data, prevExpenseRes.data || [], prevVendorPaymentsRes.data || []);

      setKpis({
        ...currentKpis,
        prevRevenue: prevKpis.revenue,
        prevPurchases: prevKpis.purchases,
        prevGeneralExpenses: prevKpis.generalExpenses,
        prevTotalExpenses: prevKpis.totalExpenses,
        prevNetProfit: prevKpis.netProfit,
      });

      // Calculate Operational Metrics
      const activeFarmerIds = new Set();
      salesRes.data?.forEach(s => {
        if (s.farmers?.id) activeFarmerIds.add(s.farmers.id);
      });

      const totalSalesInv = salesRes.data?.length || 0;
      const totalPurchInv = vendorRes.data?.length || 0;
      const aov = totalSalesInv > 0 ? currentKpis.revenue / totalSalesInv : 0;
      
      const grossMargin = currentKpis.revenue > 0 
        ? ((currentKpis.revenue - currentKpis.purchases) / currentKpis.revenue) * 100 
        : 0;
      
      const profitMargin = currentKpis.revenue > 0
        ? (currentKpis.netProfit / currentKpis.revenue) * 100
        : 0;

      setMetrics({
        activeFarmers: activeFarmerIds.size,
        totalFarmers: farmersRes.count || 0,
        totalSalesInvoices: totalSalesInv,
        totalPurchaseInvoices: totalPurchInv,
        avgOrderValue: aov,
        grossMargin: grossMargin,
        profitMargin: profitMargin,
      });

      // Calculate Trends
      setTrendData(calculateTrends(salesRes.data, vendorRes.data, expenseRes.data || [], dateRange));

      // Top Farmers
      const fMap = {};
      salesRes.data?.forEach(s => {
        if (s.farmers) {
          const key = s.farmers.id || s.farmers.name;
          if (!fMap[key]) {
            fMap[key] = { 
              name: s.farmers.name, 
              phone: s.farmers.contact || 'N/A', 
              revenue: 0,
              id: s.farmers.id
            };
          }
          fMap[key].revenue += Number(s.grand_total || 0);
        }
      });
      setTopFarmers(Object.values(fMap).sort((a, b) => b.revenue - a.revenue).slice(0, 5));

      // Category Data & Top Selling Items
      if (ledgerRes.data) {
        const catMap = {};
        const itemMap = {};
        
        ledgerRes.data.forEach(item => {
          const cat = item.Category || 'Others';
          catMap[cat] = (catMap[cat] || 0) + Number(item['Sub-Total'] || 0);

          if (item.item_name) {
            const key = `${item.item_name}|${item.Category || 'Others'}`;
            if (!itemMap[key]) {
              itemMap[key] = {
                item_name: item.item_name,
                category: item.Category || 'Others',
                total_qty: 0,
                total_value: 0
              };
            }
            itemMap[key].total_qty += Number(item.Quantity || 1);
            itemMap[key].total_value += Number(item['Sub-Total'] || 0);
          }
        });

        setCategoryData(Object.keys(catMap).map(name => ({
          name,
          value: catMap[name],
          color: categoryChartConfig[name]?.color || categoryChartConfig.Others.color
        })));

        setTopSellingItems(
          Object.values(itemMap)
            .sort((a, b) => b.total_value - a.total_value)
            .slice(0, 5)
        );
      }

      // Inventory Alerts
      if (invRes.data) {
        setInventoryAlerts(invRes.data);
      }

      // Top Customer Returns (Top 5)
      if (farmerReturnsRes.data) {
        const custReturnMap = {};
        farmerReturnsRes.data.forEach(item => {
          const name = item.ProductName;
          if (name) {
            custReturnMap[name] = (custReturnMap[name] || 0) + Number(item.ReturnedQuantity || 0);
          }
        });
        const sortedCustReturns = Object.entries(custReturnMap)
          .map(([product_name, qty]) => ({ product_name, qty }))
          .sort((a, b) => b.qty - a.qty)
          .slice(0, 5);
        setTopCustomerReturns(sortedCustReturns);
      }

      // Top Shop Returns (Top 5)
      if (vendorReturnsRes.data) {
        const shopReturnMap = {};
        vendorReturnsRes.data.forEach(item => {
          const name = item.ProductName;
          if (name) {
            shopReturnMap[name] = (shopReturnMap[name] || 0) + Number(item.ReturnedQuantity || 0);
          }
        });
        const sortedShopReturns = Object.entries(shopReturnMap)
          .map(([product_name, qty]) => ({ product_name, qty }))
          .sort((a, b) => b.qty - a.qty)
          .slice(0, 5);
        setTopShopReturns(sortedShopReturns);
      }

      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return {
    kpis, metrics, trendData, categoryData, topFarmers, 
    topSellingItems, inventoryAlerts, topCustomerReturns, topShopReturns,
    lastUpdated, loading, error, refetch: fetchDashboardData
  };
};

// ==========================================
// 4. CHART CONFIGURATIONS
// ==========================================

const trendChartConfig = {
  revenue: { label: "Revenue (৳)", color: "#10b981" },
  expense: { label: "Total Expenses (৳)", color: "#ef4444" },
};

const categoryChartConfig = {
  Fertilizers: { label: "Fertilizers", color: "#3b82f6" },
  Seeds: { label: "Seeds", color: "#8b5cf6" },
  Pesticides: { label: "Pesticides", color: "#f59e0b" },
  Tools: { label: "Tools", color: "#14b8a6" },
  Others: { label: "Others", color: "#6b7280" },
};

// ==========================================
// 5. SUB-COMPONENTS
// ==========================================

const Skeleton = ({ className = "" }) => (
  <div className={`animate-pulse bg-muted rounded-md ${className}`} />
);

const SkeletonCard = () => (
  <Card className="shadow-sm">
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-4 rounded-full" />
    </CardHeader>
    <CardContent>
      <Skeleton className="h-8 w-32 mb-2" />
      <Skeleton className="h-3 w-20" />
    </CardContent>
  </Card>
);

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg border flex items-center gap-2 animate-in slide-in-from-bottom-5 ${
      type === 'error' 
        ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300' 
        : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
    }`}>
      <AlertTriangle className="h-4 w-4" />
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 text-xs hover:underline">Dismiss</button>
    </div>
  );
};

const TrendBadge = ({ current, previous, label, inverse = false }) => {
  if (!previous || previous === 0) return null;
  
  const change = ((current - previous) / Math.abs(previous)) * 100;
  const isPositive = change >= 0;
  const isGood = inverse ? !isPositive : isPositive;
  
  return (
    <div className={`flex items-center gap-1 text-xs font-medium mt-1 ${
      isGood ? 'text-emerald-600' : 'text-red-600'
    }`}>
      {isPositive 
        ? <ArrowUpRight className="h-3 w-3" /> 
        : <ArrowDownRight className="h-3 w-3" />
      }
      <span>{Math.abs(change).toFixed(1)}% from last period</span>
    </div>
  );
};

const DateRangePicker = ({ value, onChange }) => (
  <div className="flex items-center gap-2 bg-[#18181b] rounded-lg px-2 py-1.5 border border-gray-700/80 shadow-sm hover:border-gray-600 transition-colors">
    <CalendarDays className="h-4 w-4 text-blue-400 shrink-0" />
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-transparent text-sm font-medium text-gray-200 outline-none py-0.5 pr-2 cursor-pointer [&>option]:bg-[#18181b] [&>option]:text-gray-200"
    >
      {DATE_RANGES.map(r => (
        <option key={r.id} value={r.id}>{r.label}</option>
      ))}
    </select>
  </div>
);

const EmptyChartState = ({ message }) => (
  <div className="flex flex-col items-center justify-center h-[320px] text-muted-foreground">
    <Activity className="h-10 w-10 mb-2 opacity-40" />
    <p className="text-sm">{message}</p>
  </div>
);

const KpiCard = ({ title, value, subtitle, icon: Icon, iconColor, borderColor, trend, onClick, loading }) => {
  if (loading) return <SkeletonCard />;
  
  return (
    <Card 
      className={`border-l-4 shadow-sm hover:shadow-md transition-all cursor-pointer group ${borderColor} p-2`}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${iconColor}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend}
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      </CardContent>
    </Card>
  );
};

// ==========================================
// 6. MAIN DASHBOARD COMPONENT
// ==========================================

export default function Dashboard() {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('last_6_months');
  const [toast, setToast] = useState(null);
  
  const {
    kpis, metrics, trendData, categoryData, topFarmers, 
    topSellingItems, inventoryAlerts, topCustomerReturns, topShopReturns,
    lastUpdated, loading, error, refetch
  } = useDashboardData(dateRange);

  useEffect(() => {
    if (error) {
      setToast({ message: error, type: 'error' });
    }
  }, [error]);

  const totalCategoryValue = useMemo(() => 
    categoryData.reduce((sum, item) => sum + item.value, 0),
  [categoryData]);

  const hasTrendData = useMemo(() => 
    trendData.some(d => d.revenue > 0 || d.expense > 0),
  [trendData]);

  const topItemsTotalValue = useMemo(() => 
    topSellingItems.reduce((sum, item) => sum + item.total_value, 0),
  [topSellingItems]);

  const handleRefresh = useCallback(() => {
    refetch();
    setToast({ message: "Dashboard refreshed successfully", type: 'success' });
  }, [refetch]);

  const handleFarmerClick = useCallback((farmerId) => {
    if (farmerId) navigate(`/farmers/${farmerId}`);
  }, [navigate]);

  const handleInventoryClick = useCallback((itemId) => {
    if (itemId) navigate(`/inventory/${itemId}`);
  }, [navigate]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 pb-10">
      
      {/* Toast Notification */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {/* --- HEADER --- */}
      <div className="flex flex-col sm:flex-row lg:flex-row justify-between items-start lg:items-center gap-4 mt-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-2xl font-bold text-foreground">
            <DashboardIcon className="h-6 w-6 shrink-0" />          
            <span>Overview Dashboard</span>
          </div>
          <span className="text-sm font-normal text-muted-foreground mt-1">
            {lastUpdated ? `Updated: ${formatDateTime(lastUpdated)}` : "Loading..."}
          </span>
        </div>
        
        <div className="flex justify-end flex-wrap items-center gap-2">
          <button 
            onClick={() => navigate('/pos')}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            POS
          </button>
          <button 
            onClick={() => navigate('/purchase_entry')}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            Add Purchase
          </button>
          
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          
          <AnimatedIconButton 
            icon={SyncIcon} 
            title="Sync Database"
            animationClass="anim-spin-once"
            className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
            onClick={handleRefresh} 
          />
        </div>
      </div>

      {/* --- KPI CARDS ROW 1: Financial Overview --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 md:grid-cols-5 gap-4">
        <KpiCard
          title="Total Sales Value"
          value={formatCurrency(kpis.revenue)}
          subtitle={`${formatNumber(metrics.totalSalesInvoices)} transactions`}
          icon={ShoppingBag}
          iconColor="text-emerald-500"
          borderColor="border-l-emerald-500"
          trend={<TrendBadge current={kpis.revenue} previous={kpis.prevRevenue} />}
          onClick={() => navigate('/invoices')}
          loading={loading}
        />
        
        <KpiCard
          title="Total Purchase Value"
          value={formatCurrency(kpis.purchases)}
          subtitle={`${formatNumber(metrics.totalPurchaseInvoices)} transactions`}
          icon={CreditCard}
          iconColor="text-red-500"
          borderColor="border-l-red-500"
          trend={<TrendBadge current={kpis.purchases} previous={kpis.prevPurchases} inverse />}
          onClick={() => navigate('/purchases')}
          loading={loading}
        />

        <KpiCard
          title="General Expenses"
          value={formatCurrency(kpis.generalExpenses)}
          subtitle="Operational costs"
          icon={Wallet}
          iconColor="text-orange-500"
          borderColor="border-l-orange-500"
          trend={<TrendBadge current={kpis.generalExpenses} previous={kpis.prevGeneralExpenses} inverse />}
          onClick={() => navigate('/expenses')}
          loading={loading}
        />
        
        <KpiCard
          title="Net Profit"
          value={formatCurrency(kpis.netProfit)}
          subtitle="Revenue - Total Costs"
          icon={DollarSign}
          iconColor="text-blue-500"
          borderColor="border-l-blue-500"
          trend={<TrendBadge current={kpis.netProfit} previous={kpis.prevNetProfit} />}
          loading={loading}
        />
        
        <KpiCard
          title="Net Margin"
          value={formatPercent(metrics.profitMargin)}
          subtitle="Profitability ratio"
          icon={Percent}
          iconColor="text-violet-500"
          borderColor="border-l-violet-500"
          loading={loading}
        />
      </div>

      {/* --- KPI CARDS ROW 2: Operational Metrics --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 md:grid-cols-4 gap-4">
        <KpiCard
          title="Active Farmers"
          value={formatNumber(metrics.activeFarmers)}
          subtitle={`of ${formatNumber(metrics.totalFarmers)} total farmers`}
          icon={Users}
          iconColor="text-sky-500"
          borderColor="border-l-sky-500"
          onClick={() => navigate('/farmers')}
          loading={loading}
        />
        
        <KpiCard
          title="Avg. Order Value"
          value={formatCurrency(metrics.avgOrderValue)}
          subtitle="Per sales invoice"
          icon={Receipt}
          iconColor="text-amber-600"
          borderColor="border-l-amber-600"
          loading={loading}
        />
        
        <KpiCard
          title="Outstanding Receivables"
          value={formatCurrency(kpis.receivables)}
          subtitle="Due from Farmers"
          icon={TrendingUp}
          iconColor="text-amber-500"
          borderColor="border-l-amber-500"
          onClick={() => navigate('/invoices?status=outstanding')}
          loading={loading}
        />
        
        <KpiCard
          title="Total Payables"
          value={formatCurrency(kpis.payables)}
          subtitle="Owed to Vendors"
          icon={Activity}
          iconColor="text-purple-500"
          borderColor="border-l-purple-500"
          onClick={() => navigate('/payables')}
          loading={loading}
        />
      </div>

      {/* --- CHARTS ROW --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Line Chart */}
        <Card className="lg:col-span-2 shadow-sm p-2">
          <CardHeader>
            <CardTitle>Revenue vs Total Expenses Trend</CardTitle>
            <CardDescription>Financial performance over the selected period</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[320px] w-full" />
            ) : !hasTrendData ? (
              <EmptyChartState message="No financial data for the selected period" />
            ) : (
              <ChartContainer config={trendChartConfig} className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={trendChartConfig.revenue.color} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={trendChartConfig.revenue.color} stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={trendChartConfig.expense.color} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={trendChartConfig.expense.color} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `৳${val/1000}k`} />
                    <ChartTooltip content={<ChartTooltipContent formatter={(val) => formatCurrency(val)} />} />
                    <Legend verticalAlign="top" height={36}/>
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      name="Revenue" 
                      stroke={trendChartConfig.revenue.color} 
                      strokeWidth={3} 
                      fillOpacity={1} 
                      fill="url(#colorRev)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="expense" 
                      name="Total Expenses" 
                      stroke={trendChartConfig.expense.color} 
                      strokeWidth={3} 
                      fillOpacity={1} 
                      fill="url(#colorExp)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Sales Distribution Pie Chart */}
        <Card className="shadow-sm p-2">
          <CardHeader>
            <CardTitle>Sales by Category</CardTitle>
            <CardDescription>Revenue distribution across products</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center h-[320px]">
            {loading ? (
              <Skeleton className="h-[280px] w-[280px] rounded-full" />
            ) : categoryData.length === 0 ? (
              <EmptyChartState message="No category data available" />
            ) : (
              <ChartContainer config={categoryChartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent formatter={(val) => formatCurrency(val)} />} />
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <text x="50%" y="45%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-sm font-bold">
                      {formatCurrency(totalCategoryValue, { compact: true })}
                    </text>
                    <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" className="fill-muted-foreground text-xs">
                      Total Sales
                    </text>
                    <Legend layout="horizontal" verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* --- TABLES ROW 1: Farmers & Inventory --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 md:grid-cols-2  gap-6">
        
        {/* Top 5 Farmers Table */}
        <Card className="shadow-sm p-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                Top 5 Farmers
              </CardTitle>
              <CardDescription>Highest revenue generating customers</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[50px]">Rank</TableHead>
                  <TableHead>Farmer Name</TableHead>
                  <TableHead className="text-right">Total Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-6" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : topFarmers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      No data available for the selected period.
                    </TableCell>
                  </TableRow>
                ) : (
                  topFarmers.map((farmer, index) => (
                    <TableRow 
                      key={farmer.id || index} 
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleFarmerClick(farmer.id)}
                    >
                      <TableCell className="font-medium text-muted-foreground">#{index + 1}</TableCell>
                      <TableCell>
                        <div className="font-medium">{farmer.name}</div>
                        <div className="text-xs text-muted-foreground">{farmer.phone}</div>
                      </TableCell>
                      <TableCell className="text-right font-bold text-emerald-600">
                        {formatCurrency(farmer.revenue)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="border-t bg-muted/30 px-6 py-3 justify-end">
            <button 
              onClick={() => navigate('/farmer_list')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
            >
              View All Farmers <ChevronRight className="h-3 w-3" />
            </button>
          </CardFooter>
        </Card>

        {/* Inventory Alerts Table */}
        <Card className="shadow-sm border-t-4 border-t-amber-500 p-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Inventory Alerts
              </CardTitle>
              <CardDescription>Items below reorder level requiring attention</CardDescription>
            </div>
            <Package className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Item Name</TableHead>
                  <TableHead className="text-center">Stock</TableHead>
                  <TableHead className="text-center">Reorder</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell className="text-center"><Skeleton className="h-4 w-8 mx-auto" /></TableCell>
                      <TableCell className="text-center"><Skeleton className="h-4 w-8 mx-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : inventoryAlerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Package className="h-8 w-8 opacity-40" />
                        <span>No alerts. Stock levels are healthy.</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  inventoryAlerts.map((item, index) => (
                    <TableRow 
                      key={item.id || index} 
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleInventoryClick(item.id)}
                    >
                      <TableCell>
                        <div className="font-medium text-sm">{item.item_name}</div>
                        <div className="text-xs text-muted-foreground">{item.category}</div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-red-500">{item.closing_stock}</TableCell>
                      <TableCell className="text-center text-muted-foreground">{item.reorder_level}</TableCell>
                      <TableCell className="text-right">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          item.status === "Out" 
                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300" 
                            : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                        }`}>
                          {item.status === "Out" && <AlertTriangle className="h-3 w-3" />}
                          {item.status === "Out" ? "Out of Stock" : item.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="border-t bg-muted/30 px-6 py-3 justify-end">
            <button 
              onClick={() => navigate('/inventory')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
            >
              View All Inventory <ChevronRight className="h-3 w-3" />
            </button>
          </CardFooter>
        </Card>
      </div>

      {/* --- TABLES ROW 2: Top Selling Items (Full Width) --- */}
      <Card className="shadow-sm p-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-500" />
              Top 5 Best-Selling Items
            </CardTitle>
            <CardDescription>Highest revenue generating products by category</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[60px]">Rank</TableHead>
                <TableHead>Item Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-center">Qty Sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">% of Sales</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-6" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell className="text-center"><Skeleton className="h-4 w-10 mx-auto" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : topSellingItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <ShoppingBag className="h-8 w-8 opacity-40" />
                      <span>No sales data available for the selected period.</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                topSellingItems.map((item, index) => (
                  <TableRow 
                    key={`${item.item_name}-${index}`} 
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="font-medium text-muted-foreground">#{index + 1}</TableCell>
                    <TableCell>
                      <div className="font-medium">{item.item_name}</div>
                    </TableCell>
                    <TableCell>
                      <span 
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        style={{ 
                          backgroundColor: `${categoryChartConfig[item.category]?.color}20` || '#6b728020',
                          color: categoryChartConfig[item.category]?.color || '#6b7280'
                        }}
                      >
                        {item.category}
                      </span>
                    </TableCell>
                    <TableCell className="text-center font-medium">
                      {formatNumber(item.total_qty)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-emerald-600">
                      {formatCurrency(item.total_value)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-sm font-medium text-muted-foreground">
                          {topItemsTotalValue > 0 
                            ? ((item.total_value / topItemsTotalValue) * 100).toFixed(1) 
                            : 0}%
                        </span>
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ 
                              width: `${topItemsTotalValue > 0 
                                ? (item.total_value / topItemsTotalValue) * 100 
                                : 0}%` 
                            }}
                          />
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="border-t bg-muted/30 px-6 py-3 flex justify-between items-center">
          <span className="text-xs text-muted-foreground">
            {topSellingItems.length > 0 && `Showing top ${topSellingItems.length} items by revenue`}
          </span>
          <button 
            onClick={() => navigate('/inventory')}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
          >
            View All Products <ArrowRight className="h-3 w-3" />
          </button>
        </CardFooter>
      </Card>

      {/* --- TABLES ROW 3: Return Trends (Customer Returns & Shop Returns) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 md:grid-cols-2 gap-6">
      {/* <div className="flex flex-col sm:flex-row w-full gap-4"> */}
      
        
        {/* Top 5 Frequently Returned Products by Customers */}
        <Card className="shadow-sm border-t-4 border-t-rose-500 p-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <RotateCcw className="h-5 w-5 text-rose-500" />
                Top 5 Customer Returns
              </CardTitle>
              <CardDescription>Most frequently returned products by customers</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[60px]">Rank</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead className="text-right">Qty Returned</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-6" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : topCustomerReturns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <RotateCcw className="h-8 w-8 opacity-40" />
                        <span>No customer return data for this period.</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  topCustomerReturns.map((item, index) => (
                    <TableRow key={index} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium text-muted-foreground">#{index + 1}</TableCell>
                      <TableCell className="font-medium">{item.product_name}</TableCell>
                      <TableCell className="text-right font-bold text-rose-600">
                        {formatNumber(item.qty)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="border-t bg-muted/30 px-6 py-3 justify-end">
            <button 
              onClick={() => navigate('farmer_returns_ledger')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
            >
              View All Customer Returns <ChevronRight className="h-3 w-3" />
            </button>
          </CardFooter>
        </Card>

        {/* Top 5 Frequently Returned Products by Shop (to Vendors) */}
        <Card className="shadow-sm border-t-4 border-t-purple-500 p-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <RotateCcw className="h-5 w-5 text-purple-500" />
                Top 5 Shop Returns to Vendors
              </CardTitle>
              <CardDescription>Most frequently returned products to suppliers</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[60px]">Rank</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead className="text-right">Qty Returned</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-6" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : topShopReturns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <RotateCcw className="h-8 w-8 opacity-40" />
                        <span>No vendor return data for this period.</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  topShopReturns.map((item, index) => (
                    <TableRow key={index} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium text-muted-foreground">#{index + 1}</TableCell>
                      <TableCell className="font-medium">{item.product_name}</TableCell>
                      <TableCell className="text-right font-bold text-purple-600">
                        {formatNumber(item.qty)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="border-t bg-muted/30 px-6 py-3 justify-end">
            <button 
              onClick={() => navigate('/vendor_returns_ledger')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
            >
              View All Vendor Returns <ChevronRight className="h-3 w-3" />
            </button>
          </CardFooter>
        </Card>

      </div>
    </div>
  );
}