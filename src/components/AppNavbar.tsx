import { Search, Bell, Zap, Database } from "lucide-react";
import { useHealth } from "@/hooks/useApi";

export const AppNavbar = () => {
  const { data: health, isError } = useHealth();
  const dbConnected = health?.db === "connected";

  return (
  <header className="h-16 border-b border-glass-border flex items-center justify-between px-6 bg-background/60 backdrop-blur-lg z-20">
    <div className="relative flex-1 max-w-xl">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <input
        placeholder="Find candidates with React, AWS, and 3+ years experience..."
        className="w-full pl-10 pr-4 py-2 bg-surface rounded-lg border border-glass-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors"
      />
    </div>
    <div className="flex items-center gap-4 ml-6">
      {/* DB status badge */}
      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium ${
        dbConnected
          ? "bg-green-500/10 border-green-500/20 text-green-400"
          : "bg-red-500/10 border-red-500/20 text-red-400"
      }`}>
        <Database className="w-3 h-3" />
        <span>{isError || !health ? "DB Offline" : dbConnected ? "DB Connected" : "DB Offline"}</span>
      </div>
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
        <Zap className="w-3 h-3 text-primary animate-pulse_glow" />
        <span className="text-xs font-medium text-primary">AI Active</span>
      </div>
      <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
        <Bell className="w-5 h-5" />
        <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
      </button>
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-foreground">
        JD
      </div>
    </div>
  </header>
  );
};

