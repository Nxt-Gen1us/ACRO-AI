interface Props {
  skill: string;
  variant?: "default" | "missing" | "new";
}

export const SkillChip = ({ skill, variant = "default" }: Props) => {
  const styles = {
    default: "bg-primary/8 text-primary/90 border-primary/10 hover:bg-primary/15 hover:border-primary/25 hover:shadow-sm hover:shadow-primary/10",
    missing: "bg-destructive/10 text-destructive border-destructive/20",
    new: "bg-accent/10 text-accent border-accent/20",
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${styles[variant]}`}>
      {variant === "new" && <span className="w-1.5 h-1.5 rounded-full bg-accent mr-1.5 animate-pulse_glow" />}
      {skill}
    </span>
  );
};
