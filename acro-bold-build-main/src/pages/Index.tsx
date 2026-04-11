import { useState, useCallback, useRef } from "react";
import { Upload, FileText, X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const personas = ["STARTUP", "FAANG", "MNC", "BANK", "CONSULTING"] as const;
type Persona = (typeof personas)[number];

const roleTypes = ["Engineering", "Data", "Product", "Design", "Sales"];

interface UploadedFile {
  id: string;
  name: string;
  size: string;
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const Index = () => {
  const navigate = useNavigate();
  const [jobDescription, setJobDescription] = useState("");
  const [persona, setPersona] = useState<Persona | null>(null);
  const [roleType, setRoleType] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const canAnalyze = jobDescription.trim().length > 0 && files.length > 0;

  const handleFiles = useCallback((fileList: FileList) => {
    const newFiles: UploadedFile[] = Array.from(fileList).map((f) => ({
      id: crypto.randomUUID(),
      name: f.name,
      size: formatSize(f.size),
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removeFile = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id));

  const handleAnalyze = () => {
    if (canAnalyze) navigate("/processing", { state: { fileCount: files.length } });
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5 bg-background/90 backdrop-blur-sm border-b border-border/40">
        <span className="font-display font-black text-foreground text-lg tracking-tight">
          ACRO<span className="text-primary">AI</span>
        </span>
        <span className="label-caps text-muted-foreground">SETUP — STEP 01</span>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 md:px-10 pt-32 pb-20">
        {/* Hero headline */}
        <div className="mb-20">
          <h1 className="font-display font-black text-foreground text-5xl sm:text-7xl md:text-8xl lg:text-[7rem] uppercase leading-[0.85] tracking-[-0.06em]">
            DEFINE
            <br />
            THE <span className="text-primary">ROLE</span>
          </h1>
          <p className="mt-6 text-muted-foreground text-base md:text-lg max-w-lg leading-relaxed">
            Tell Acro AI what kind of candidate you're looking for.
            <br className="hidden md:block" />
            Paste the job description, choose context, upload resumes.
          </p>
          <div className="mt-8 w-16 h-[2px] bg-primary" />
        </div>

        {/* Two-column layout */}
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-12">
          {/* Left column */}
          <div className="lg:w-[58%] flex flex-col gap-14">
            {/* Job Description */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-primary" />
                <label className="label-caps text-foreground">Job Description</label>
              </div>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste Senior ML Engineer job description here…"
                rows={10}
                className="w-full bg-secondary border border-border p-5 text-foreground text-sm leading-relaxed
                  placeholder:text-muted-foreground/60 resize-none
                  focus:outline-none focus:border-primary transition-colors duration-150
                  hover:border-muted-foreground/50"
              />
            </div>

            {/* Persona Selector */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-primary" />
                <label className="label-caps text-foreground">Hiring Context</label>
              </div>
              <div className="flex flex-wrap gap-3">
                {personas.map((p) => {
                  const isSelected = persona === p;
                  return (
                    <button
                      key={p}
                      onClick={() => setPersona(p)}
                      className={`
                        relative px-6 py-3 border text-xs font-medium tracking-[0.2em] uppercase
                        transition-all duration-150 cursor-pointer
                        ${isSelected
                          ? "border-primary text-primary bg-primary/5"
                          : "border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground"
                        }
                      `}
                    >
                      {p}
                      {isSelected && (
                        <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Role Type */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-primary" />
                <label className="label-caps text-foreground">Role Type</label>
              </div>
              <div className="relative">
                <select
                  value={roleType}
                  onChange={(e) => setRoleType(e.target.value)}
                  className="w-full bg-secondary border border-border p-4 pr-10 text-foreground text-sm
                    focus:outline-none focus:border-primary transition-colors duration-150
                    hover:border-muted-foreground/50 appearance-none cursor-pointer"
                >
                  <option value="" disabled>Select role type</option>
                  {roleTypes.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className="text-muted-foreground">
                    <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="lg:w-[42%] flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-primary" />
              <label className="label-caps text-foreground">Candidate Resumes</label>
            </div>

            {/* Upload zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`
                group flex flex-col items-center justify-center gap-5
                min-h-[320px] border-2 border-dashed cursor-pointer
                bg-surface-elevated transition-all duration-200
                ${isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-primary/[0.02]"
                }
              `}
            >
              <div className={`p-4 border transition-colors duration-200 ${isDragging ? "border-primary" : "border-border group-hover:border-primary/50"}`}>
                <Upload className={`w-6 h-6 transition-colors duration-200 ${isDragging ? "text-primary" : "text-muted-foreground group-hover:text-primary/70"}`} strokeWidth={1.5} />
              </div>
              <div className="text-center">
                <p className="font-display font-black text-xl tracking-tight text-foreground">
                  DROP <span className="text-primary">RESUMES</span>
                </p>
                <p className="text-muted-foreground text-xs mt-2 tracking-widest uppercase">
                  PDF or DOCX — Drag & drop or click
                </p>
              </div>
              <div className={`w-10 h-[2px] transition-all duration-300 ${isDragging ? "bg-primary w-20" : "bg-border group-hover:bg-primary group-hover:w-16"}`} />
              <input
                ref={inputRef}
                type="file"
                multiple
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => e.target.files && handleFiles(e.target.files)}
              />
            </div>

            {/* File list */}
            {files.length > 0 && (
              <div className="flex flex-col border border-border">
                {files.map((file, i) => (
                  <div
                    key={file.id}
                    className={`flex items-center gap-3 px-4 py-3 group/file hover:bg-secondary/50 transition-colors ${i > 0 ? "border-t border-border" : ""}`}
                  >
                    <FileText className="w-4 h-4 text-primary/70 shrink-0" strokeWidth={1.5} />
                    <span className="text-sm text-foreground truncate flex-1 font-medium">{file.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0 tabular-nums">{file.size}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                      className="text-muted-foreground hover:text-primary transition-colors p-1 opacity-0 group-hover/file:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <div className="px-4 py-3 border-t border-border bg-secondary/30">
                  <p className="label-caps text-muted-foreground text-[10px]">
                    {files.length} {files.length === 1 ? "FILE" : "FILES"} UPLOADED
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-24 pt-10 border-t border-border">
          <button
            disabled={!canAnalyze}
            onClick={handleAnalyze}
            className={`
              group relative inline-flex items-center gap-3
              font-display font-black text-xl md:text-2xl tracking-tight uppercase
              transition-all duration-200 pb-3
              ${canAnalyze
                ? "text-primary cursor-pointer"
                : "text-muted-foreground/40 cursor-not-allowed"
              }
            `}
          >
            ANALYZE CANDIDATES
            <ArrowRight className={`w-5 h-5 transition-transform duration-200 ${canAnalyze ? "group-hover:translate-x-1" : ""}`} />
            <span
              className={`
                absolute bottom-0 left-0 right-0 h-[2px]
                transition-transform duration-300 origin-left
                ${canAnalyze
                  ? "bg-primary scale-x-0 group-hover:scale-x-100"
                  : "bg-muted-foreground/20 scale-x-100"
                }
              `}
            />
          </button>
          <p className="mt-4 text-muted-foreground text-xs tracking-wide">
            {!canAnalyze && "Add a job description and upload at least one resume to continue."}
          </p>
        </div>
      </main>
    </div>
  );
};

export default Index;
