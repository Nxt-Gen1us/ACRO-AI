import { useNavigate } from "react-router-dom";
import { Download, Check } from "lucide-react";
import { candidates, tierColor } from "@/lib/mockData";

const reportSections = [
  { label: "Executive Summary", done: true },
  { label: "Candidate Rankings", done: true },
  { label: "Skill Gap Heatmap", done: true },
  { label: "Top Candidates Analysis", done: true },
  { label: "Comparison Matrix", done: true },
  { label: "Hiring Recommendations", done: true },
];

const Report = () => {
  const navigate = useNavigate();

  return (
    <div className="p-6 md:p-10">
      <div className="mb-10">
        <h1 className="font-display font-black text-4xl md:text-6xl tracking-[-0.05em] text-foreground uppercase leading-[0.9]">
          HIRING<br /><span className="text-primary">REPORT</span>
        </h1>
        <div className="mt-6 w-12 h-[2px] bg-primary" />
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Left: preview */}
        <div className="lg:w-3/5">
          <div className="border border-border bg-secondary/20 p-8">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-1.5 h-1.5 bg-primary" />
              <span className="label-caps text-foreground text-[11px]">Report Preview</span>
            </div>

            {/* Simulated report content */}
            <div className="space-y-6">
              <div className="border-b border-border pb-4">
                <p className="font-display font-black text-lg text-foreground tracking-tight">ACRO AI — RECRUITMENT INTELLIGENCE REPORT</p>
                <p className="text-muted-foreground text-xs mt-1">Senior ML Engineer · Generated April 2026</p>
              </div>

              <div>
                <p className="label-caps text-primary text-[10px] mb-2">Executive Summary</p>
                <p className="text-foreground/80 text-xs leading-relaxed">
                  Analysis of 6 candidates for the Senior ML Engineer role. 
                  2 candidates rated Tier S, 2 rated Tier A, 2 rated Tier B. 
                  Average match score: {Math.round(candidates.reduce((a, c) => a + c.score, 0) / candidates.length)}%. 
                  Top recommendation: {candidates[0].name} ({candidates[0].score}%).
                </p>
              </div>

              <div>
                <p className="label-caps text-primary text-[10px] mb-3">Top Candidates</p>
                {candidates.slice(0, 3).map((c, i) => (
                  <div key={c.id} className={`flex items-center justify-between py-2 ${i > 0 ? "border-t border-border/50" : ""}`}>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground text-xs w-4">{i + 1}.</span>
                      <span className="text-foreground text-xs font-medium">{c.name}</span>
                      <span className={`text-[9px] ${tierColor[c.tier]}`}>TIER {c.tier}</span>
                    </div>
                    <span className="text-foreground text-xs font-display font-bold">{c.score}%</span>
                  </div>
                ))}
              </div>

              <div>
                <p className="label-caps text-primary text-[10px] mb-3">Skill Gap Heatmap</p>
                <div className="grid grid-cols-6 gap-1">
                  {candidates.slice(0, 3).map((c) =>
                    c.skills.slice(0, 6).map((s) => (
                      <div
                        key={`${c.id}-${s.name}`}
                        className={`h-6 ${s.present ? "bg-green-500/30" : "bg-red-500/20"}`}
                        title={`${c.name}: ${s.name}`}
                      />
                    ))
                  )}
                </div>
                <div className="flex gap-4 mt-2">
                  <span className="text-[9px] text-muted-foreground flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500/30" /> Present
                  </span>
                  <span className="text-[9px] text-muted-foreground flex items-center gap-1">
                    <div className="w-2 h-2 bg-red-500/20" /> Missing
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: actions */}
        <div className="lg:w-2/5">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1.5 h-1.5 bg-primary" />
            <span className="label-caps text-foreground text-[11px]">Report Contents</span>
          </div>

          <div className="border border-border mb-8">
            {reportSections.map((s, i) => (
              <div
                key={s.label}
                className={`flex items-center justify-between px-4 py-3 ${i > 0 ? "border-t border-border" : ""}`}
              >
                <span className="text-foreground text-xs">{s.label}</span>
                {s.done && <Check className="w-3.5 h-3.5 text-green-400" />}
              </div>
            ))}
          </div>

          <button
            className="group w-full flex items-center justify-center gap-3 border border-primary text-primary p-4 font-display font-black text-sm tracking-wider uppercase transition-all hover:bg-primary hover:text-primary-foreground"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            Download Report
          </button>

          <div className="mt-8">
            <p className="label-caps text-muted-foreground text-[10px] mb-4">Quick Actions</p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => navigate("/ranking")}
                className="text-left text-xs text-muted-foreground hover:text-primary transition-colors py-1"
              >
                ← Back to Rankings
              </button>
              <button
                onClick={() => navigate("/chatbot")}
                className="text-left text-xs text-muted-foreground hover:text-primary transition-colors py-1"
              >
                → Ask AI about results
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;
