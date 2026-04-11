import { useState } from "react";
import { ArrowRight, Loader, CheckCircle, Zap, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";

const API = "http://localhost:8000/api/v1/agent2";

// ── Single skill tester ───────────────────────────────────────────────────────
const SkillTester = () => {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const test = async (skill?: string) => {
    const s = skill || input;
    if (!s.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API}/normalize/skill`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skill: s }),
      });
      setResult(await res.json());
    } catch { setResult({ error: "API unreachable" }); }
    setLoading(false);
  };

  const examples = ["ReactJS", "K8s", "postgres", "TF", "nodejs", "ML", "CI/CD", "JS", "tensorflow2", "kube", "unknown-skill-xyz"];

  return (
    <div className="border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-1.5 bg-primary" />
        <span className="label-caps text-foreground text-[11px]">Test Single Skill Normalization</span>
      </div>

      <div className="flex gap-3 mb-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && test()}
          placeholder="Type any skill e.g. ReactJS, K8s, postgres..."
          className="flex-1 bg-secondary border border-border px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
        />
        <button onClick={() => test()}
          className="px-5 border border-primary text-primary font-display font-black text-sm uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2">
          {loading ? <Loader className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          TEST
        </button>
      </div>

      {/* Quick examples */}
      <div className="flex flex-wrap gap-2 mb-4">
        {examples.map((e) => (
          <button key={e} onClick={() => { setInput(e); test(e); }}
            className="px-2.5 py-1 border border-border text-[10px] text-muted-foreground hover:text-primary hover:border-primary transition-colors uppercase tracking-wider">
            {e}
          </button>
        ))}
      </div>

      {/* Result */}
      {result && (
        <div className={`border p-4 mt-2 ${result.is_new ? "border-yellow-500/30 bg-yellow-500/[0.03]" : "border-green-500/30 bg-green-500/[0.03]"}`}>
          {result.error ? (
            <p className="text-red-400 text-sm">{result.error}</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="label-caps text-muted-foreground text-[9px] mb-1">Raw Input</p>
                <p className="text-foreground font-mono text-sm">"{result.raw}"</p>
              </div>
              <div>
                <p className="label-caps text-muted-foreground text-[9px] mb-1">Normalized</p>
                <p className={`font-display font-black text-sm ${result.is_new ? "text-yellow-400" : "text-primary"}`}>
                  "{result.normalized}"
                </p>
              </div>
              <div>
                <p className="label-caps text-muted-foreground text-[9px] mb-1">Confidence</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-border">
                    <div className={`h-full ${result.confidence >= 0.8 ? "bg-green-500" : result.confidence >= 0.5 ? "bg-yellow-400" : "bg-red-400"}`}
                      style={{ width: `${result.confidence * 100}%` }} />
                  </div>
                  <span className="text-foreground text-xs font-bold">{(result.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>
              <div>
                <p className="label-caps text-muted-foreground text-[9px] mb-1">Status</p>
                {result.is_new
                  ? <span className="flex items-center gap-1 text-yellow-400 text-xs"><AlertTriangle className="w-3 h-3" /> New / Unknown</span>
                  : <span className="flex items-center gap-1 text-green-400 text-xs"><CheckCircle className="w-3 h-3" /> Matched</span>
                }
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Batch normalizer ──────────────────────────────────────────────────────────
const BatchNormalizer = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const runBatch = async () => {
    setLoading(true);
    setResults(null);
    try {
      const res = await fetch(`${API}/normalize/batch/all`, { method: "POST" });
      setResults(await res.json());
    } catch { setResults({ error: "API unreachable" }); }
    setLoading(false);
  };

  return (
    <div className="border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-primary" />
          <span className="label-caps text-foreground text-[11px]">Run Agent 2 on All Candidates</span>
        </div>
        <button onClick={runBatch} disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 border border-primary text-primary font-display font-black text-xs uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-all disabled:opacity-50">
          {loading ? <><Loader className="w-3.5 h-3.5 animate-spin" /> Running…</> : <><Zap className="w-3.5 h-3.5" /> Run Now</>}
        </button>
      </div>

      <p className="text-muted-foreground text-xs mb-4">
        Normalizes skills for every candidate in the database. Shows what was matched, inferred, and flagged as new.
      </p>

      {results?.error && <p className="text-red-400 text-sm">{results.error}</p>}

      {results && !results.error && (
        <div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: "Candidates Processed", value: results.processed },
              { label: "Total Skills Normalized", value: results.results?.reduce((a: number, r: any) => a + r.stats.total, 0) },
              { label: "Skills Inferred", value: results.results?.reduce((a: number, r: any) => a + r.stats.inferred, 0) },
            ].map((m) => (
              <div key={m.label} className="border border-border p-4">
                <p className="label-caps text-muted-foreground text-[9px] mb-1">{m.label}</p>
                <p className="font-display font-black text-2xl text-primary">{m.value}</p>
              </div>
            ))}
          </div>

          <div className="border border-border">
            {results.results?.map((r: any, i: number) => (
              <div key={r.candidate_id} className={i > 0 ? "border-t border-border" : ""}>
                <div className="flex items-center justify-between px-4 py-3 hover:bg-secondary/30 cursor-pointer transition-colors"
                  onClick={() => setExpanded(expanded === r.candidate_id ? null : r.candidate_id)}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 border border-primary/30 flex items-center justify-center">
                      <span className="text-primary font-display font-black text-xs">{i + 1}</span>
                    </div>
                    <div>
                      <p className="text-foreground text-xs font-mono">{r.candidate_id.slice(0, 8)}…</p>
                      <p className="text-muted-foreground text-[10px]">{r.stats.total} skills · {r.stats.inferred} inferred · {r.stats.new} new</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex gap-3 text-[10px]">
                      <span className="text-green-400">{r.stats.matched} matched</span>
                      {r.stats.inferred > 0 && <span className="text-primary">{r.stats.inferred} inferred</span>}
                      {r.stats.new > 0 && <span className="text-yellow-400">{r.stats.new} new</span>}
                    </div>
                    {expanded === r.candidate_id ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </div>
                {expanded === r.candidate_id && (
                  <div className="px-4 pb-4 bg-secondary/20 border-t border-border">
                    <div className="grid grid-cols-4 gap-3 mt-3">
                      {[
                        { label: "Total Skills", value: r.stats.total, color: "text-foreground" },
                        { label: "Matched", value: r.stats.matched, color: "text-green-400" },
                        { label: "Inferred", value: r.stats.inferred, color: "text-primary" },
                        { label: "Unknown", value: r.stats.new, color: "text-yellow-400" },
                      ].map((s) => (
                        <div key={s.label} className="border border-border p-3">
                          <p className="label-caps text-muted-foreground text-[9px] mb-1">{s.label}</p>
                          <p className={`font-display font-black text-xl ${s.color}`}>{s.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Inference demo ────────────────────────────────────────────────────────────
const InferenceDemo = () => {
  const rules = [
    { requires: ["TensorFlow", "PyTorch"],   infers: "Deep Learning",          conf: 90 },
    { requires: ["TensorFlow"],              infers: "Machine Learning",        conf: 85 },
    { requires: ["React", "TypeScript"],     infers: "Frontend Development",    conf: 88 },
    { requires: ["React", "Node.js"],        infers: "Full Stack Development",  conf: 85 },
    { requires: ["Kubernetes", "Docker"],    infers: "Container Orchestration", conf: 90 },
    { requires: ["AWS", "Terraform"],        infers: "Cloud Infrastructure",    conf: 88 },
    { requires: ["Python", "TensorFlow"],    infers: "MLOps",                   conf: 75 },
    { requires: ["Kubernetes", "CI/CD"],     infers: "DevOps",                  conf: 88 },
    { requires: ["React Native"],            infers: "Mobile Development",      conf: 90 },
  ];

  return (
    <div className="border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-1.5 bg-primary" />
        <span className="label-caps text-foreground text-[11px]">Skill Inference Rules</span>
      </div>
      <p className="text-muted-foreground text-xs mb-4">
        When a candidate has these skills, Agent 2 automatically adds the inferred skill to their profile.
      </p>
      <div className="border border-border">
        <div className="grid grid-cols-3 border-b border-border px-4 py-2">
          <span className="label-caps text-muted-foreground text-[9px]">Candidate Has</span>
          <span className="label-caps text-muted-foreground text-[9px] text-center">Agent 2 Infers</span>
          <span className="label-caps text-muted-foreground text-[9px] text-right">Confidence</span>
        </div>
        {rules.map((r, i) => (
          <div key={i} className={`grid grid-cols-3 items-center px-4 py-3 ${i > 0 ? "border-t border-border" : ""} hover:bg-secondary/20 transition-colors`}>
            <div className="flex flex-wrap gap-1">
              {r.requires.map((s) => (
                <span key={s} className="px-2 py-0.5 border border-border text-[10px] text-muted-foreground uppercase tracking-wider">{s}</span>
              ))}
            </div>
            <div className="flex justify-center">
              <span className="px-3 py-1 border border-primary/40 text-primary text-[10px] uppercase tracking-wider font-medium">
                + {r.infers}
              </span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <div className="w-16 h-1 bg-border">
                <div className="h-full bg-primary" style={{ width: `${r.conf}%` }} />
              </div>
              <span className="text-foreground text-xs font-bold">{r.conf}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
const Agent2Test = () => (
  <div className="p-6 md:p-10 max-w-5xl">
    <div className="mb-10">
      <span className="label-caps text-primary text-[10px]">Agent 2 — Live Test</span>
      <h1 className="font-display font-black text-4xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9] mt-2">
        SKILL<br /><span className="text-primary">NORMALIZER</span>
      </h1>
      <p className="mt-4 text-muted-foreground text-sm max-w-lg">
        Test Agent 2 live. See how raw skills get normalized, aliases resolved, and higher-level skills inferred.
      </p>
      <div className="mt-6 w-12 h-[2px] bg-primary" />
    </div>

    <div className="flex flex-col gap-6">
      <SkillTester />
      <InferenceDemo />
      <BatchNormalizer />
    </div>
  </div>
);

export default Agent2Test;
