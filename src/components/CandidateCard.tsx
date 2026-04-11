import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MapPin, Briefcase, TrendingUp } from "lucide-react";
import { MatchScoreCircle } from "./MatchScoreCircle";
import { SkillChip } from "./SkillChip";
import type { Candidate } from "@/data/mockData";

const getBadge = (score: number) => {
  if (score >= 90) return { label: "Top 5% Match", color: "bg-success/10 text-success border-success/20" };
  if (score >= 85) return { label: "Strong Fit", color: "bg-primary/10 text-primary border-primary/20" };
  return null;
};

export const CandidateCard = ({ candidate }: { candidate: Candidate }) => {
  const badge = getBadge(candidate.matchScore);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass-card-hover animated-gradient-border p-5"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center text-sm font-bold text-foreground flex-shrink-0 shadow-lg shadow-primary/10">
          {candidate.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Link to={`/app/candidates/${candidate.id}`} className="font-semibold text-foreground hover:text-primary transition-colors">
                  {candidate.name}
                </Link>
                {badge && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.color}`}>
                    {badge.label}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{candidate.role}</p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{candidate.location}</span>
                <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{candidate.experienceYears} yrs</span>
                <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />{candidate.topSkills.length} skills</span>
              </div>
            </div>
            <MatchScoreCircle score={candidate.matchScore} size={52} />
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {candidate.topSkills.map(s => <SkillChip key={s} skill={s} />)}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
