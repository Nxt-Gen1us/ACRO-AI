import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, GitCompare, FileText } from "lucide-react";
import { useCandidate, useCandidateMatches } from "@/hooks/useApi";

const tierColor: Record<string, string> = { S: "text-primary", A: "text-green-400", B: "text-yellow-400", C: "text-muted-foreground" };
const tierBorderColor: Record<string, string> = { S: "border-primary", A: "border-green-400", B: "border-yellow-400", C: "border-muted-foreground" };
const tierOf = (score: number) => score >= 90 ? "S" : score >= 80 ? "A" : score >= 70 ? "B" : "C";

const CandidateDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: c, isLoading } = useCandidate(id!);
  const { data: matches } = useCandidateMatches(id!);

  if (isLoading) return (
    <div className="p-10">
      <p className="text-muted-foreground animate-pulse">Loading candidate…</p>
    </div>
  );
  if (!c) return <div className="p-10"><p className="text-muted-foreground">Candidate not found.</p></div>;

  const bestMatch = (matches || []).sort((a, b) => b.match_score - a.match_score)[0];
  const score = bestMatch ? Math.round(bestMatch.match_score) : 75;
  const tier = tierOf(score);
  const initials = (c.full_name || "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
  const presentSkills = (c.skills || []).filter((s) => s.normalized_skill);
  const missingSkills = (bestMatch?.missing_skills as string[] || []);

  return (
    <div className="p-6 md:p-10">
      <button onClick={() => navigate("/ranking")}
        className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-10 label-caps text-[11px]">
        <ArrowLeft className="w-4 h-4" /> Back to Rankings
      </button>

      <div className="flex items-start gap-6 mb-12">
        <div className={`w-20 h-20 border-2 ${tierBorderColor[tier]} flex items-center justify-center`}>
          <span className={`font-display font-black text-2xl ${tierColor[tier]}`}>{initials}</span>
        </div>
        <div>
          <h1 className="font-display font-black text-3xl md:text-5xl tracking-[-0.04em] text-foreground uppercase">{c.full_name}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={`label-caps text-[10px] px-2.5 py-1 border ${tierBorderColor[tier]} ${tierColor[tier]}`}>TIER {tier}</span>
            <span className="text-muted-foreground text-sm">{c.location || "—"}</span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="label-caps text-muted-foreground text-[10px]">Score</span>
            <span className="font-display font-black text-4xl text-primary">{score}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Left: experience + education */}
        <div className="lg:w-1/2">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1.5 h-1.5 bg-primary" />
            <span className="label-caps text-foreground text-[11px]">Experience Timeline</span>
          </div>
          <div className="flex flex-col gap-0">
            {(c.experience || []).map((exp, i) => (
              <div key={i} className={`border border-border p-5 ${i > 0 ? "-mt-px" : ""}`}>
                <p className="label-caps text-primary text-[10px] mb-1">
                  {exp.start_date ? new Date(exp.start_date).getFullYear() : "—"} – {exp.end_date ? new Date(exp.end_date).getFullYear() : "Now"}
                </p>
                <p className="font-display font-bold text-foreground text-sm">{exp.role}</p>
                <p className="text-muted-foreground text-xs mt-0.5">{exp.company_name}</p>
              </div>
            ))}
            {(c.experience || []).length === 0 && (
              <div className="border border-border p-5 text-muted-foreground text-xs">No experience data</div>
            )}
          </div>

          {(c.education || []).length > 0 && (
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-1.5 bg-primary" />
                <span className="label-caps text-foreground text-[11px]">Education</span>
              </div>
              {(c.education || []).map((edu, i) => (
                <div key={i} className="border border-border p-5">
                  <p className="font-display font-bold text-foreground text-sm">{edu.degree} {edu.field_of_study}</p>
                  <p className="text-muted-foreground text-xs mt-1">{edu.institution} · {edu.graduation_year}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: skills + AI */}
        <div className="lg:w-1/2">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1.5 h-1.5 bg-primary" />
            <span className="label-caps text-foreground text-[11px]">Skill Map</span>
          </div>

          <div className="mb-6">
            <p className="label-caps text-green-400 text-[10px] mb-3">Present Skills</p>
            <div className="flex flex-wrap gap-2">
              {presentSkills.map((s) => (
                <span key={s.id} className="px-3 py-1.5 border border-green-500/40 text-green-400 text-xs tracking-wider uppercase">
                  {s.normalized_skill}
                </span>
              ))}
              {presentSkills.length === 0 && <span className="text-muted-foreground text-xs">No skills data</span>}
            </div>
          </div>

          {missingSkills.length > 0 && (
            <div className="mb-8">
              <p className="label-caps text-red-400 text-[10px] mb-3">Missing Skills</p>
              <div className="flex flex-wrap gap-2">
                {missingSkills.map((s) => (
                  <span key={s} className="px-3 py-1.5 border border-red-500/40 text-red-400 text-xs tracking-wider uppercase">{s}</span>
                ))}
              </div>
            </div>
          )}

          {presentSkills.length > 0 && (
            <div className="mb-8">
              <p className="label-caps text-muted-foreground text-[10px] mb-3">Skill Coverage</p>
              <div className="w-full h-2 bg-border overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: `${Math.min(100, (presentSkills.length / Math.max(presentSkills.length + missingSkills.length, 1)) * 100)}%` }} />
              </div>
              <p className="text-muted-foreground text-xs mt-2">
                {presentSkills.length} skills matched
              </p>
            </div>
          )}

          <div className="border border-primary/30 bg-primary/[0.03] p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 bg-primary" />
              <span className="label-caps text-primary text-[10px]">AI Analysis</span>
            </div>
            <p className="text-foreground text-sm leading-relaxed">
              "{c.summary || `${c.full_name} has a match score of ${score}. ${missingSkills.length > 0 ? `Missing: ${missingSkills.slice(0, 3).join(", ")}.` : "Strong overall match."}`}"
            </p>
          </div>

          <div className="flex gap-4 mt-8">
            <button onClick={() => navigate("/compare")}
              className="flex items-center gap-2 text-primary label-caps text-[11px] hover:underline">
              <GitCompare className="w-4 h-4" /> Compare
            </button>
            <button onClick={() => navigate("/report")}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground label-caps text-[11px]">
              <FileText className="w-4 h-4" /> Generate Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetail;
