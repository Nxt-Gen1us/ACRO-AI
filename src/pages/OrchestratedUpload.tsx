import { useState, useRef, useEffect } from "react";
import { Upload, FileText, X, Loader, CheckCircle, ChevronDown, ChevronUp, Trophy, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:8000/api/v1";
const ALLOWED = ["pdf", "docx", "doc", "txt"];
const fmt = (b: number) => b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;
const tierColor: Record<string, string> = { S: "text-primary border-primary", A: "text-green-400 border-green-400", B: "text-yellow-400 border-yellow-400", C: "text-muted-foreground border-muted-foreground" };
const tierBg: Record<string, string> = { S: "bg-primary/5", A: "bg-green-500/5", B: "bg-yellow-400/5", C: "bg-secondary/20" };
interface FileItem { id: string; file: File; }

const AgentStep = ({ num, label, status }: { num: number; label: string; status: "waiting" | "running" | "done" }) => (
  <div className="flex items-center gap-2">
    <div className={`w-7 h-7 border-2 flex items-center justify-center shrink-0 ${status === "done" ? "border-green-400" : status === "running" ? "border-primary" : "border-border"}`}>
      {status === "done" && <CheckCircle className="w-3.5 h-3.5 text-green-400" />}
      {status === "running" && <Loader className="w-3.5 h-3.5 text-primary animate-spin" />}
      {status === "waiting" && <span className="text-muted-foreground text-xs font-bold">{num}</span>}
    </div>
    <span className={`text-xs uppercase tracking-wider font-medium ${status === "running" ? "text-primary" : status === "done" ? "text-green-400" : "text-muted-foreground"}`}>{label}</span>
  </div>
);

const ResultCard = ({ result, rank }: { result: any; rank: number }) => {
  const [open, setOpen] = useState(rank <= 2);
  const a1 = result.agent1 || {};
  const a2 = result.agent2 || {};
  const a3 = result.agent3 || {};
  const tier = a3.tier || "C";
  const score = a3.match_score ?? 0;
  const hasError = result.status === "error";
  return (
    <div className={`border transition-all ${hasError ? "border-red-500/30" : tierColor[tier].split(" ")[1]}`}>
      <div className={`flex items-center gap-4 p-5 cursor-pointer hover:bg-secondary/20 transition-colors ${!hasError ? tierBg[tier] : "bg-red-500/5"}`} onClick={() => setOpen(!open)}>
        <div className={`w-10 h-10 border-2 flex items-center justify-center shrink-0 font-display font-black text-sm ${hasError ? "border-red-400 text-red-400" : tierColor[tier]}`}>
          {rank === 1 ? <Trophy className="w-5 h-5" /> : rank}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-0.5 flex-wrap">
            <span className="font-display font-bold text-foreground text-sm">{a1.name || result.filename}</span>
            {!hasError && <span className={`label-caps text-[9px] px-2 py-0.5 border ${tierColor[tier]}`}>TIER {tier}</span>}
            {hasError && <span className="label-caps text-[9px] text-red-400 border border-red-400/40 px-2 py-0.5">FAILED</span>}
          </div>
          <p className="text-muted-foreground text-xs truncate">{a1.email || ""}{a1.location ? ` - ${a1.location}` : ""}</p>
        </div>
        {!hasError && score > 0 && (
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-20 h-1.5 bg-border hidden sm:block overflow-hidden">
              <div className={`h-full ${score >= 90 ? "bg-primary" : score >= 80 ? "bg-green-500" : score >= 70 ? "bg-yellow-400" : "bg-muted-foreground"}`} style={{ width: `${score}%` }} />
            </div>
            <span className="font-display font-black text-xl text-foreground w-10 text-right">{score}</span>
          </div>
        )}
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
      </div>
      {open && (
        <div className="border-t border-border p-5 space-y-4">
          {hasError && <p className="text-red-400 text-sm">{result.error}</p>}
          <div className="grid grid-cols-3 gap-3">
            <div className="border border-border p-4">
              <p className="label-caps text-[9px] text-primary mb-3">Agent 1 - Parser</p>
              <div className="space-y-1 text-xs">
                <p className="text-muted-foreground">Skills: <span className="text-foreground font-bold">{a1.skills_raw?.length ?? 0}</span></p>
                <p className="text-muted-foreground">Experience: <span className="text-foreground font-bold">{a1.experience?.length ?? 0} roles</span></p>
                <p className="text-muted-foreground">Projects: <span className="text-foreground font-bold">{a1.projects?.length ?? 0}</span></p>
                {a1.latency_ms && <p className="text-muted-foreground">latency: {a1.latency_ms}ms</p>}
              </div>
            </div>
            <div className="border border-border p-4">
              <p className="label-caps text-[9px] text-green-400 mb-3">Agent 2 - Normalizer</p>
              <div className="space-y-1 text-xs">
                <p className="text-muted-foreground">Matched: <span className="text-green-400 font-bold">{a2.stats?.matched ?? "n/a"}</span></p>
                <p className="text-muted-foreground">Inferred: <span className="text-primary font-bold">{a2.stats?.inferred ?? "n/a"}</span></p>
                <p className="text-muted-foreground">New: <span className="text-yellow-400 font-bold">{a2.stats?.new ?? "n/a"}</span></p>
                {a2.latency_ms && <p className="text-muted-foreground">latency: {a2.latency_ms}ms</p>}
              </div>
            </div>
            <div className="border border-border p-4">
              <p className="label-caps text-[9px] text-yellow-400 mb-3">Agent 3 - Matcher</p>
              <div className="space-y-1 text-xs">
                <p className="text-muted-foreground">Score: <span className="text-primary font-black text-base">{score}</span></p>
                <p className="text-muted-foreground">Required: <span className="text-foreground font-bold">{a3.required_score ?? "n/a"}%</span></p>
                <p className="text-muted-foreground">Preferred: <span className="text-foreground font-bold">{a3.preferred_score ?? "n/a"}%</span></p>
                <p className="text-muted-foreground">Exp boost: <span className="text-foreground font-bold">+{a3.experience_boost ?? 0}</span></p>
              </div>
            </div>
          </div>
          {a3.matched_required?.length > 0 && (
            <div>
              <p className="label-caps text-green-400 text-[9px] mb-2">Matched Required Skills</p>
              <div className="flex flex-wrap gap-1.5">{a3.matched_required.map((s: string) => <span key={s} className="px-2.5 py-1 border border-green-500/40 text-green-400 text-[10px] uppercase">{s}</span>)}</div>
            </div>
          )}
          {a3.missing_skills?.length > 0 && (
            <div>
              <p className="label-caps text-red-400 text-[9px] mb-2">Missing Skills</p>
              <div className="flex flex-wrap gap-1.5">{a3.missing_skills.map((s: string) => <span key={s} className="px-2.5 py-1 border border-red-500/40 text-red-400 text-[10px] uppercase">{s}</span>)}</div>
            </div>
          )}
          {a3.upskill_paths?.length > 0 && (
            <div>
              <p className="label-caps text-primary text-[9px] mb-2">Upskilling Paths</p>
              <div className="space-y-1">{a3.upskill_paths.slice(0, 3).map((u: any) => (
                <div key={u.missing_skill} className="flex items-center gap-2 text-xs">
                  <span className="text-red-400 w-28 shrink-0">{u.missing_skill}</span>
                  <ArrowRight className="w-3 h-3 text-muted-foreground shrink-0" />
                  <span className="text-muted-foreground">{u.learn_first?.join(", ")}</span>
                </div>
              ))}</div>
            </div>
          )}
          {result.trace?.length > 0 && (
            <div>
              <p className="label-caps text-muted-foreground text-[9px] mb-2">Execution Trace</p>
              <div className="space-y-1">{result.trace.map((t: any, i: number) => (
                <div key={i} className="flex items-center gap-3 text-[10px]">
                  <span className={`w-2 h-2 shrink-0 ${t.status?.includes("success") ? "bg-green-400" : t.status?.includes("degraded") ? "bg-yellow-400" : "bg-red-400"}`} />
                  <span className="text-muted-foreground w-44 shrink-0">{t.agent}</span>
                  <span className="text-foreground flex-1 truncate">{t.detail}</span>
                  <span className="text-muted-foreground shrink-0">{t.latency_ms}ms</span>
                </div>
              ))}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const OrchestratedUpload = () => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [threshold, setThreshold] = useState(0.65);
  const [running, setRunning] = useState(false);
  const [agentStep, setAgentStep] = useState<0 | 1 | 2 | 3>(0);
  const [results, setResults] = useState<any[]>([]);
  const [pipelineStats, setPipelineStats] = useState<any>(null);

  useEffect(() => {
    fetch("http://localhost:3001/api/jobs").then(r => r.json()).then(data => { setJobs(data); if (data.length) setSelectedJobId(data[0].id); }).catch(() => {});
  }, []);

  const addFiles = (fl: FileList) => {
    const items: FileItem[] = Array.from(fl).filter(f => ALLOWED.includes(f.name.split(".").pop()?.toLowerCase() || "")).slice(0, 50 - files.length).map(f => ({ id: crypto.randomUUID(), file: f }));
    setFiles(prev => [...prev, ...items]);
  };

  const runPipeline = async () => {
    if (!files.length) return;
    setRunning(true); setResults([]); setPipelineStats(null); setAgentStep(1);
    try {
      const form = new FormData();
      files.forEach(f => form.append("files", f.file));
      if (selectedJobId) form.append("job_id", selectedJobId);
      form.append("threshold", threshold.toString());
      setAgentStep(2);
      const res = await fetch(`${API}/orchestrate/batch`, { method: "POST", body: form });
      if (!res.ok) { const e = await res.json(); throw new Error(e.detail || "Pipeline failed"); }
      setAgentStep(3);
      const data = await res.json();
      await new Promise(r => setTimeout(r, 400));
      setResults(data.results || []);
      setPipelineStats({ total: data.total, succeeded: data.succeeded, failed: data.failed, latency_ms: data.total_latency_ms });
    } catch (e: any) {
      setResults([{ status: "error", filename: "Pipeline Error", error: e.message, agent1: {}, agent2: {}, agent3: {} }]);
    }
    setAgentStep(0); setRunning(false);
  };

  const topResult = [...results].filter(r => r.status !== "error").sort((a, b) => (b.agent3?.match_score ?? 0) - (a.agent3?.match_score ?? 0))[0];

  return (
    <div className="min-h-screen bg-background p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <span className="label-caps text-primary text-[10px]">Full 3-Agent Pipeline</span>
          <h1 className="font-display font-black text-4xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9] mt-2">ORCHESTRATED<br /><span className="text-primary">UPLOAD</span></h1>
          <p className="mt-4 text-muted-foreground text-sm max-w-lg">Upload resumes. Agent 1 parses, Agent 2 normalizes, Agent 3 matches. All automatic.</p>
          <div className="mt-6 w-12 h-[2px] bg-primary" />
        </div>
        <div className="border border-border p-5 mb-8">
          <div className="flex items-center gap-6 flex-wrap">
            <AgentStep num={1} label="Agent 1 - Parse" status={agentStep === 1 ? "running" : agentStep > 1 ? "done" : "waiting"} />
            <div className="w-8 h-[1px] bg-border hidden sm:block" />
            <AgentStep num={2} label="Agent 2 - Normalize" status={agentStep === 2 ? "running" : agentStep > 2 ? "done" : "waiting"} />
            <div className="w-8 h-[1px] bg-border hidden sm:block" />
            <AgentStep num={3} label="Agent 3 - Match" status={agentStep === 3 ? "running" : agentStep > 3 ? "done" : "waiting"} />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3"><div className="w-1.5 h-1.5 bg-primary" /><span className="label-caps text-foreground text-[11px]">Resumes</span></div>
            <div onDragOver={e => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={e => { e.preventDefault(); setIsDragging(false); addFiles(e.dataTransfer.files); }} onClick={() => inputRef.current?.click()}
              className={`flex flex-col items-center justify-center gap-3 min-h-[160px] border-2 border-dashed cursor-pointer transition-all ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
              <Upload className={`w-6 h-6 ${isDragging ? "text-primary" : "text-muted-foreground"}`} strokeWidth={1.5} />
              <p className="font-display font-black text-sm uppercase tracking-tight text-foreground">DROP <span className="text-primary">RESUMES</span></p>
              <p className="text-muted-foreground text-[10px] uppercase tracking-widest">PDF DOCX TXT up to 50 files</p>
              <input ref={inputRef} type="file" multiple accept=".pdf,.docx,.doc,.txt" className="hidden" onChange={e => e.target.files && addFiles(e.target.files)} />
            </div>
            {files.length > 0 && (
              <div className="mt-2 border border-border">
                {files.map((f, i) => (
                  <div key={f.id} className={`flex items-center gap-3 px-4 py-2.5 ${i > 0 ? "border-t border-border" : ""}`}>
                    <FileText className="w-3.5 h-3.5 text-primary/70 shrink-0" strokeWidth={1.5} />
                    <span className="text-sm text-foreground truncate flex-1">{f.file.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0">{fmt(f.file.size)}</span>
                    <button onClick={() => setFiles(prev => prev.filter(x => x.id !== f.id))} className="text-muted-foreground hover:text-primary p-1"><X className="w-3 h-3" /></button>
                  </div>
                ))}
                <div className="px-4 py-2 border-t border-border bg-secondary/20"><p className="label-caps text-muted-foreground text-[10px]">{files.length} FILES</p></div>
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3"><div className="w-1.5 h-1.5 bg-primary" /><span className="label-caps text-foreground text-[11px]">Job to Match Against</span></div>
            {jobs.length > 0 ? (
              <div className="flex flex-col gap-2 mb-4 max-h-56 overflow-y-auto">
                {jobs.map(j => (
                  <button key={j.id} onClick={() => setSelectedJobId(j.id)} className={`p-4 border text-left transition-all ${selectedJobId === j.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}>
                    <p className="font-display font-bold text-sm text-foreground uppercase tracking-tight">{j.title}</p>
                    <p className="text-muted-foreground text-xs mt-0.5">{j.company}</p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="border border-border p-4 mb-4 text-muted-foreground text-xs">No jobs found. Start the Express server on port 3001.</div>
            )}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="label-caps text-foreground text-[10px]">Threshold: <span className="text-primary">{threshold.toFixed(2)}</span></span>
                <span className="text-muted-foreground text-[10px]">{threshold < 0.6 ? "High Recall" : threshold > 0.75 ? "High Precision" : "Balanced"}</span>
              </div>
              <input type="range" min={0.4} max={0.9} step={0.05} value={threshold} onChange={e => setThreshold(parseFloat(e.target.value))} className="w-full accent-[hsl(14,100%,50%)] h-1 bg-border appearance-none cursor-pointer" />
            </div>
          </div>
        </div>
        <div className="mb-10">
          <button onClick={runPipeline} disabled={running || !files.length} className="group relative inline-flex items-center gap-3 font-display font-black text-xl uppercase tracking-tight text-primary pb-3 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
            {running ? <><Loader className="w-5 h-5 animate-spin" /> RUNNING PIPELINE</> : <>RUN ALL 3 AGENTS <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>}
            {!running && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />}
          </button>
          {!files.length && <p className="text-muted-foreground text-xs mt-2">Upload at least one resume to continue.</p>}
        </div>
        {pipelineStats && (
          <div className="border border-border p-5 mb-8">
            <div className="flex items-center gap-2 mb-4"><div className="w-1.5 h-1.5 bg-primary" /><span className="label-caps text-foreground text-[11px]">Pipeline Summary</span></div>
            <div className="grid grid-cols-4 gap-3">
              {[{ label: "Total", value: pipelineStats.total }, { label: "Succeeded", value: pipelineStats.succeeded, color: "text-green-400" }, { label: "Failed", value: pipelineStats.failed, color: "text-red-400" }, { label: "Time", value: `${(pipelineStats.latency_ms / 1000).toFixed(1)}s` }].map(m => (
                <div key={m.label} className="border border-border p-3"><p className="label-caps text-muted-foreground text-[9px] mb-1">{m.label}</p><p className={`font-display font-black text-xl ${(m as any).color || "text-foreground"}`}>{m.value}</p></div>
              ))}
            </div>
          </div>
        )}
        {topResult && (
          <div className="border-2 border-primary bg-primary/5 p-5 mb-6">
            <div className="flex items-center gap-2 mb-3"><Trophy className="w-4 h-4 text-primary" /><span className="label-caps text-primary text-[10px]">Best Match for This Job</span></div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display font-black text-2xl uppercase tracking-tight text-foreground">{topResult.agent1?.name || topResult.filename}</p>
                <p className="text-muted-foreground text-sm mt-1">{topResult.agent1?.email}</p>
              </div>
              <div className="text-right">
                <p className="font-display font-black text-5xl text-primary">{topResult.agent3?.match_score ?? 0}</p>
                <p className={`label-caps text-[10px] ${tierColor[topResult.agent3?.tier || "C"].split(" ")[0]}`}>TIER {topResult.agent3?.tier || "C"}</p>
              </div>
            </div>
            <button onClick={() => navigate("/job-ranking")} className="mt-4 px-4 py-2 border border-primary text-primary text-xs uppercase tracking-wider hover:bg-primary/10 transition-colors">View Full Rankings</button>
          </div>
        )}
        {results.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4"><div className="w-1.5 h-1.5 bg-primary" /><span className="label-caps text-foreground text-[11px]">Results - {results.length} Resume{results.length !== 1 ? "s" : ""} Processed</span></div>
            <div className="flex flex-col gap-0">
              {[...results].sort((a, b) => (b.agent3?.match_score ?? 0) - (a.agent3?.match_score ?? 0)).map((r, i) => <ResultCard key={r.agent1?.candidate_id || i} result={r} rank={i + 1} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrchestratedUpload;
