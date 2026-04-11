import { motion } from "framer-motion";
import { ReactNode } from "react";

interface Props {
  title: string;
  children: ReactNode;
}

export const GlassChart = ({ title, children }: Props) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-card p-5 glow-blue"
  >
    <h3 className="text-sm font-semibold text-foreground mb-4">{title}</h3>
    {children}
  </motion.div>
);
