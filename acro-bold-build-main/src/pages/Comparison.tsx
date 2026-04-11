import { useState } from "react";
import { candidates, tierColor, tierBorderColor } from "@/lib/mockData";
import { Trophy } from "lucide-react";

const Comparison = () => {
  const [leftId, setLeftId] = useState(candidates[0].id);
  const [rightId, setRightId] = useState(candidates[1].id);
  const left = candidates.find((c) => c.id === leftId)!;
  const right = candidates.find((c) => c.id === rightId)!;

  const winner = left.score >= right.score ? left : right;

  const allSkillNames = [...new Set([...left.skills.map((s) => s.name), ...right.skills.map((s) => s.name)])];

  return (
    <div className="p-6 md:p-10">
      <div className="mb-10">
        <h1 className="font-display font-black text-4xl md:text-6xl tracking-[-0.05em] text-foreground uppercase leading-[0.9]">
          HEAD TO<br /><span className="text-primary">HEAD</span>
        </h1>
        <div className="mt-6 w-12 h-[2px] bg-primary" />
      </div>

      {/* Selectors */}
      <div className="flex flex-col md:flex-row gap-4 mb-10">
        {[
          { value: leftId, setter: setLeftId, label: "Candidate A" },
          { value: rightId, setter: setRightId, label: "Candidate B" },
        ].map(({ value, setter, label }) => (
          <div key={label} className="flex-1">
            <label className="label-caps text-muted-foreground text-[10px] mb-2 block">{label}</label>
            <select
              value={value}
              onChange={(e) => setter(e.target.value)}
              className="w-full bg-secondary border border-border p-3 text-foreground text-sm focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
            >
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>{c.name} — {c.score}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* 3-column comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
        {/* Left candidate */}
        <div className="border border-border p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-14 h-14 border-2 ${tierBorderColor[left.tier]} flex items-center justify-center`}>
              <span className={`font-display font-black text-lg ${tierColor[left.tier]}`}>{left.initials}</span>
            </div>
            <div>
              <p className="font-display font-bold text-foreground text-sm">{left.name}</p>
              <p className="text-muted-foreground text-xs">{left.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="label-caps text-muted-foreground text-[10px]">Score</span>
            <span className="font-display font-black text-3xl text-foreground">{left.score}</span>
          </div>
          <div className="w-full h-1.5 bg-border mb-4">
            <div className="h-full bg-primary" style={{ width: `${left.score}%` }} />
          </div>
          <span className={`label-caps text-[9px] px-2 py-0.5 border ${tierBorderColor[left.tier]} ${tierColor[left.tier]}`}>
            TIER {left.tier}
          </span>
        </div>

        {/* Center: AI verdict */}
        <div className="border border-primary/30 bg-primary/[0.03] p-6 flex flex-col items-center justify-center text-center -mx-px">
          <Trophy className="w-6 h-6 text-primary mb-3" strokeWidth={1.5} />
          <p className="label-caps text-primary text-[10px] mb-2">AI Recommendation</p>
          <p className="font-display font-black text-xl text-foreground tracking-tight mb-3">{winner.name}</p>
          <p className="text-muted-foreground text-xs leading-relaxed max-w-[200px]">
            Higher overall match score with stronger alignment to job requirements.
          </p>
          <div className={`mt-4 px-3 py-1 border ${tierBorderColor[winner.tier]} ${tierColor[winner.tier]} label-caps text-[9px]`}>
            WINNER — TIER {winner.tier}
          </div>
        </div>

        {/* Right candidate */}
        <div className="border border-border p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-14 h-14 border-2 ${tierBorderColor[right.tier]} flex items-center justify-center`}>
              <span className={`font-display font-black text-lg ${tierColor[right.tier]}`}>{right.initials}</span>
            </div>
            <div>
              <p className="font-display font-bold text-foreground text-sm">{right.name}</p>
              <p className="text-muted-foreground text-xs">{right.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="label-caps text-muted-foreground text-[10px]">Score</span>
            <span className="font-display font-black text-3xl text-foreground">{right.score}</span>
          </div>
          <div className="w-full h-1.5 bg-border mb-4">
            <div className="h-full bg-primary" style={{ width: `${right.score}%` }} />
          </div>
          <span className={`label-caps text-[9px] px-2 py-0.5 border ${tierBorderColor[right.tier]} ${tierColor[right.tier]}`}>
            TIER {right.tier}
          </span>
        </div>
      </div>

      {/* Skill comparison table */}
      <div className="mt-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1.5 h-1.5 bg-primary" />
          <span className="label-caps text-foreground text-[11px]">Skill Comparison</span>
        </div>
        <div className="border border-border">
          {/* Header */}
          <div className="grid grid-cols-3 border-b border-border">
            <div className="p-3 label-caps text-muted-foreground text-[10px]">{left.name}</div>
            <div className="p-3 label-caps text-muted-foreground text-[10px] text-center border-x border-border">Skill</div>
            <div className="p-3 label-caps text-muted-foreground text-[10px] text-right">{right.name}</div>
          </div>
          {allSkillNames.map((skill, i) => {
            const lHas = left.skills.find((s) => s.name === skill)?.present;
            const rHas = right.skills.find((s) => s.name === skill)?.present;
            return (
              <div key={skill} className={`grid grid-cols-3 ${i > 0 ? "border-t border-border" : ""}`}>
                <div className="p-3 text-sm">
                  <span className={lHas ? "text-green-400" : "text-red-400/60"}>{lHas ? "✓" : "✗"}</span>
                </div>
                <div className="p-3 text-xs text-muted-foreground text-center border-x border-border uppercase tracking-wider">
                  {skill}
                </div>
                <div className="p-3 text-sm text-right">
                  <span className={rHas ? "text-green-400" : "text-red-400/60"}>{rHas ? "✓" : "✗"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Comparison;
