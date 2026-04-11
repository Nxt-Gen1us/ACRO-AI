import { motion } from "framer-motion";
import { CheckCircle2, Loader2, AlertTriangle, Info } from "lucide-react";
import { agentLogs } from "@/data/mockData";

const statusIcons = {
  success: <CheckCircle2 className="w-4 h-4 text-success" />,
  processing: <Loader2 className="w-4 h-4 text-primary animate-spin" />,
  warning: <AlertTriangle className="w-4 h-4 text-warning" />,
  info: <Info className="w-4 h-4 text-accent" />,
};

export const AgentLogPanel = () => (
  <div className="glass-card p-5 h-full glow-blue">
    <h3 className="text-sm font-semibold text-foreground mb-5 flex items-center gap-2.5">
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
      </span>
      AI Agent Activity
      <span className="ml-auto text-[10px] font-normal text-muted-foreground">Live feed</span>
    </h3>
    <div className="space-y-3 overflow-y-auto max-h-[400px] pr-1">
      {agentLogs.map((log, i) => (
        <motion.div
          key={log.id}
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.12, duration: 0.4 }}
          className="flex items-start gap-3 text-xs p-2.5 rounded-xl hover:bg-surface/50 transition-colors"
        >
          {statusIcons[log.status]}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-foreground">{log.agent}</span>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-muted-foreground">{log.message}</span>
            </div>
            <p className="text-muted-foreground/50 mt-0.5 text-[10px]">{log.candidate} · {log.time}</p>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);
