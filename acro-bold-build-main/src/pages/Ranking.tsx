import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { candidates, tierColor, tierBorderColor } from "@/lib/mockData";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";

const allSkills = ["Python", "TensorFlow", "PyTorch", "Kubernetes", "MLOps", "Deep Learning", "NLP", "Docker", "AWS", "Go"];

const Ranking = () => {
  const navigate = useNavigate();
  const [minScore, setMinScore] = useState(0);
  const [selectedTiers, setSelectedTiers] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const toggleTier = (t: string) =>
    setSelectedTiers((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  const toggleSkill = (s: string) =>
    setSelectedSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const filtered = candidates.filter((c) => {
    if (c.score < minScore) return false;
    if (selectedTiers.length && !selectedTiers.includes(c.tier)) return false;
    if (selectedSkills.length && !selectedSkills.every((s) => c.skills.some((sk) => sk.name === s && sk.present)))
      return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const topPicks = candidates.filter((c) => c.tier === "S");
  const avgScore = Math.round(candidates.reduce((a, c) => a + c.score, 0) / candidates.length);
  const topScore = Math.max(...candidates.map((c) => c.score));

  return (
    <div className="flex flex-col lg:flex-row min-h-full">
      {/* Filters sidebar */}
      <aside className="lg:w-[260px] border-r border-border p-6 shrink-0">
        <div className="flex items-center gap-2 mb-8">
          <SlidersHorizontal className="w-4 h-4 text-primary" strokeWidth={1.5} />
          <span className="label-caps text-foreground text-[11px]">Filters</span>
        </div>

        {/* Search */}
        <div className="mb-8">
          <label className="label-caps text-muted-foreground text-[10px] mb-2 block">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Candidate name..."
              className="w-full bg-secondary border border-border pl-9 pr-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* Score slider */}
        <div className="mb-8">
          <label className="label-caps text-muted-foreground text-[10px] mb-3 block">
            Min Score: <span className="text-primary">{minScore}</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="w-full accent-[hsl(14,100%,50%)] h-1 bg-border appearance-none cursor-pointer"
          />
        </div>

        {/* Tier filter */}
        <div className="mb-8">
          <label className="label-caps text-muted-foreground text-[10px] mb-3 block">Tier</label>
          <div className="flex gap-2">
            {["S", "A", "B", "C"].map((t) => (
              <button
                key={t}
                onClick={() => toggleTier(t)}
                className={`px-3 py-1.5 border text-xs font-bold tracking-wider transition-all ${
                  selectedTiers.includes(t)
                    ? `${tierBorderColor[t]} ${tierColor[t]} bg-primary/5`
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Skill filter */}
        <div>
          <label className="label-caps text-muted-foreground text-[10px] mb-3 block">Required Skills</label>
          <div className="flex flex-wrap gap-1.5">
            {allSkills.map((s) => (
              <button
                key={s}
                onClick={() => toggleSkill(s)}
                className={`px-2.5 py-1 border text-[10px] tracking-wider uppercase transition-all ${
                  selectedSkills.includes(s)
                    ? "border-primary text-primary bg-primary/5"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 p-6 md:p-10">
        {/* Header */}
        <div className="mb-10">
          <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9]">
            CANDIDATE<br /><span className="text-primary">RANKINGS</span>
          </h1>
          <div className="mt-6 w-12 h-[2px] bg-primary" />
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: "Analysed", value: candidates.length.toString() },
            { label: "Avg Score", value: avgScore.toString() },
            { label: "Top Score", value: topScore.toString() },
          ].map((m) => (
            <div key={m.label} className="border border-border p-5">
              <p className="label-caps text-muted-foreground text-[10px] mb-1">{m.label}</p>
              <p className="font-display font-black text-3xl text-foreground tracking-tight">{m.value}</p>
            </div>
          ))}
        </div>

        {/* AI Top Picks */}
        {topPicks.length > 0 && (
          <div className="border border-primary/30 bg-primary/[0.03] p-5 mb-10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1.5 h-1.5 bg-primary" />
              <span className="label-caps text-primary text-[10px]">AI Top Picks</span>
            </div>
            <p className="text-foreground text-sm">
              AI recommends: <span className="text-primary font-bold">{topPicks.map((c) => c.name).join(", ")}</span>
            </p>
          </div>
        )}

        {/* Candidate cards */}
        <div className="flex flex-col gap-0">
          {filtered.map((c, i) => (
            <div
              key={c.id}
              onClick={() => navigate(`/candidate/${c.id}`)}
              className={`flex items-center gap-5 p-5 border border-border cursor-pointer transition-all duration-150 hover:bg-secondary/30 hover:border-primary/30 group ${
                i > 0 ? "-mt-px" : ""
              }`}
            >
              {/* Avatar */}
              <div className={`w-12 h-12 border-2 ${tierBorderColor[c.tier]} flex items-center justify-center shrink-0`}>
                <span className={`font-display font-black text-sm ${tierColor[c.tier]}`}>{c.initials}</span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-display font-bold text-foreground text-sm tracking-tight">{c.name}</span>
                  <span className={`label-caps text-[9px] px-2 py-0.5 border ${tierBorderColor[c.tier]} ${tierColor[c.tier]}`}>
                    TIER {c.tier}
                  </span>
                </div>
                <p className="text-muted-foreground text-xs">{c.role} · {c.experience}y exp</p>
              </div>

              {/* Skills mini */}
              <div className="hidden md:flex gap-1 shrink-0">
                {c.skills.slice(0, 6).map((s) => (
                  <div
                    key={s.name}
                    className={`w-2 h-2 ${s.present ? "bg-green-500" : "bg-red-500/60"}`}
                    title={`${s.name}: ${s.present ? "✓" : "✗"}`}
                  />
                ))}
              </div>

              {/* Score */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-20 h-1.5 bg-border overflow-hidden hidden sm:block">
                  <div className="h-full bg-primary" style={{ width: `${c.score}%` }} />
                </div>
                <span className="font-display font-black text-lg text-foreground w-8 text-right">{c.score}</span>
              </div>

              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="border border-border p-10 text-center">
            <p className="text-muted-foreground text-sm">No candidates match your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Ranking;
