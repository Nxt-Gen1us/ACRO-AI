import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Check, FileText, TrendingUp, Users, Award, BarChart3, Loader } from "lucide-react";

interface ReportData {
  totalCandidates: number;
  avgScore: number;
  topScore: number;
  tierDistribution: { S: number; A: number; B: number; C: number };
  topCandidates: Array<{
    id: string;
    name: string;
    score: number;
    tier: string;
    email: string;
    location: string;
    skills: string[];
    missingSkills: string[];
  }>;
  skillGaps: Array<{ skill: string; count: number }>;
  recommendations: string[];
}

const tierOf = (score: number) => score >= 90 ? "S" : score >= 80 ? "A" : score >= 70 ? "B" : "C";
const tierColor: Record<string, string> = { 
  S: "text-green-400", 
  A: "text-blue-400", 
  B: "text-yellow-400", 
  C: "text-muted-foreground" 
};

const Report = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [selectedJob, setSelectedJob] = useState<string>("");
  const [jobs, setJobs] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, [selectedJob]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Fetch candidates
      const candidatesRes = await fetch("http://localhost:3001/api/candidates");
      const candidates = await candidatesRes.json();

      // Fetch matches
      const matchesRes = await fetch("http://localhost:3001/api/matches");
      const matches = await matchesRes.json();

      // Fetch jobs
      const jobsRes = await fetch("http://localhost:3001/api/jobs");
      const jobsData = await jobsRes.json();
      setJobs(jobsData);

      // Process data
      const candidatesWithScores = candidates.map((c: any) => {
        const candidateMatches = matches.filter((m: any) => m.candidate_id === c.id);
        const bestMatch = candidateMatches.sort((a: any, b: any) => b.match_score - a.match_score)[0];
        const score = bestMatch ? Math.round(bestMatch.match_score) : 0;
        const tier = tierOf(score);
        
        return {
          id: c.id,
          name: c.full_name || c.name || "Unknown",
          score,
          tier,
          email: c.email || "",
          location: c.location || "",
          skills: c.topSkills || [],
          missingSkills: bestMatch ? JSON.parse(bestMatch.missing_skills || "[]") : [],
        };
      }).sort((a: any, b: any) => b.score - a.score);

      // Calculate statistics
      const totalCandidates = candidatesWithScores.length;
      const avgScore = totalCandidates > 0 
        ? Math.round(candidatesWithScores.reduce((sum: number, c: any) => sum + c.score, 0) / totalCandidates)
        : 0;
      const topScore = totalCandidates > 0 ? Math.max(...candidatesWithScores.map((c: any) => c.score)) : 0;

      // Tier distribution
      const tierDistribution = {
        S: candidatesWithScores.filter((c: any) => c.tier === "S").length,
        A: candidatesWithScores.filter((c: any) => c.tier === "A").length,
        B: candidatesWithScores.filter((c: any) => c.tier === "B").length,
        C: candidatesWithScores.filter((c: any) => c.tier === "C").length,
      };

      // Skill gaps analysis
      const skillGapsMap: Record<string, number> = {};
      candidatesWithScores.forEach((c: any) => {
        c.missingSkills.forEach((skill: string) => {
          skillGapsMap[skill] = (skillGapsMap[skill] || 0) + 1;
        });
      });
      const skillGaps = Object.entries(skillGapsMap)
        .map(([skill, count]) => ({ skill, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Generate recommendations
      const recommendations = [];
      if (tierDistribution.S > 0) {
        recommendations.push(`${tierDistribution.S} excellent candidate${tierDistribution.S > 1 ? 's' : ''} (Tier S) ready for immediate hire.`);
      }
      if (tierDistribution.A > 0) {
        recommendations.push(`${tierDistribution.A} strong candidate${tierDistribution.A > 1 ? 's' : ''} (Tier A) with minor skill gaps.`);
      }
      if (skillGaps.length > 0) {
        recommendations.push(`Most common skill gap: ${skillGaps[0].skill} (${skillGaps[0].count} candidates).`);
      }
      if (avgScore >= 80) {
        recommendations.push("Overall candidate pool quality is excellent.");
      } else if (avgScore >= 70) {
        recommendations.push("Candidate pool quality is good with some training opportunities.");
      } else {
        recommendations.push("Consider expanding candidate search or adjusting requirements.");
      }

      setReportData({
        totalCandidates,
        avgScore,
        topScore,
        tierDistribution,
        topCandidates: candidatesWithScores.slice(0, 10),
        skillGaps,
        recommendations,
      });
    } catch (error) {
      console.error("Failed to load report data:", error);
    }
    setLoading(false);
  };

  const downloadReport = () => {
    if (!reportData) return;

    const reportText = `
ACRO AI - RECRUITMENT INTELLIGENCE REPORT
Generated: ${new Date().toLocaleString()}
${selectedJob ? `Job: ${jobs.find(j => j.id === selectedJob)?.title || 'All Positions'}` : 'All Positions'}

═══════════════════════════════════════════════════════════════

EXECUTIVE SUMMARY
─────────────────────────────────────────────────────────────

Total Candidates Analyzed: ${reportData.totalCandidates}
Average Match Score: ${reportData.avgScore}%
Top Score: ${reportData.topScore}%

Tier Distribution:
  • Tier S (90-100%): ${reportData.tierDistribution.S} candidates
  • Tier A (80-89%):  ${reportData.tierDistribution.A} candidates
  • Tier B (70-79%):  ${reportData.tierDistribution.B} candidates
  • Tier C (<70%):    ${reportData.tierDistribution.C} candidates

═══════════════════════════════════════════════════════════════

TOP CANDIDATES
─────────────────────────────────────────────────────────────

${reportData.topCandidates.map((c, i) => `
${i + 1}. ${c.name}
   Score: ${c.score}% | Tier: ${c.tier}
   Email: ${c.email}
   Location: ${c.location}
   Skills: ${c.skills.slice(0, 5).join(", ")}${c.skills.length > 5 ? ` +${c.skills.length - 5} more` : ''}
   ${c.missingSkills.length > 0 ? `Missing: ${c.missingSkills.slice(0, 3).join(", ")}` : 'All requirements met'}
`).join("\n")}

═══════════════════════════════════════════════════════════════

SKILL GAP ANALYSIS
─────────────────────────────────────────────────────────────

Most Common Missing Skills:
${reportData.skillGaps.map((sg, i) => `${i + 1}. ${sg.skill} - ${sg.count} candidate${sg.count > 1 ? 's' : ''}`).join("\n")}

═══════════════════════════════════════════════════════════════

HIRING RECOMMENDATIONS
─────────────────────────────────────────────────────────────

${reportData.recommendations.map((r, i) => `${i + 1}. ${r}`).join("\n")}

═══════════════════════════════════════════════════════════════

Report generated by ACRO AI Recruitment Intelligence System
For questions or support, contact your recruitment team.
    `.trim();

    const blob = new Blob([reportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recruitment-report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader className="w-5 h-5 text-primary animate-spin" />
          <span className="text-muted-foreground">Generating report...</span>
        </div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Failed to load report data</p>
          <button onClick={loadData} className="mt-4 text-primary hover:underline">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8 md:p-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <span className="label-caps text-primary text-[10px]">Intelligence Report</span>
          <h1 className="font-display font-black text-4xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9] mt-2">
            HIRING<br /><span className="text-primary">REPORT</span>
          </h1>
          <p className="mt-4 text-muted-foreground text-sm">
            Generated {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
          <div className="mt-6 w-12 h-[2px] bg-primary" />
        </div>

        {/* Job Filter */}
        {jobs.length > 0 && (
          <div className="mb-8 border border-border p-6">
            <label className="label-caps text-muted-foreground text-[10px] mb-3 block">Filter by Job</label>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full md:w-1/2 bg-secondary border border-border p-3 text-foreground text-sm focus:outline-none focus:border-primary"
            >
              <option value="">All Positions</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} @ {job.company}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          {[
            { icon: Users, label: "Total Candidates", value: reportData.totalCandidates, color: "text-blue-400" },
            { icon: TrendingUp, label: "Avg Score", value: `${reportData.avgScore}%`, color: "text-green-400" },
            { icon: Award, label: "Top Score", value: `${reportData.topScore}%`, color: "text-primary" },
            { icon: BarChart3, label: "Tier S", value: reportData.tierDistribution.S, color: "text-green-400" },
          ].map((metric) => (
            <div key={metric.label} className="border border-border p-6">
              <div className="flex items-center gap-2 mb-2">
                <metric.icon className={`w-4 h-4 ${metric.color}`} />
                <span className="label-caps text-muted-foreground text-[10px]">{metric.label}</span>
              </div>
              <p className="font-display font-black text-3xl text-foreground">{metric.value}</p>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Report Preview */}
          <div className="lg:col-span-2 space-y-8">
            {/* Executive Summary */}
            <div className="border border-border p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4 text-primary" />
                <span className="label-caps text-foreground text-[11px]">Executive Summary</span>
              </div>
              <p className="text-foreground text-sm leading-relaxed">
                Analysis of {reportData.totalCandidates} candidates with an average match score of {reportData.avgScore}%.
                {reportData.topCandidates[0] && ` Top recommendation: ${reportData.topCandidates[0].name} with ${reportData.topCandidates[0].score}% match.`}
              </p>
            </div>

            {/* Tier Distribution */}
            <div className="border border-border p-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-primary" />
                <span className="label-caps text-foreground text-[11px]">Tier Distribution</span>
              </div>
              <div className="space-y-3">
                {Object.entries(reportData.tierDistribution).map(([tier, count]) => (
                  <div key={tier} className="flex items-center gap-4">
                    <span className={`font-display font-bold text-sm w-8 ${tierColor[tier as keyof typeof tierColor]}`}>
                      {tier}
                    </span>
                    <div className="flex-1 h-8 bg-border relative overflow-hidden">
                      <div
                        className={`h-full ${tier === 'S' ? 'bg-green-400' : tier === 'A' ? 'bg-blue-400' : tier === 'B' ? 'bg-yellow-400' : 'bg-muted-foreground'}`}
                        style={{ width: `${(count / reportData.totalCandidates) * 100}%` }}
                      />
                    </div>
                    <span className="text-foreground text-sm font-bold w-12 text-right">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Candidates */}
            <div className="border border-border p-6">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-4 h-4 text-primary" />
                <span className="label-caps text-foreground text-[11px]">Top Candidates</span>
              </div>
              <div className="space-y-3">
                {reportData.topCandidates.slice(0, 5).map((c, i) => (
                  <div key={c.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground text-sm w-6">{i + 1}.</span>
                      <div>
                        <p className="text-foreground text-sm font-medium">{c.name}</p>
                        <p className="text-muted-foreground text-xs">{c.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs ${tierColor[c.tier]}`}>TIER {c.tier}</span>
                      <span className="font-display font-black text-lg text-foreground">{c.score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Skill Gaps */}
            {reportData.skillGaps.length > 0 && (
              <div className="border border-border p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span className="label-caps text-foreground text-[11px]">Common Skill Gaps</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {reportData.skillGaps.slice(0, 8).map((sg) => (
                    <div key={sg.skill} className="border border-border p-3">
                      <p className="text-foreground text-xs font-medium mb-1">{sg.skill}</p>
                      <p className="text-muted-foreground text-xs">{sg.count} candidate{sg.count > 1 ? 's' : ''}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Actions & Recommendations */}
          <div className="space-y-6">
            {/* Download Button */}
            <button
              onClick={downloadReport}
              className="w-full flex items-center justify-center gap-3 bg-primary text-background p-4 font-display font-black text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Report
            </button>

            {/* Report Sections */}
            <div className="border border-border">
              <div className="p-4 border-b border-border bg-secondary/20">
                <span className="label-caps text-foreground text-[11px]">Report Sections</span>
              </div>
              {[
                "Executive Summary",
                "Tier Distribution",
                "Top Candidates",
                "Skill Gap Analysis",
                "Hiring Recommendations",
              ].map((section) => (
                <div key={section} className="flex items-center justify-between px-4 py-3 border-b border-border last:border-0">
                  <span className="text-foreground text-xs">{section}</span>
                  <Check className="w-4 h-4 text-green-400" />
                </div>
              ))}
            </div>

            {/* Recommendations */}
            <div className="border border-primary/30 bg-primary/5 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-4 h-4 text-primary" />
                <span className="label-caps text-primary text-[11px]">AI Recommendations</span>
              </div>
              <ul className="space-y-2">
                {reportData.recommendations.map((rec, i) => (
                  <li key={i} className="text-foreground text-xs leading-relaxed flex gap-2">
                    <span className="text-primary">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Actions */}
            <div className="border border-border p-6">
              <span className="label-caps text-muted-foreground text-[10px] mb-4 block">Quick Actions</span>
              <div className="space-y-2">
                <button
                  onClick={() => navigate("/job-ranking")}
                  className="w-full text-left text-xs text-foreground hover:text-primary transition-colors py-2 border-b border-border"
                >
                  → View Job Rankings
                </button>
                <button
                  onClick={() => navigate("/comparison")}
                  className="w-full text-left text-xs text-foreground hover:text-primary transition-colors py-2 border-b border-border"
                >
                  → Compare Candidates
                </button>
                <button
                  onClick={() => navigate("/orchestrated")}
                  className="w-full text-left text-xs text-foreground hover:text-primary transition-colors py-2"
                >
                  → Upload More Resumes
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;
