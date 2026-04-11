import { useState } from "react";
import { Loader, Zap, Target, ArrowRight, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";

const API = "http://localhost:8000/api/v1/agent3";

const tierColor: Record<string, string> = { S: "text-primary border-primary", A: "text-green-400 border-green-400", B: "text-yellow-400 border-yellow-400", C: "text-muted-foreground border-muted-foreground" };
const tierBg: Record<string, string> = { S: "bg-primary/5", A: "bg-green-500/5", B: "bg-yellow-400/5", C: "bg-secondary/20" };

// ── Custom match tester ───────────────────────────────────────────────────────
const CustomMatcher = () => {
  const [candidateSkills, setCandidateSkills] = useState("React, TypeScript, Node.js, Python, AWS, Docker");
  const [expYears, setExpYears] = useState("4");
  const [projectCount, setProjectCount] = useState("3");
  const [requiredSkills, setRequiredSkills] = useState("React, TypeScript, Node.js");
  const [preferredSkills, setPreferredSkills] = useState("GraphQL, Docker, AWS");
  const [jobTitle, setJobTitle] = useState("Senior Frontend Engineer");
  const [threshold, setThreshold] = useState(0.65);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true); setResult(null);
    try {
      const res = await fetch(`${API}/match/custom`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate_skills: candidateSkills.split(",").map(s => s.trim()).filter(Boolean),
          experience_years: parseFloat(expYears) || 0,
          project_count:    parseInt(projectCount) || 0,
          required_skills:  requiredSkills.split(",").map(s => s.trim()).filter(Boolean),
          preferred_skills: preferredSkills.split(",").map(s => s.trim()).filter(Boolean),
          job_title:        jobTitle,
          threshold:        threshold,
        }),
      });
      setResult(await res.json());
    } catch { setResult({ error: "API unreachable — is FastAPI running?" }); }
    setLoading(false);
  };

  const presets = [
    { label: "ML Engineer", candidate: "Python, TensorFlow, PyTorch, Docker, AWS", req: "Python, TensorFlow, MLOps", pref: "Kubernetes, Spark", exp: "5" },
    { label: "DevOps Lead",  candidate: "Kubernetes, Terraform, AWS, Docker, CI/CD", req: "Kubernetes, Terraform, AWS", pref: "GCP, Ansible", exp: "7" },
    { label: "Weak Match",   candidate: "HTML, CSS, Photoshop", req: "React, TypeScript, Node.js", pref: "GraphQL, Docker", exp: "1" },
  ];
  return (
    <div className="border border-border p-6">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-1.5 h-1.5 bg-primary" />
        <span className="label-caps text-foreground text-[11px]">Custom Match Test — No DB Needed</span>
      </div>

      {/* Presets */}
      <div className="flex gap-2 mb-6">
        <span className="label-caps text-muted-foreground text-[10px] self-center">Presets:</span>
        {presets.map((p) => (
          <button key={p.label} onClick={() => { setCandidateSkills(p.candidate); setRequiredSkills(p.req); setPreferredSkills(p.pref); setExpYears(p.exp); setJobTitle(p.label); }}
            className="px-3 py-1.5 border border-border text-[10px] text-muted-foreground hover:text-primary hover:border-primary transition-colors uppercase tracking-wider">
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="label-caps text-muted-foreground text-[10px] mb-2 block">Candidate Skills (comma separated)</label>
          <textarea value={candidateSkills} onChange={(e) => setCandidateSkills(e.target.value)} rows={3}
            className="w-full bg-secondary border border-border p-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors resize-none" />
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <label className="label-caps text-muted-foreground text-[10px] mb-2 block">Job Title</label>
            <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}
              className="w-full bg-secondary border border-border p-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="label-caps text-muted-foreground text-[10px] mb-2 block">Experience Years</label>
            <input type="number" value={expYears} onChange={(e) => setExpYears(e.target.value)} min="0" max="30"
              className="w-full bg-secondary border border-border p-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="label-caps text-muted-foreground text-[10px] mb-2 block">Projects Count (complexity)</label>
            <input type="number" value={projectCount} onChange={(e) => setProjectCount(e.target.value)} min="0" max="20"
              className="w-full bg-secondary border border-border p-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
        </div>

      {/* Threshold slider */}
      <div className="mb-4 border border-border p-4">
        <div className="flex items-center justify-between mb-2">
          <label className="label-caps text-foreground text-[10px]">
            Matching Threshold: <span className="text-primary">{threshold.toFixed(2)}</span>
          </label>
          <div className="flex gap-3 text-[10px]">
            <span className={threshold < 0.6 ? "text-primary" : "text-muted-foreground"}>← High Recall</span>
            <span className={threshold > 0.75 ? "text-primary" : "text-muted-foreground"}>High Precision →</span>
          </div>
        </div>
        <input type="range" min={0.4} max={0.9} step={0.05} value={threshold}
          onChange={(e) => setThreshold(parseFloat(e.target.value))}
          className="w-full accent-[hsl(14,100%,50%)] h-1 bg-border appearance-none cursor-pointer" />
        <p className="text-muted-foreground text-[10px] mt-1">
          {threshold < 0.6 ? "More lenient — matches similar skills even if not exact" :
           threshold > 0.75 ? "Strict — only very close skill matches count" :
           "Balanced — recommended for most use cases"}
        </p>
      </div>        <div>
          <label className="label-caps text-muted-foreground text-[10px] mb-2 block">Required Skills (70% weight)</label>
          <textarea value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)} rows={2}
            className="w-full bg-secondary border border-border p-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors resize-none" />
        </div>
        <div>
          <label className="label-caps text-muted-foreground text-[10px] mb-2 block">Preferred Skills (30% weight)</label>
          <textarea value={preferredSkills} onChange={(e) => setPreferredSkills(e.target.value)} rows={2}
            className="w-full bg-secondary border border-border p-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors resize-none" />
        </div>
      </div>

      <button onClick={run} disabled={loading}
        className="flex items-center gap-2 px-6 py-3 border border-primary text-primary font-display font-black text-sm uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-all disabled:opacity-50">
        {loading ? <><Loader className="w-4 h-4 animate-spin" /> Matching…</> : <><Target className="w-4 h-4" /> Run Match</>}
      </button>

      {/* Result */}
      {result && !result.error && (
        <div className={`mt-6 border p-6 ${tierBg[result.tier]}`}>
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="label-caps text-muted-foreground text-[10px] mb-1">Match Score</p>
              <p className="font-display font-black text-6xl text-foreground">{result.match_score}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className={`px-4 py-2 border-2 ${tierColor[result.tier]}`}>
                <p className="label-caps text-[10px]">Tier</p>
                <p className={`font-display font-black text-3xl ${tierColor[result.tier].split(" ")[0]}`}>{result.tier}</p>
              </div>
              <p className="text-muted-foreground text-[10px]">⚡ {result.latency_ms}ms · threshold {result.threshold_used}</p>
            </div>
          </div>

          {/* Score breakdown */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: "Required Match", value: `${result.required_score}%`, sub: "70% weight" },
              { label: "Preferred Match", value: `${result.preferred_score}%`, sub: "30% weight" },
              { label: "Exp. Boost", value: `+${result.experience_boost}`, sub: "bonus points" },
            ].map((m) => (
              <div key={m.label} className="border border-border p-4">
                <p className="label-caps text-muted-foreground text-[9px] mb-1">{m.label}</p>
                <p className="font-display font-black text-xl text-foreground">{m.value}</p>
                <p className="text-muted-foreground text-[10px]">{m.sub}</p>
              </div>
            ))}
          </div>

          {/* Matched skills */}
          {result.matched_required?.length > 0 && (
            <div className="mb-4">
              <p className="label-caps text-green-400 text-[10px] mb-2">Matched Required Skills</p>
              <div className="flex flex-wrap gap-2">
                {result.matched_required.map((s: string) => (
                  <span key={s} className="px-3 py-1 border border-green-500/40 text-green-400 text-xs uppercase tracking-wider">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Missing skills */}
          {result.missing_skills?.length > 0 && (
            <div className="mb-4">
              <p className="label-caps text-red-400 text-[10px] mb-2">Missing Skills (Skill Gaps)</p>
              <div className="flex flex-wrap gap-2">
                {result.missing_skills.map((s: string) => (
                  <span key={s} className="px-3 py-1 border border-red-500/40 text-red-400 text-xs uppercase tracking-wider">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Upskill paths */}
          {result.upskill_paths?.length > 0 && (
            <div>
              <p className="label-caps text-primary text-[10px] mb-3">Upskilling Recommendations</p>
              <div className="flex flex-col gap-2">
                {result.upskill_paths.map((u: any) => (
                  <div key={u.missing_skill} className="flex items-center gap-3 border border-border px-4 py-2">
                    <span className="text-red-400 text-xs uppercase tracking-wider w-32 shrink-0">{u.missing_skill}</span>
                    <ArrowRight className="w-3 h-3 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground text-xs">Learn first: {u.learn_first.join(", ")}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {result?.error && <p className="mt-4 text-red-400 text-sm">{result.error}</p>}
    </div>
  );
};

// ── Full DB match ─────────────────────────────────────────────────────────────
const FullDBMatcher = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const runAll = async () => {
    setLoading(true); setResult(null);
    try {
      const res = await fetch(`${API}/match/all/all`, { method: "POST" });
      setResult(await res.json());
    } catch { setResult({ error: "API unreachable" }); }
    setLoading(false);
  };

  return (
    <div className="border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 bg-primary" />
            <span className="label-caps text-foreground text-[11px]">Match All Candidates × All Jobs</span>
          </div>
          <p className="text-muted-foreground text-xs">Runs Agent 3 on every candidate-job pair and saves scores to DB.</p>
        </div>
        <button onClick={runAll} disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 border border-primary text-primary font-display font-black text-xs uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-all disabled:opacity-50">
          {loading ? <><Loader className="w-3.5 h-3.5 animate-spin" /> Running…</> : <><Zap className="w-3.5 h-3.5" /> Run Full Matrix</>}
        </button>
      </div>

      {result?.error && <p className="text-red-400 text-sm">{result.error}</p>}

      {result && !result.error && (
        <div className="mt-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Jobs Processed",   value: result.jobs_processed },
              { label: "Candidates",       value: result.candidates },
              { label: "Matches Saved",    value: result.total_matches },
            ].map((m) => (
              <div key={m.label} className="border border-border p-4">
                <p className="label-caps text-muted-foreground text-[9px] mb-1">{m.label}</p>
                <p className="font-display font-black text-2xl text-primary">{m.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 border border-green-500/30 bg-green-500/[0.03] p-4">
            <p className="text-green-400 text-sm">
              ✓ All match scores saved to PostgreSQL. Rankings page now shows live scores.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// ── How it works ──────────────────────────────────────────────────────────────
const HowItWorks = () => (
  <div className="border border-border p-6">
    <div className="flex items-center gap-2 mb-4">
      <div className="w-1.5 h-1.5 bg-primary" />
      <span className="label-caps text-foreground text-[11px]">How Agent 3 Scores</span>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[
        { step: "01", title: "Semantic Embedding", desc: "Converts every skill to a 384-dim vector using all-MiniLM-L6-v2. 'ReactJS' and 'React' land near each other in vector space." },
        { step: "02", title: "Weighted Scoring", desc: "Required skills = 70% of score. Preferred skills = 30%. Experience years add up to +7.5 bonus points." },
        { step: "03", title: "Gap Analysis", desc: "Missing required skills are identified. Upskilling paths are generated showing what to learn to close each gap." },
      ].map((s) => (
        <div key={s.step} className="border border-border p-5">
          <p className="font-display font-black text-3xl text-primary/30 mb-2">{s.step}</p>
          <p className="font-display font-bold text-foreground text-sm mb-2">{s.title}</p>
          <p className="text-muted-foreground text-xs leading-relaxed">{s.desc}</p>
        </div>
      ))}
    </div>
    <div className="mt-4 border border-border p-4">
      <p className="label-caps text-muted-foreground text-[10px] mb-2">Tier Thresholds</p>
      <div className="flex gap-4">
        {[{ tier: "S", range: "90–100", color: "text-primary" }, { tier: "A", range: "80–89", color: "text-green-400" }, { tier: "B", range: "70–79", color: "text-yellow-400" }, { tier: "C", range: "0–69", color: "text-muted-foreground" }].map((t) => (
          <div key={t.tier} className="flex items-center gap-2">
            <span className={`font-display font-black text-lg ${t.color}`}>{t.tier}</span>
            <span className="text-muted-foreground text-xs">{t.range}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ── Main ──────────────────────────────────────────────────────────────────────
const Agent3Test = () => (
  <div className="p-6 md:p-10 max-w-5xl">
    <div className="mb-10">
      <span className="label-caps text-primary text-[10px]">Agent 3 — Live Test</span>
      <h1 className="font-display font-black text-4xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9] mt-2">
        SEMANTIC<br /><span className="text-primary">MATCHER</span>
      </h1>
      <p className="mt-4 text-muted-foreground text-sm max-w-lg">
        Test semantic job matching. Goes beyond keywords — understands that "ReactJS" matches "React" and "ML Engineering" matches "Machine Learning".
      </p>
      <div className="mt-6 w-12 h-[2px] bg-primary" />
    </div>
    <div className="flex flex-col gap-6">
      <HowItWorks />
      <CustomMatcher />
      <FullDBMatcher />
    </div>
  </div>
);

export default Agent3Test;
