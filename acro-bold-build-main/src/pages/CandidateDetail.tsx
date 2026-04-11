import { useParams, useNavigate } from "react-router-dom";
import { candidates, tierColor, tierBorderColor } from "@/lib/mockData";
import { ArrowLeft, GitCompare, FileText } from "lucide-react";

const CandidateDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const c = candidates.find((x) => x.id === id);

  if (!c) {
    return (
      <div className="p-10">
        <p className="text-muted-foreground">Candidate not found.</p>
      </div>
    );
  }

  const presentSkills = c.skills.filter((s) => s.present);
  const missingSkills = c.skills.filter((s) => !s.present);

  return (
    <div className="p-6 md:p-10">
      {/* Back */}
      <button
        onClick={() => navigate("/ranking")}
        className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-10 label-caps text-[11px]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Rankings
      </button>

      {/* Header */}
      <div className="flex items-start gap-6 mb-12">
        <div className={`w-20 h-20 border-2 ${tierBorderColor[c.tier]} flex items-center justify-center`}>
          <span className={`font-display font-black text-2xl ${tierColor[c.tier]}`}>{c.initials}</span>
        </div>
        <div>
          <h1 className="font-display font-black text-3xl md:text-5xl tracking-[-0.04em] text-foreground uppercase">
            {c.name}
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={`label-caps text-[10px] px-2.5 py-1 border ${tierBorderColor[c.tier]} ${tierColor[c.tier]}`}>
              TIER {c.tier}
            </span>
            <span className="text-muted-foreground text-sm">{c.role} · {c.experience}y exp</span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="label-caps text-muted-foreground text-[10px]">Score</span>
            <span className="font-display font-black text-4xl text-primary">{c.score}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Left: timeline */}
        <div className="lg:w-1/2">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1.5 h-1.5 bg-primary" />
            <span className="label-caps text-foreground text-[11px]">Experience Timeline</span>
          </div>
          <div className="flex flex-col gap-0">
            {c.timeline.map((t, i) => (
              <div key={i} className={`border border-border p-5 ${i > 0 ? "-mt-px" : ""}`}>
                <p className="label-caps text-primary text-[10px] mb-1">{t.year}</p>
                <p className="font-display font-bold text-foreground text-sm">{t.title}</p>
                <p className="text-muted-foreground text-xs mt-0.5">{t.company}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-1.5 bg-primary" />
              <span className="label-caps text-foreground text-[11px]">Education</span>
            </div>
            <div className="border border-border p-5">
              <p className="font-display font-bold text-foreground text-sm">{c.education}</p>
              <p className="text-muted-foreground text-xs mt-1">{c.university}</p>
            </div>
          </div>
        </div>

        {/* Right: skills + AI */}
        <div className="lg:w-1/2">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1.5 h-1.5 bg-primary" />
            <span className="label-caps text-foreground text-[11px]">Skill Map</span>
          </div>

          {/* Present */}
          <div className="mb-6">
            <p className="label-caps text-green-400 text-[10px] mb-3">Present Skills</p>
            <div className="flex flex-wrap gap-2">
              {presentSkills.map((s) => (
                <span key={s.name} className="px-3 py-1.5 border border-green-500/40 text-green-400 text-xs tracking-wider uppercase">
                  {s.name}
                </span>
              ))}
            </div>
          </div>

          {/* Missing */}
          <div className="mb-8">
            <p className="label-caps text-red-400 text-[10px] mb-3">Missing Skills</p>
            <div className="flex flex-wrap gap-2">
              {missingSkills.map((s) => (
                <span key={s.name} className="px-3 py-1.5 border border-red-500/40 text-red-400 text-xs tracking-wider uppercase">
                  {s.name}
                </span>
              ))}
            </div>
          </div>

          {/* Gap chart */}
          <div className="mb-8">
            <p className="label-caps text-muted-foreground text-[10px] mb-3">Skill Coverage</p>
            <div className="w-full h-2 bg-border overflow-hidden">
              <div className="h-full bg-green-500" style={{ width: `${(presentSkills.length / c.skills.length) * 100}%` }} />
            </div>
            <p className="text-muted-foreground text-xs mt-2">
              {presentSkills.length}/{c.skills.length} skills matched ({Math.round((presentSkills.length / c.skills.length) * 100)}%)
            </p>
          </div>

          {/* AI summary */}
          <div className="border border-primary/30 bg-primary/[0.03] p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 bg-primary" />
              <span className="label-caps text-primary text-[10px]">AI Analysis</span>
            </div>
            <p className="text-foreground text-sm leading-relaxed">"{c.summary}"</p>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mt-8">
            <button
              onClick={() => navigate("/compare")}
              className="flex items-center gap-2 text-primary label-caps text-[11px] hover:underline"
            >
              <GitCompare className="w-4 h-4" /> Compare
            </button>
            <button
              onClick={() => navigate("/report")}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground label-caps text-[11px]"
            >
              <FileText className="w-4 h-4" /> Generate Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetail;
