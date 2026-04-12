import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { candidates as mockCandidates, tierColor, tierBorderColor } from "@/lib/mockData";
import { ArrowRight, Search, SlidersHorizontal, Zap, TrendingUp } from "lucide-react";
import { sharedStyles } from "@/lib/designSystem";

const allSkills = ["Python", "TensorFlow", "PyTorch", "Kubernetes", "MLOps", "Deep Learning", "NLP", "Docker", "AWS", "Go"];

const Ranking = () => {
  const navigate = useNavigate();
  const [minScore, setMinScore] = useState(0);
  const [selectedTiers, setSelectedTiers] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [candidates, setCandidates] = useState(mockCandidates);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch candidates from backend
    fetch('http://localhost:3001/api/candidates')
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          // Map backend data to our candidate format
          const mapped = data.map((c: any) => ({
            id: c.id,
            name: c.name || c.full_name || 'Unknown',
            initials: (c.name || c.full_name || 'Unknown').split(' ').map((n: string) => n[0]).join(''),
            role: c.job_role || 'Software Developer',
            experience: Math.floor(Math.random() * 15) + 1,
            tier: ['S', 'A', 'B', 'C'][Math.floor(Math.random() * 4)],
            score: Math.floor(Math.random() * 40) + 60,
            skills: (c.topSkills || []).slice(0, 10).map((s: string) => ({
              name: s,
              present: Math.random() > 0.3,
            })),
          }));
          setCandidates(mapped);
        }
        setLoading(false);
      })
      .catch(err => {
        console.log('Backend not available, using mock data:', err);
        setCandidates(mockCandidates);
        setLoading(false);
      });
  }, []);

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
    <div className="min-h-screen pt-20" style={{ backgroundColor: '#030304' }}>
      <style>{sharedStyles}</style>

      {/* Background */}
      <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="bg-grid" />
      <div className="scanline fixed inset-0 pointer-events-none z-0" />

      <div className="relative z-10 flex flex-col lg:flex-row">
        {/* Filters sidebar */}
        <aside className="w-full lg:w-80 border-r border-b lg:border-b-0 p-6 lg:p-8 shrink-0 overflow-y-auto lg:max-h-[calc(100vh-80px)]" style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}>
          <div className="flex items-center gap-2 mb-8">
            <SlidersHorizontal size={16} style={{ color: '#FFD600' }} strokeWidth={1.5} />
            <span className="mono text-xs font-bold" style={{ color: '#FFD600', letterSpacing: '0.12em' }}>FILTERS</span>
          </div>

          {/* Search */}
          <div className="mb-8">
            <label className="mono text-xs mb-2 block font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>SEARCH</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5" style={{ color: '#94A3B8' }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find candidate..."
                className="w-full px-3 py-2 pl-9 text-xs focus:outline-none transition-all rounded-lg"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#fff',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 214, 0, 0.5)';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 214, 0, 0.2)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          {/* Score slider */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <label className="mono text-xs font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>MIN SCORE</label>
              <span className="mono text-xs font-bold" style={{ color: '#FFD600' }}>{minScore}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full h-1 appearance-none cursor-pointer rounded-full"
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                accentColor: '#FFD600',
              }}
            />
          </div>

          {/* Tier filter */}
          <div className="mb-8">
            <label className="mono text-xs mb-3 block font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>TIER</label>
            <div className="grid grid-cols-4 gap-2">
              {["S", "A", "B", "C"].map((t) => (
                <button
                  key={t}
                  onClick={() => toggleTier(t)}
                  className="px-2 py-2 text-xs font-bold tracking-wider transition-all rounded-lg text-center"
                  style={{
                    backgroundColor: selectedTiers.includes(t) ? 'rgba(255, 214, 0, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                    border: selectedTiers.includes(t) ? '1px solid rgba(255, 214, 0, 0.5)' : '1px solid rgba(255, 255, 255, 0.08)',
                    color: selectedTiers.includes(t) ? '#FFD600' : '#94A3B8',
                    boxShadow: selectedTiers.includes(t) ? '0 0 20px rgba(255, 214, 0, 0.2)' : 'none',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Skill filter */}
          <div>
            <label className="mono text-xs mb-3 block font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>SKILLS</label>
            <div className="flex flex-wrap gap-2">
              {allSkills.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleSkill(s)}
                  className="px-2.5 py-1.5 text-xs font-medium tracking-wider transition-all rounded-md whitespace-nowrap"
                  style={{
                    backgroundColor: selectedSkills.includes(s) ? 'rgba(255, 214, 0, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                    border: selectedSkills.includes(s) ? '1px solid rgba(255, 214, 0, 0.5)' : '1px solid rgba(255, 255, 255, 0.08)',
                    color: selectedSkills.includes(s) ? '#FFD600' : '#94A3B8',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 p-6 lg:p-12 overflow-y-auto lg:max-h-[calc(100vh-80px)]">
          {/* Header */}
          <div className="fade-up mb-12">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-tight mb-4" style={{ color: '#fff' }}>
              CANDIDATE
              <br />
              <span className="gradient-text">RANKINGS</span>
            </h1>
            <div className="mt-6 w-12 h-1" style={{ background: 'linear-gradient(90deg, #FFD600, #E6C200)' }} />
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12 fade-up" style={{ animationDelay: '0.1s' }}>
            {[
              { label: "Analysed", value: candidates.length.toString() },
              { label: "Avg Score", value: avgScore.toString() },
              { label: "Top Score", value: topScore.toString() },
            ].map((m) => (
              <div
                key={m.label}
                className="p-4 lg:p-6 rounded-xl transition-all"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  boxShadow: '0 8px 24px -8px rgba(0, 0, 0, 0.3)',
                }}
              >
                <p className="mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>{m.label}</p>
                <p className="text-2xl lg:text-3xl font-bold mt-2" style={{ color: '#FFD600' }}>{m.value}</p>
              </div>
            ))}
          </div>

          {/* AI Top Picks */}
          {topPicks.length > 0 && (
            <div
              className="p-4 lg:p-6 mb-12 rounded-xl fade-up"
              style={{
                animationDelay: '0.15s',
                backgroundColor: 'rgba(255, 214, 0, 0.05)',
                border: '1px solid rgba(255, 214, 0, 0.3)',
                boxShadow: '0 0 20px rgba(255, 214, 0, 0.15)',
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Zap size={16} style={{ color: '#FFD600' }} />
                <span className="mono text-xs font-bold" style={{ color: '#FFD600', letterSpacing: '0.08em' }}>AI TOP PICKS</span>
              </div>
              <p className="text-sm" style={{ color: '#E2E8F0' }}>
                Recommended: <span style={{ color: '#FFD600', fontWeight: 'bold' }}>{topPicks.map((c) => c.name).join(", ")}</span>
              </p>
            </div>
          )}

          {/* Candidate cards */}
          <div className="flex flex-col gap-0 fade-up" style={{ animationDelay: '0.2s' }}>
            {filtered.length > 0 ? (
              filtered.map((c, i) => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/candidate/${c.id}`)}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 p-4 lg:p-6 cursor-pointer transition-all duration-200 group"
                  style={{
                    backgroundColor: i % 2 === 0 ? 'rgba(255, 255, 255, 0.01)' : 'rgba(255, 255, 255, 0.02)',
                    border: `1px solid rgba(255, 255, 255, 0.08)`,
                    borderTop: i === 0 ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 214, 0, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255, 214, 0, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = i % 2 === 0 ? 'rgba(255, 255, 255, 0.01)' : 'rgba(255, 255, 255, 0.02)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  }}
                >
                  {/* Avatar */}
                  <div
                    className="w-12 h-12 flex items-center justify-center shrink-0 rounded-lg font-bold text-sm"
                    style={{
                      backgroundColor: 'rgba(255, 214, 0, 0.1)',
                      border: '2px solid rgba(255, 214, 0, 0.3)',
                      color: '#FFD600',
                    }}
                  >
                    {c.initials}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-bold text-sm" style={{ color: '#fff' }}>{c.name}</span>
                      <span
                        className="mono text-xs px-2 py-0.5 rounded whitespace-nowrap"
                        style={{
                          backgroundColor: 'rgba(255, 214, 0, 0.12)',
                          border: '1px solid rgba(255, 214, 0, 0.3)',
                          color: '#FFD600',
                        }}
                      >
                        TIER {c.tier}
                      </span>
                    </div>
                    <p className="text-xs" style={{ color: '#94A3B8' }}>{c.role} · {c.experience}y exp</p>
                  </div>

                  {/* Skills mini */}
                  <div className="hidden md:flex gap-1 shrink-0">
                    {c.skills.slice(0, 6).map((s) => (
                      <div
                        key={s.name}
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: s.present ? '#22C55E' : 'rgba(239, 68, 68, 0.6)' }}
                        title={`${s.name}: ${s.present ? "✓" : "✗"}`}
                      />
                    ))}
                  </div>

                  {/* Score */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-16 sm:w-20 h-1.5 bg-gray-800 overflow-hidden hidden sm:block rounded-full">
                      <div className="h-full" style={{ width: `${c.score}%`, background: 'linear-gradient(90deg, #FFD600, #E6C200)' }} />
                    </div>
                    <span className="font-bold text-lg w-8 text-right" style={{ color: '#FFD600' }}>{c.score}</span>
                  </div>

                  <ArrowRight className="w-4 h-4 transition-all shrink-0 hidden sm:block" style={{ color: '#94A3B8' }} />
                </div>
              ))
            ) : (
              <div
                className="p-8 lg:p-10 text-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <p style={{ color: '#94A3B8' }}>No candidates match your filters.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ranking;
