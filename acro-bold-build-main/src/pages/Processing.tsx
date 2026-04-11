import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type AgentStatus = "complete" | "running" | "waiting";

interface AgentConfig {
  name: string;
  label: string;
  completeLogs: string[];
  runningLogs: string[];
  waitingLog: string;
}

const agents: AgentConfig[] = [
  {
    name: "Agent 1",
    label: "Parsing",
    completeLogs: ["12 resumes parsed into structured data"],
    runningLogs: [
      "Reading PDF structure…",
      "Extracting text blocks from resume 7/12…",
      "Identifying section headers…",
      "Parsing education and experience…",
      "Building structured candidate profiles…",
      "12 resumes parsed into structured data",
    ],
    waitingLog: "Ready to parse uploaded resumes",
  },
  {
    name: "Agent 2",
    label: "Normalisation",
    completeLogs: ["Skill taxonomy mapped for 12 candidates"],
    runningLogs: [
      "Mapping raw skills to taxonomy…",
      "Detected TensorFlow + PyTorch → inferring Deep Learning",
      "Normalising job titles across candidates…",
      "Cross-referencing experience levels…",
      "Resolving ambiguous skill aliases…",
      "Building unified candidate vectors…",
    ],
    waitingLog: "Waiting for parsed data",
  },
  {
    name: "Agent 3",
    label: "Matching",
    completeLogs: ["Candidate scores calculated"],
    runningLogs: [
      "Loading job description embeddings…",
      "Computing similarity vectors…",
      "Ranking candidates by match score…",
      "Applying hiring context weights…",
      "Generating final recommendations…",
    ],
    waitingLog: "Ready to calculate candidate scores",
  },
];

const Processing = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileCount = (location.state as any)?.fileCount || 12;

  const [statuses, setStatuses] = useState<AgentStatus[]>(["running", "waiting", "waiting"]);
  const [logIndices, setLogIndices] = useState([0, 0, 0]);
  const [progress, setProgress] = useState(0);
  const [resumesDone, setResumesDone] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  // Agent pipeline simulation
  useEffect(() => {
    const timeline = [
      // Agent 1 runs
      { time: 3000, action: () => { setStatuses(["complete", "running", "waiting"]); } },
      // Agent 2 runs
      { time: 8000, action: () => { setStatuses(["complete", "complete", "running"]); } },
      // Agent 3 complete → navigate
      { time: 13000, action: () => { setStatuses(["complete", "complete", "complete"]); } },
      { time: 15000, action: () => { navigate("/ranking"); } },
    ];

    const timers = timeline.map(({ time, action }) => setTimeout(action, time));
    return () => timers.forEach(clearTimeout);
  }, [navigate]);

  // Log cycling
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setLogIndices((prev) => prev.map((idx, i) => {
        const status = statuses[i];
        if (status === "running") {
          return (idx + 1) % agents[i].runningLogs.length;
        }
        return idx;
      }) as [number, number, number]);
    }, 1800);

    return () => clearInterval(timerRef.current);
  }, [statuses]);

  // Progress bar
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(interval); return 100; }
        return p + 0.8;
      });
      setResumesDone((r) => Math.min(Math.floor((progress / 100) * fileCount), fileCount));
    }, 120);
    return () => clearInterval(interval);
  }, [fileCount, progress]);

  const getLogLine = (agentIdx: number) => {
    const agent = agents[agentIdx];
    const status = statuses[agentIdx];
    if (status === "complete") return agent.completeLogs[0];
    if (status === "running") return agent.runningLogs[logIndices[agentIdx]];
    return agent.waitingLog;
  };

  const statusConfig: Record<AgentStatus, { label: string; dotClass: string }> = {
    complete: { label: "COMPLETE", dotClass: "bg-green-500" },
    running: { label: "RUNNING", dotClass: "bg-primary animate-pulse" },
    waiting: { label: "WAITING", dotClass: "bg-muted-foreground/40" },
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5 bg-background/90 backdrop-blur-sm border-b border-border/40">
        <span className="font-display font-black text-foreground text-lg tracking-tight">
          ACRO<span className="text-primary">AI</span>
        </span>
        <span className="label-caps text-muted-foreground">PROCESSING — STEP 02</span>
      </header>

      <main className="max-w-[900px] mx-auto px-6 md:px-10 pt-32 pb-20">
        {/* Hero */}
        <div className="mb-16 md:mb-24">
          <h1 className="font-display font-black text-foreground text-5xl sm:text-7xl md:text-8xl lg:text-[7rem] uppercase leading-[0.85] tracking-[-0.06em]">
            <span className="relative inline-block">
              PROCESSING
              <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-primary" />
            </span>
            <br />
            <span className="text-muted-foreground">CANDIDATES</span>
          </h1>
          <p className="mt-6 text-muted-foreground text-base md:text-lg max-w-md leading-relaxed">
            Acro AI is analysing resumes using multi-agent intelligence.
          </p>
          <div className="mt-8 w-16 h-[2px] bg-primary" />
        </div>

        {/* Agent pipeline */}
        <div className="flex flex-col gap-0">
          {agents.map((agent, idx) => {
            const status = statuses[idx];
            const cfg = statusConfig[status];
            const isRunning = status === "running";
            const logLine = getLogLine(idx);
            const isHighlightLog = isRunning && logLine.includes("→");

            return (
              <div
                key={agent.name}
                className={`
                  border border-border p-6 md:p-8 transition-all duration-500
                  ${idx > 0 ? "-mt-px" : ""}
                  ${isRunning ? "border-primary bg-primary/[0.03]" : ""}
                  ${status === "complete" ? "bg-secondary/20" : ""}
                `}
              >
                {/* Header row */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <span className="font-display font-black text-lg md:text-xl tracking-tight text-foreground uppercase">
                      {agent.name} — <span className={isRunning ? "text-primary" : ""}>{agent.label}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className={`w-2 h-2 ${cfg.dotClass}`} />
                    <span className={`label-caps text-[10px] ${status === "running" ? "text-primary" : "text-muted-foreground"}`}>
                      {cfg.label}
                    </span>
                  </div>
                </div>

                {/* Log line */}
                <div className="min-h-[24px]">
                  <p
                    className={`
                      text-sm transition-all duration-300 font-mono
                      ${isHighlightLog
                        ? "text-primary"
                        : status === "complete"
                          ? "text-muted-foreground"
                          : status === "running"
                            ? "text-foreground/80"
                            : "text-muted-foreground/50"
                      }
                    `}
                  >
                    {isRunning && (
                      <span className="inline-block mr-2 text-primary animate-pulse">▸</span>
                    )}
                    {logLine}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress section */}
        <div className="mt-12 md:mt-16">
          <div className="flex items-center justify-between mb-4">
            <span className="label-caps text-foreground text-[11px]">Pipeline Progress</span>
            <span className="label-caps text-muted-foreground text-[10px]">
              Processing {Math.min(resumesDone, fileCount)} of {fileCount} resumes…
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-[3px] bg-border overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-200 ease-linear"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>

          <p className="mt-4 text-muted-foreground text-xs">
            {progress >= 100
              ? "Analysis complete. Preparing results…"
              : "Multi-agent pipeline active. Do not close this page."
            }
          </p>
        </div>
      </main>
    </div>
  );
};

export default Processing;
