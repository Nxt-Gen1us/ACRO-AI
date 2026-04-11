import { motion } from "framer-motion";

interface Props {
  score: number;
  size?: number;
}

export const MatchScoreCircle = ({ score, size = 48 }: Props) => {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 90 ? "var(--success)" : score >= 75 ? "var(--primary)" : "var(--warning)";

  return (
    <div className="relative flex-shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={3}
        />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={`hsl(${color})`}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          style={{ filter: `drop-shadow(0 0 6px hsl(${color} / 0.4))` }}
        />
      </svg>
      <span className="absolute text-xs font-bold text-foreground">{score}%</span>
    </div>
  );
};
