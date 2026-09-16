import { useState, useEffect } from 'react';
import CompanyLogo from "../assets/logo/logo.svg";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  RemoveIcon,
  GoToIcon,
} from "../components/layout/Icons";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Reusable Helper Component for Operational Status (handles both OK and Not OK states)
const StatusIndicator = ({ isOk, label }) => (
  <div className="flex items-center justify-start gap-2">
    <span 
      className={`h-2.5 w-2.5 rounded-full ${isOk ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}
    ></span>
    <span 
      className={`text-sm font-medium ${isOk ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}
    >
      {label}
    </span>
  </div>
);

export default function ServiceManager() {
  const [uptime, setUptime] = useState(0);

  // Simulate System Uptime Counter
  useEffect(() => {
    const timer = setInterval(() => {
      setUptime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format uptime into Days, Hours, Minutes, Seconds
  const formatUptime = (totalSeconds) => {
    const days = Math.floor(totalSeconds / (3600 * 24));
    const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return `${days} Days ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  // Handler to open the main app in the browser
  const handleOpenDesktopApp = () => {
    const appUrl = window.location.origin; 
    window.open(appUrl, '_blank', 'noopener,noreferrer');
  };

  // Handler to terminate only the desktop application window/connection
  const handleCloseApp = () => {
    window.close();
  };

  return (
    <div className="flex flex-col w-full max-w-5xl gap-6 justify-center items-stretch p-6 bg-background min-h-screen">
      {/* Standalone Header */}
      <header className="flex rounded-lg h-20 items-center bg-zinc-900 justify-between border-b px-6 gap-6">
        <div className="flex justify-start gap-1 py-4 items-center">
          <span              
            className="h-10 w-10 bg-zinc-900 transition-colors hover:bg-zinc-800 border border-gray-50 hover:!border-borderHover flex items-center justify-center rounded-md cursor-pointer outline-none"
          >
            <img src={CompanyLogo} alt="Company Logo" className="h-8 w-8 shrink-0 object-contain" />
          </span>
          <div className="flex flex-col ml-4">
            <h2 className="font-sabbir font-normal text-foreground text-[18px] sm:text-[22px] md:text-[26px] lg:text-[30px] truncate">
              মেহের পোল্ট্রি ফিড এন্ড মেডিসিন কর্নার
            </h2>
            <p className="font-bangla font-normal text-xs sm:text-sm md:text-base text-muted-foreground truncate">
              হাসনাবাদ নতুন বাজার (শাওড়াতলী), রায়পুরা, নরসিংদী
            </p>
          </div>
        </div>
      </header>
      
      <div className="flex gap-4">
        {/* Sidebar / Quick Actions Panel */}
        <Card className="flex flex-col w-[280px] shadow-md border-border h-[300px]">
          <CardHeader className="p-2">            
            <CardTitle className="text-xl font-bold text-foreground">Desktop Manager</CardTitle>
            <CardDescription>System connectivity & environment status</CardDescription>
          </CardHeader>
          
          <CardContent className="flex-1 space-y-4 p-2 h-full">
            <div className="flex flex-col text-center justify-center p-2 rounded-lg bg-muted/30 border border-border">
              <div className="flex text-center gap-4 justify-center items-center">
                <AnimatedIconButton 
                  icon={SyncIcon} 
                  title="Restart Services"
                  animationClass="anim-spin-once"
                  className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                  onClick={() => console.log("Restarting Services...")}
                />
                <span className="text-base font-medium text-center">Refresh Connections</span>
              </div>
            </div>

            {/* User Metrics Section */}
            <div className="flex flex-col gap-2 w-full mt-2 px-1">
              {/* Total Users */}
              <div className="flex items-center justify-between p-2 rounded-md bg-background border border-border shadow-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  <span className="text-sm font-semibold">Total Users</span>
                </div>
                <span className="font-bold text-foreground">5</span>
              </div>
              
              {/* Current/Active Users */}
              <div className="flex items-center justify-between p-2 rounded-md bg-background border border-border shadow-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <span className="text-sm font-semibold">Active Users</span>
                </div>
                <span className="font-bold text-emerald-600">2</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col items-start bg-muted/20 border-t border-border p-2">
            <span className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Active Run Time</span>
            <span className="font-mono text-lg font-bold text-foreground mt-1">
              {formatUptime(uptime)}
            </span>
          </CardFooter>
        </Card>

        {/* Main Monitoring Table */}
        <Card className="flex-1 shadow-md border-border h-[300px]">
          <CardHeader className="border-b border-border bg-muted/30 p-2">
            <CardTitle className="text-lg">
              <div className="flex justify-between items-center">
                <span>Network & Service Endpoints</span>
                <AnimatedIconButton
                  icon={RemoveIcon}
                  title="Close App"
                  variant="secondary"
                  className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
                  size="icon"
                  animationClass="anim-shake"
                  animationDuration={300}
                  onClick={handleCloseApp}
                  aria-label="Close App"
                />
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-auto">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[35%] font-semibold">System Module</TableHead>
                  <TableHead className="w-[40%] font-semibold">Connection Endpoint</TableHead>
                  <TableHead className="w-[25%] font-semibold">Operational Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Service Row 1 */}
                <TableRow className="hover:bg-muted/20 transition-colors">
                  <TableCell className="font-medium text-foreground">Cloud Sync Engine (Supabase)</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">wss://db.supabase.co:443</TableCell>
                  <TableCell>
                    <StatusIndicator isOk={true} label="Connected" />
                  </TableCell>
                </TableRow>

                {/* Service Row 2: Simulated "Not OK" State */}
                <TableRow className="hover:bg-muted/20 transition-colors">
                  <TableCell className="font-medium text-foreground">Local Database Instance</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">127.0.0.1:5432</TableCell>
                  <TableCell>
                    {/* Passing false turns the indicator red and pauses the pulse */}
                    <StatusIndicator isOk={false} label="Offline" />
                  </TableCell>
                </TableRow>

                {/* Service Row 3 */}
                <TableRow className="hover:bg-muted/20 transition-colors">
                  <TableCell className="font-medium text-foreground">Mobile API Gateway</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">192.168.1.100:8080</TableCell>
                  <TableCell>
                    <StatusIndicator isOk={true} label="Operational" />
                  </TableCell>
                </TableRow>

                {/* Desktop Client Row with Action */}
                <TableRow className="bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors">
                  <TableCell className="font-medium text-foreground">Local UI Client (Browser)</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">http://localhost:5173</TableCell>
                  <TableCell className="flex items-center justify-start gap-3 py-3">
                    <div className="mr-2">
                      <StatusIndicator isOk={true} label="Online" />
                    </div>
                    <AnimatedIconButton 
                      icon={GoToIcon} 
                      title="Launch Application in Browser"
                      variant="default"
                      className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                      animationClass="anim-pop"
                      animationDuration={300}
                      onClick={handleOpenDesktopApp}
                    />
                  </TableCell>
                </TableRow>
              </TableBody>            
            </Table>
          </CardContent>
          <CardFooter className="p-3">
            <CardDescription>System diagnostics have been updated and are operating correctly</CardDescription>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}