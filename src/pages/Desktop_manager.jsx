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
          
          <CardContent className="flex-1 space-y-6 p-2 h-full">
            <div className="flex flex-col text-center justify-center p-1 rounded-lg bg-muted/30 border border-border">
              <div className="flex text-center gap-4">
                <AnimatedIconButton 
                  icon={SyncIcon} 
                  title="Restart Services"
                  animationClass="anim-spin-once"
                  className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                  onClick={() => console.log("Restarting Services...")}
                />
                <span className="text-lg font-medium text-center">Refresh All Connections</span>
              </div>
              <div className="flex gap-4 w-full font-bold mt-2">
                <span>Total Users:</span>
                <span>5</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col items-start p-4 bg-muted/20 border-t border-border">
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
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[35%] font-semibold">System Module</TableHead>
                  <TableHead className="w-[40%] font-semibold">Connection Endpoint</TableHead>
                  <TableHead className="w-[25%] font-semibold text-center">Operational Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Service Row 1 */}
                <TableRow className="hover:bg-muted/20 transition-colors">
                  <TableCell className="font-medium text-foreground">Cloud Sync Engine (Supabase)</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">wss://db.supabase.co:443</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Connected</span>
                    </div>
                  </TableCell>
                </TableRow>

                {/* Service Row 2 */}
                <TableRow className="hover:bg-muted/20 transition-colors">
                  <TableCell className="font-medium text-foreground">Local Database Instance</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">127.0.0.1:5432</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                      <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Healthy</span>
                    </div>
                  </TableCell>
                </TableRow>

                {/* Service Row 3 */}
                <TableRow className="hover:bg-muted/20 transition-colors">
                  <TableCell className="font-medium text-foreground">Mobile API Gateway</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">192.168.1.100:8080</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                      <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Operational</span>
                    </div>
                  </TableCell>
                </TableRow>

                {/* Desktop Client Row with Action */}
                <TableRow className="bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors">
                  <TableCell className="font-medium text-foreground">Local UI Client (Browser)</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">http://localhost:5173</TableCell>
                  <TableCell className="flex items-center justify-center gap-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                      <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mr-2">Online</span>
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
            <CardDescription>All services online & running</CardDescription>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}