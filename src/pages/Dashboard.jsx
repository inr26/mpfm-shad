import { DashboardIcon } from "@/components/layout/SvgIcons";

export default function DashboardOverview() {
  return (
    <div className="space-y-4">
      <h1 className="flex items-center gap-2 text-2xl font-bold leading-none">
        <DashboardIcon className="h-[1.5em] w-[1.5em] shrink-0" />
        <span>Dashboard Overview</span>
      </h1>
      <p className="text-muted-foreground">Welcome to your application main panel.</p>
    </div>
  );
}