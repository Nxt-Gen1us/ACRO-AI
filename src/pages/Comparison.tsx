import { useState } from "react";
import { Trophy } from "lucide-react";
import { useCandidates, useMatches } from "@/hooks/useApi";

const tierColor: Record<string, string> = { S: "text-primary", A: "text-green-400", B: "text-yellow-400", C: "text-muted-foreground" };
const tierBorderColor: Record<string, string> = { S: "border-primary", A: "border-green-400", B: "border-yellow-400", C: "border-muted-foreground" };
const tierOf = (score: number) => score >= 90 ? "S" : score >= 80 ? "A" : score >= 70 ? "B" : "C";

const Comparison = () => {
  const { data: dbCandidates } = useCandidates();
  const { data: matches } = useMatches();

  const candidates = (dbCandidates || []).map((c) => {
    const bestMatch = (matches || []).filter((m) => m.candidate_id === c.id).sort((a, b) => b.match_score - a.match_score)[0];
    const score = bestMatch ? Math.round(bestMatch.match_score) : 70;
    const missingSkills: string[] = bestMatch?.missing_skills as string[] || [];
    return { ...c, score, tier: tierOf(score), initials: (c.full_name || "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(), name: c.full_name || c.name, missingSkills };
  });

  const [leftId, setLeftId] = useState(candidates[0]?.id || "");
  const [rightId, setRightId] = useState(candidates[1]?.id || "");

  const left = candidates.find((c) => c.id === leftId) || candidates[0];
  const right = candidates.find((c) => c.id === rightId) || candidates[1];

  if (!left || !right) return <div className="p-10"><p className="text-muted-foreground">Loading candidates…</p></div>;

  const winner = left.score >= right.score ? left : right;

  return (
    <div className="p-6 md:p-10">
      <div className="mb-10">
        <h1 className="font-display font-black text-4xl md:text-6xl tracking-[-0.05em] text-foreground uppercase leading-[0.9]">
          HEAD TO<br /><span className="text-primary">HEAD</span>
        </h1>
        <div className="mt-6 w-12 h-[2px] bg-primary" />
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-10">
        {[{ value: leftId, setter: setLeftId, label: "Candidate A" }, { value: rightId, setter: setRightId, label: "Candidate B" }].map(({ value, setter, label }) => (
          <div key={label} className="flex-1">
            <label className="label-caps text-muted-foreground text-[10px] mb-2 block">{label}</label>
            <select value={value} onChange={(e) => setter(e.target.value)}
              className="w-full bg-secondary border border-border p-3 text-foreground text-sm focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer">
              {candidates.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.score}</option>)}
            </select>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
        {[left, right].map((c, idx) => (
          <div key={c.id} className={`border border-border p-6 ${idx === 1 ? "md:order-3" : ""}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-14 h-14 border-2 ${tierBorderColor[c.tier]} flex items-center justify-center`}>
                <span className={`font-display font-black text-lg ${tierColor[c.tier]}`}>{c.initials}</span>
              </div>
              <div>
                <p className="font-display font-bold text-foreground text-sm">{c.name}</p>
                <p className="text-muted-foreground text-xs">{c.location || "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className="label-caps text-muted-foreground text-[10px]">Score</span>
              <span className="font-display font-black text-3xl text-foreground">{c.score}</span>
            </div>
            <div className="w-full h-1.5 bg-border mb-4">
              <div className="h-full bg-primary" style={{ width: `${c.score}%` }} />
            </div>
            <span className={`label-caps text-[9px] px-2 py-0.5 border ${tierBorderColor[c.tier]} ${tierColor[c.tier]}`}>TIER {c.tier}</span>
          </div>
        ))}

        <div className="border border-primary/30 bg-primary/[0.03] p-6 flex flex-col items-center justify-center text-center md:order-2 -mx-px">
          <Trophy className="w-6 h-6 text-primary mb-3" strokeWidth={1.5} />
          <p className="label-caps text-primary text-[10px] mb-2">AI Recommendation</p>
          <p className="font-display font-black text-xl text-foreground tracking-tight mb-3">{winner.name}</p>
          <p className="text-muted-foreground text-xs leading-relaxed max-w-[200px]">Higher overall match score with stronger alignment to job requirements.</p>
          <div className={`mt-4 px-3 py-1 border ${tierBorderColor[winner.tier]} ${tierColor[winner.tier]} label-caps text-[9px]`}>
            WINNER — TIER {winner.tier}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comparison;
