import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";
import { MiniSparkline } from "./MiniSparkline";

interface Props {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: "primary" | "secondary" | "accent" | "success";
  sparkData?: number[];
}

const colorConfig = {
  primary: {
    gradient: "from-primary/20 to-primary/5",
    border: "border-primary/20",
    text: "text-primary",
    glow: "glow-blue",
    hsl: "hsl(217, 90%, 65%)",
  },
  secondary: {
    gradient: "from-secondary/20 to-secondary/5",
    border: "border-secondary/20",
    text: "text-secondary",
    glow: "glow-purple",
    hsl: "hsl(263, 70%, 58%)",
  },
  accent: {
    gradient: "from-accent/20 to-accent/5",
    border: "border-accent/20",
    text: "text-accent",
    glow: "glow-cyan",
    hsl: "hsl(187, 82%, 58%)",
  },
  success: {
    gradient: "from-success/20 to-success/5",
    border: "border-success/20",
    text: "text-success",
    glow: "glow-green",
    hsl: "hsl(142, 71%, 45%)",
  },
};

export const KpiCard = ({ title, value, change, icon: Icon, color, sparkData }: Props) => {
  const cfg = colorConfig[color];
  const numericValue = parseInt(value.replace(/[^0-9]/g, ""));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className={`glass-card p-5 ${cfg.glow}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-3xl font-extrabold text-foreground mt-1">
            {value.includes("%") ? (
              <><AnimatedCounter end={numericValue} suffix="%" /></>
            ) : value.includes(",") ? (
              <>{value}</>
            ) : (
              value
            )}
          </p>
          <p className={`text-xs mt-2 ${cfg.text}`}>{change}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cfg.gradient} ${cfg.border} border flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
          {sparkData && <MiniSparkline data={sparkData} color={cfg.hsl} />}
        </div>
      </div>
    </motion.div>
  );
};
