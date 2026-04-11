import { useState, useRef, useCallback } from "react";
import { Upload, FileText, X, CheckCircle, XCircle, Loader, ChevronDown, ChevronUp } from "lucide-react";

const API = "http://localhost:8000/api/v1";
const ALLOWED = ["pdf", "docx", "doc", "txt"];
const MAX_FILES = 50;

interface FileItem { id: string; file: File; status: "pending" | "uploading" | "done" | "error"; result?: any; error?: string; }

const formatSize = (b: number) => b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`;

const UploadTest = () => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [mode, setMode] = useState<"single" | "batch">("batch");
  const [running, setRunning] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [stats, setStats] = useState<{ total: number; done: number; failed: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((fileList: FileList) => {
    const newItems: FileItem[] = Array.from(fileList)
      .filter((f) => {
        const ext = f.name.split(".").pop()?.toLowerCase() || "";
        return ALLOWED.includes(ext);
      })
      .slice(0, MAX_FILES - files.length)
      .map((f) => ({ id: crypto.randomUUID(), file: f, status: "pending" as const }));
    setFiles((prev) => [...prev, ...newItems]);
  }, [files.length]);

  const removeFile = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id));
  const clearAll = () => { setFiles([]); setStats(null); };

  // Single file upload
  const uploadSingle = async (item: FileItem) => {
    setFiles((prev) => prev.map((f) => f.id === item.id ? { ...f, status: "uploading" } : f));
    const form = new FormData();
    form.append("file", item.file);
    try {
      const res = await fetch(`${API}/parse`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed");
      setFiles((prev) => prev.map((f) => f.id === item.id ? { ...f, status: "done", result: data } : f));
    } catch (e: any) {
      setFiles((prev) => prev.map((f) => f.id === item.id ? { ...f, status: "error", error: e.message } : f));
    }
  };

  // Batch upload
  const uploadBatch = async () => {
    if (!files.length) return;
    setRunning(true);
    setStats(null);

    if (mode === "batch") {
      // All at once via /parse/batch
      setFiles((prev) => prev.map((f) => ({ ...f, status: "uploading" })));
      const form = new FormData();
      files.forEach((item) => form.append("files", item.file));
      try {
        const res = await fetch(`${API}/parse/batch`, { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Batch failed");
        // Map results back to files by filename
        setFiles((prev) => prev.map((f) => {
          const r = data.results?.find((x: any) => x.filename === f.file.name);
          if (!r) return { ...f, status: "error", error: "No result" };
          return {
            ...f,
            status: r.success ? "done" : "error",
            // normalise to same shape as single upload: { parsed: {...}, candidate_id }
            result: r.success ? { parsed: r.parsed, candidate_id: r.candidate_id } : undefined,
            error: r.success ? undefined : r.error,
          };
        }));
        setStats({ total: data.total, done: data.succeeded, failed: data.failed });
      } catch (e: any) {
        setFiles((prev) => prev.map((f) => ({ ...f, status: "error", error: e.message })));
      }
    } else {
      // Sequential single uploads
      let done = 0, failed = 0;
      for (const item of files) {
        await uploadSingle(item);
        const updated = files.find((f) => f.id === item.id);
        if (updated?.status === "done") done++; else failed++;
      }
      setStats({ total: files.length, done, failed });
    }
    setRunning(false);
  };

  const pendingCount = files.filter((f) => f.status === "pending").length;
  const doneCount = files.filter((f) => f.status === "done").length;
  const errorCount = files.filter((f) => f.status === "error").length;

  return (
    <div className="min-h-screen bg-background p-8 md:p-12">
      {/* Header */}
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <span className="label-caps text-primary text-[10px]">Developer Tool</span>
          <h1 className="font-display font-black text-4xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9] mt-2">
            RESUME<br /><span className="text-primary">UPLOAD TEST</span>
          </h1>
          <p className="mt-4 text-muted-foreground text-sm max-w-lg">
            Test single or bulk resume parsing. Supports PDF, DOCX, DOC, TXT. Up to 50 files at once.
          </p>
          <div className="mt-6 w-12 h-[2px] bg-primary" />
        </div>

        {/* Mode selector */}
        <div className="flex gap-3 mb-8">
          {(["batch", "single"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-5 py-2.5 border text-xs font-medium tracking-[0.15em] uppercase transition-all ${
                mode === m ? "border-primary text-primary bg-primary/5" : "border-border text-muted-foreground hover:text-foreground"
              }`}>
              {m === "batch" ? "Batch Upload (all at once)" : "Sequential (one by one)"}
            </button>
          ))}
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); addFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-4 min-h-[200px] border-2 border-dashed cursor-pointer transition-all duration-200 ${
            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-primary/[0.02]"
          }`}
        >
          <Upload className={`w-8 h-8 transition-colors ${isDragging ? "text-primary" : "text-muted-foreground"}`} strokeWidth={1.5} />
          <div className="text-center">
            <p className="font-display font-black text-xl tracking-tight text-foreground">
              DROP <span className="text-primary">RESUMES</span> HERE
            </p>
            <p className="text-muted-foreground text-xs mt-1 tracking-widest uppercase">
              PDF · DOCX · DOC · TXT — up to {MAX_FILES} files
            </p>
          </div>
          <input ref={inputRef} type="file" multiple accept=".pdf,.docx,.doc,.txt" className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)} />
        </div>

        {/* Stats bar */}
        {files.length > 0 && (
          <div className="mt-4 flex items-center justify-between border border-border px-5 py-3">
            <div className="flex gap-6 text-xs">
              <span className="text-muted-foreground">{files.length} files</span>
              {doneCount > 0 && <span className="text-green-400">✓ {doneCount} parsed</span>}
              {errorCount > 0 && <span className="text-red-400">✗ {errorCount} failed</span>}
              {pendingCount > 0 && <span className="text-muted-foreground">{pendingCount} pending</span>}
            </div>
            <button onClick={clearAll} className="text-muted-foreground hover:text-primary text-xs label-caps transition-colors">
              Clear All
            </button>
          </div>
        )}

        {/* File list */}
        {files.length > 0 && (
          <div className="mt-2 border border-border flex flex-col">
            {files.map((item, i) => (
              <div key={item.id} className={`${i > 0 ? "border-t border-border" : ""}`}>
                <div className="flex items-center gap-3 px-4 py-3 hover:bg-secondary/30 transition-colors">
                  {/* Status icon */}
                  <div className="shrink-0 w-5">
                    {item.status === "pending"   && <FileText className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />}
                    {item.status === "uploading" && <Loader className="w-4 h-4 text-primary animate-spin" strokeWidth={1.5} />}
                    {item.status === "done"      && <CheckCircle className="w-4 h-4 text-green-400" strokeWidth={1.5} />}
                    {item.status === "error"     && <XCircle className="w-4 h-4 text-red-400" strokeWidth={1.5} />}
                  </div>

                  {/* File info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate font-medium">{item.file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatSize(item.file.size)}
                      {item.status === "done" && item.result?.parsed?.name && (
                        <span className="ml-2 text-green-400">→ {item.result.parsed.name}</span>
                      )}
                      {item.status === "error" && (
                        <span className="ml-2 text-red-400">{item.error}</span>
                      )}
                    </p>
                  </div>

                  {/* Expand button for results */}
                  {item.status === "done" && (
                    <button onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                      className="text-muted-foreground hover:text-primary transition-colors p-1">
                      {expanded === item.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  )}

                  {item.status === "pending" && (
                    <button onClick={() => removeFile(item.id)} className="text-muted-foreground hover:text-primary transition-colors p-1">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Expanded result */}
                {expanded === item.id && item.result && (
                  <div className="px-4 pb-4 bg-secondary/20 border-t border-border">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 mb-3">
                      {[
                        { label: "Name",     value: item.result.parsed?.name || "—" },
                        { label: "Email",    value: item.result.parsed?.email || "—" },
                        { label: "Location", value: item.result.parsed?.location || "—" },
                        { label: "Skills",   value: `${item.result.parsed?.skills?.length || 0} found` },
                      ].map((kv) => (
                        <div key={kv.label} className="border border-border p-3">
                          <p className="label-caps text-muted-foreground text-[9px] mb-1">{kv.label}</p>
                          <p className="text-foreground text-xs font-medium truncate">{kv.value}</p>
                        </div>
                      ))}
                    </div>
                    {item.result.parsed?.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.result.parsed.skills.slice(0, 15).map((s: string) => (
                          <span key={s} className="px-2 py-1 border border-primary/30 text-primary text-[10px] tracking-wider uppercase">{s}</span>
                        ))}
                        {item.result.parsed.skills.length > 15 && (
                          <span className="text-muted-foreground text-[10px] self-center">+{item.result.parsed.skills.length - 15} more</span>
                        )}
                      </div>
                    )}
                    {item.result.parsed?._warning && (
                      <p className="mt-2 text-yellow-400 text-[10px]">⚠ {item.result.parsed._warning}</p>
                    )}
                    <p className="mt-2 text-muted-foreground text-[10px]">Candidate ID: {item.result.candidate_id}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Batch result summary */}
        {stats && (
          <div className={`mt-4 border p-5 ${stats.failed === 0 ? "border-green-500/30 bg-green-500/[0.03]" : "border-yellow-500/30 bg-yellow-500/[0.03]"}`}>
            <div className="flex items-center gap-2 mb-1">
              <div className={`w-1.5 h-1.5 ${stats.failed === 0 ? "bg-green-500" : "bg-yellow-400"}`} />
              <span className="label-caps text-[10px] text-foreground">Batch Complete</span>
            </div>
            <p className="text-foreground text-sm">
              <span className="text-green-400 font-bold">{stats.done}</span> parsed successfully,{" "}
              <span className={stats.failed > 0 ? "text-red-400 font-bold" : "text-muted-foreground"}>{stats.failed}</span> failed
              {" "}out of <span className="font-bold">{stats.total}</span> total.
            </p>
          </div>
        )}

        {/* Upload button */}
        {files.length > 0 && !running && pendingCount > 0 && (
          <div className="mt-8">
            <button onClick={uploadBatch}
              className="group relative inline-flex items-center gap-3 font-display font-black text-xl uppercase tracking-tight text-primary pb-3 transition-all">
              {mode === "batch" ? `PARSE ALL ${files.length} RESUMES` : `PARSE ${files.length} RESUMES SEQUENTIALLY`}
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </button>
          </div>
        )}

        {running && (
          <div className="mt-8 flex items-center gap-3">
            <Loader className="w-5 h-5 text-primary animate-spin" strokeWidth={1.5} />
            <span className="text-muted-foreground text-sm">Processing resumes via Groq AI…</span>
          </div>
        )}

        {/* Supported formats info */}
        <div className="mt-12 border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 bg-primary" />
            <span className="label-caps text-foreground text-[11px]">Supported Formats</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { ext: "PDF",  desc: "Standard PDF resumes, multi-column layouts" },
              { ext: "DOCX", desc: "Microsoft Word documents" },
              { ext: "DOC",  desc: "Legacy Word format" },
              { ext: "TXT",  desc: "Plain text resumes" },
            ].map((f) => (
              <div key={f.ext} className="border border-border p-4">
                <p className="font-display font-black text-primary text-lg">.{f.ext}</p>
                <p className="text-muted-foreground text-xs mt-1 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-muted-foreground text-xs">
              Max file size: <span className="text-foreground">10 MB per file</span> ·
              Max batch: <span className="text-foreground">50 files</span> ·
              AI Engine: <span className="text-primary">Groq llama-3.3-70b-versatile</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadTest;
