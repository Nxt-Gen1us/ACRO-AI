import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search, SlidersHorizontal, Trophy, RefreshCw, Download } from "lucide-react";
import { useCandidates, useMatches } from "@/hooks/useApi";

const tierOf = (score: number) => score >= 90 ? "S" : score >= 80 ? "A" : score >= 70 ? "B" : "C";
const tierColor: Record<string, string> = { S: "text-primary", A: "text-green-400", B: "text-yellow-400", C: "text-muted-foreground" };
const tierBorderColor: Record<string, string> = { S: "border-primary", A: "border-green-400", B: "border-yellow-400", C: "border-muted-foreground" };

const Ranking = () => {
  const navigate = useNavigate();
  const { data: dbCandidates, isLoading, refetch } = useCandidates();
  const { data: matches } = useMatches();

  const [minScore, setMinScore] = useState(0);
  const [selectedTiers, setSelectedTiers] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);

  // Build candidate list with scores from matches
  const candidates = (dbCandidates || []).map((c) => {
    const bestMatch = (matches || [])
      .filter((m) => m.candidate_id === c.id)
      .sort((a, b) => b.match_score - a.match_score)[0];
    const score = bestMatch ? Math.round(bestMatch.match_score) : 0;
    const tier = tierOf(score);
    const initials = (c.full_name || c.name || "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
    return { ...c, score, tier, initials, name: c.full_name || c.name, matchCount: (matches || []).filter((m) => m.candidate_id === c.id).length };
  }).sort((a, b) => b.score - a.score);

  const toggleTier = (t: string) =>
    setSelectedTiers((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);

  const toggleCandidate = (id: string) => {
    setSelectedCandidates(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const filtered = candidates.filter((c) => {
    if (c.score < minScore) return false;
    if (selectedTiers.length && !selectedTiers.includes(c.tier)) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const topPicks = candidates.filter((c) => c.tier === "S");
  const avgScore = candidates.length ? Math.round(candidates.reduce((a, c) => a + c.score, 0) / candidates.length) : 0;
  const topScore = candidates.length ? Math.max(...candidates.map((c) => c.score)) : 0;

  const exportRankings = () => {
    const csv = [
      ["Rank", "Name", "Email", "Location", "Score", "Tier", "Matches"].join(","),
      ...filtered.map((c, i) => [
        i + 1,
        c.name,
        c.email || "",
        c.location || "",
        c.score,
        c.tier,
        c.matchCount
      ].join(","))
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rankings-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-full">
      {/* Filters */}
      <aside className="lg:w-[260px] border-r border-border p-6 shrink-0">
        <div className="flex items-center gap-2 mb-8">
          <SlidersHorizontal className="w-4 h-4 text-primary" strokeWidth={1.5} />
          <span className="label-caps text-foreground text-[11px]">Filters</span>
        </div>
        <div className="mb-8">
          <label className="label-caps text-muted-foreground text-[10px] mb-2 block">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Candidate name..."
              className="w-full bg-secondary border border-border pl-9 pr-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors" />
          </div>
        </div>
        <div className="mb-8">
          <label className="label-caps text-muted-foreground text-[10px] mb-3 block">
            Min Score: <span className="text-primary">{minScore}</span>
          </label>
          <input type="range" min={0} max={100} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))}
            className="w-full accent-[hsl(14,100%,50%)] h-1 bg-border appearance-none cursor-pointer" />
        </div>
        <div className="mb-8">
          <label className="label-caps text-muted-foreground text-[10px] mb-3 block">Tier</label>
          <div className="flex gap-2">
            {["S", "A", "B", "C"].map((t) => (
              <button key={t} onClick={() => toggleTier(t)}
                className={`px-3 py-1.5 border text-xs font-bold tracking-wider transition-all ${
                  selectedTiers.includes(t) ? `${tierBorderColor[t]} ${tierColor[t]} bg-primary/5` : "border-border text-muted-foreground hover:text-foreground"
                }`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <button onClick={() => refetch()} className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-border text-xs text-foreground hover:bg-secondary/30 transition-colors">
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
          <button onClick={exportRankings} className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-primary text-primary text-xs hover:bg-primary/10 transition-colors">
            <Download className="w-3 h-3" />
            Export CSV
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 p-6 md:p-10">
        <div className="mb-10">
          <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9]">
            CANDIDATE<br /><span className="text-primary">RANKINGS</span>
          </h1>
          <div className="mt-6 w-12 h-[2px] bg-primary" />
        </div>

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

        {topPicks.length > 0 && (
          <div className="border border-primary/30 bg-primary/[0.03] p-5 mb-10">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4 text-primary" />
              <span className="label-caps text-primary text-[10px]">AI Top Picks</span>
            </div>
            <p className="text-foreground text-sm">
              AI recommends: <span className="text-primary font-bold">{topPicks.map((c) => c.name).join(", ")}</span>
            </p>
          </div>
        )}

        {selectedCandidates.length > 0 && (
          <div className="mb-6 border border-border p-4 flex items-center justify-between">
            <span className="text-foreground text-sm">{selectedCandidates.length} candidate{selectedCandidates.length > 1 ? 's' : ''} selected</span>
            <button
              onClick={() => navigate(`/comparison?ids=${selectedCandidates.join(",")}`)}
              className="px-4 py-2 bg-primary text-background text-xs font-bold uppercase tracking-wider hover:bg-primary/90 transition-colors"
            >
              Compare Selected
            </button>
          </div>
        )}

        {isLoading && (
          <div className="border border-border p-10 text-center">
            <p className="text-muted-foreground text-sm animate-pulse">Loading candidates from database…</p>
          </div>
        )}

        <div className="flex flex-col gap-0">
          {filtered.map((c, i) => (
            <div key={c.id}
              className={`flex items-center gap-5 p-5 border border-border transition-all duration-150 hover:bg-secondary/30 hover:border-primary/30 group ${i > 0 ? "-mt-px" : ""}`}
            >
              <input
                type="checkbox"
                checked={selectedCandidates.includes(c.id)}
                onChange={() => toggleCandidate(c.id)}
                disabled={selectedCandidates.length >= 3 && !selectedCandidates.includes(c.id)}
                className="w-4 h-4 accent-primary cursor-pointer"
              />
              <div className={`w-12 h-12 border-2 ${tierBorderColor[c.tier]} flex items-center justify-center shrink-0`}>
                <span className={`font-display font-black text-sm ${tierColor[c.tier]}`}>{c.initials}</span>
              </div>
              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigate(`/candidate/${c.id}`)}>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-display font-bold text-foreground text-sm tracking-tight">{c.name}</span>
                  <span className={`label-caps text-[9px] px-2 py-0.5 border ${tierBorderColor[c.tier]} ${tierColor[c.tier]}`}>TIER {c.tier}</span>
                  {i === 0 && <Trophy className="w-3 h-3 text-primary" />}
                </div>
                <p className="text-muted-foreground text-xs">{c.location || "—"} • {c.matchCount} job match{c.matchCount !== 1 ? 'es' : ''}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-20 h-1.5 bg-border overflow-hidden hidden sm:block">
                  <div className="h-full bg-primary" style={{ width: `${c.score}%` }} />
                </div>
                <span className="font-display font-black text-lg text-foreground w-8 text-right">{c.score}</span>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 cursor-pointer" onClick={() => navigate(`/candidate/${c.id}`)} />
            </div>
          ))}
        </div>

        {!isLoading && filtered.length === 0 && (
          <div className="border border-border p-10 text-center">
            <p className="text-muted-foreground text-sm mb-4">No candidates match your filters.</p>
            <button onClick={() => { setMinScore(0); setSelectedTiers([]); setSearch(""); }} className="text-primary text-xs hover:underline">
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Ranking;
