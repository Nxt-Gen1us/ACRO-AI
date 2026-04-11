import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Users, Target, CheckCircle, XCircle, TrendingUp, Award } from "lucide-react";

interface CandidateProfile {
  id: string;
  full_name: string;
  email: string;
  location: string;
  skills: string[];
  experience_years: number;
  match_score?: number;
  tier?: string;
  missing_skills?: string[];
  matched_required?: string[];
}

const CandidateComparison = () => {
  const [searchParams] = useSearchParams();
  const candidateIds = searchParams.get("ids")?.split(",") || [];
  const jobId = searchParams.get("job") || "";
  
  const [candidates, setCandidates] = useState<CandidateProfile[]>([]);
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      
      // Load job details
      if (jobId) {
        const jobRes = await fetch(`http://localhost:3001/api/jobs/${jobId}`);
        const jobData = await jobRes.json();
        setJob(jobData);
      }

      // Load candidate profiles and matches
      const candidateData = await Promise.all(
        candidateIds.map(async (id) => {
          const profileRes = await fetch(`http://localhost:3001/api/candidates/${id}`);
          const profile = await profileRes.json();
          
          // Get match data if job is selected
          let matchData = null;
          if (jobId) {
            const matchRes = await fetch(`http://localhost:8000/api/v1/agent3/matches/${id}`);
            const matches = await matchRes.json();
            matchData = matches.find((m: any) => m.job_id === jobId);
          }
          
          return {
            id: profile.id,
            full_name: profile.full_name,
            email: profile.email,
            location: profile.location,
            skills: profile.skills?.map((s: any) => s.normalized_skill || s.raw_skill) || [],
            experience_years: profile.experience?.length || 0,
            match_score: matchData?.match_score,
            tier: matchData ? JSON.parse(matchData.match_details || "{}").tier : null,
            missing_skills: matchData ? JSON.parse(matchData.missing_skills || "[]") : [],
            matched_required: matchData ? JSON.parse(matchData.match_details || "{}").matched_required : [],
          };
        })
      );
      
      setCandidates(candidateData);
      setLoading(false);
    };

    if (candidateIds.length > 0) {
      loadData();
    }
  }, [candidateIds, jobId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading comparison...</div>
      </div>
    );
  }

  const bestCandidate = candidates.reduce((best, curr) =>
    (curr.match_score || 0) > (best.match_score || 0) ? curr : best
  , candidates[0]);

  // Get all unique skills across candidates
  const allSkills = Array.from(new Set(candidates.flatMap(c => c.skills))).sort();
  const requiredSkills = job?.required_skills || [];
  const preferredSkills = job?.preferred_skills || [];

  return (
    <div className="min-h-screen bg-background p-8 md:p-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <span className="label-caps text-primary text-[10px]">Side-by-Side Analysis</span>
          <h1 className="font-display font-black text-4xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9] mt-2">
            CANDIDATE<br /><span className="text-primary">COMPARISON</span>
          </h1>
          {job && (
            <p className="mt-4 text-muted-foreground text-sm">
              Comparing {candidates.length} candidates for <span className="text-foreground font-medium">{job.title}</span> @ {job.company}
            </p>
          )}
          <div className="mt-6 w-12 h-[2px] bg-primary" />
        </div>

        {/* Best Match Banner */}
        {job && bestCandidate.match_score && (
          <div className="mb-8 border-2 border-primary bg-primary/5 p-6">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-primary" />
              <span className="label-caps text-primary text-[11px]">Recommended Hire</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-black text-2xl uppercase tracking-tight text-foreground">
                  {bestCandidate.full_name}
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  Best match with {bestCandidate.match_score}% compatibility
                </p>
              </div>
              <div className={`px-4 py-2 border text-lg font-bold ${
                bestCandidate.tier === "S" ? "border-green-500 text-green-400" :
                bestCandidate.tier === "A" ? "border-blue-500 text-blue-400" :
                "border-yellow-500 text-yellow-400"
              }`}>
                TIER {bestCandidate.tier}
              </div>
            </div>
          </div>
        )}

        {/* Comparison Table */}
        <div className="border border-border overflow-x-auto">
          {/* Header Row */}
          <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b border-border bg-secondary/20">
            <div className="p-4 border-r border-border">
              <span className="label-caps text-[10px] text-muted-foreground">Attribute</span>
            </div>
            {candidates.map((candidate) => (
              <div key={candidate.id} className="p-4 border-r border-border last:border-r-0">
                <p className="font-display font-black text-sm uppercase tracking-tight text-foreground">
                  {candidate.full_name}
                </p>
                <p className="text-muted-foreground text-xs mt-1">{candidate.email}</p>
              </div>
            ))}
          </div>

          {/* Match Score Row */}
          {job && (
            <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b border-border">
              <div className="p-4 border-r border-border bg-secondary/10">
                <span className="text-foreground text-sm font-medium">Match Score</span>
              </div>
              {candidates.map((candidate) => (
                <div key={candidate.id} className="p-4 border-r border-border last:border-r-0 flex items-center">
                  <div className="text-2xl font-display font-black text-primary">
                    {candidate.match_score || "—"}%
                  </div>
                  {candidate.tier && (
                    <div className={`ml-3 px-2 py-1 border text-xs font-bold ${
                      candidate.tier === "S" ? "border-green-500/30 text-green-400" :
                      candidate.tier === "A" ? "border-blue-500/30 text-blue-400" :
                      "border-yellow-500/30 text-yellow-400"
                    }`}>
                      {candidate.tier}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Experience Row */}
          <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b border-border">
            <div className="p-4 border-r border-border bg-secondary/10">
              <span className="text-foreground text-sm font-medium">Experience</span>
            </div>
            {candidates.map((candidate) => (
              <div key={candidate.id} className="p-4 border-r border-border last:border-r-0">
                <span className="text-foreground text-sm">{candidate.experience_years} positions</span>
              </div>
            ))}
          </div>

          {/* Location Row */}
          <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b border-border">
            <div className="p-4 border-r border-border bg-secondary/10">
              <span className="text-foreground text-sm font-medium">Location</span>
            </div>
            {candidates.map((candidate) => (
              <div key={candidate.id} className="p-4 border-r border-border last:border-r-0">
                <span className="text-foreground text-sm">{candidate.location || "—"}</span>
              </div>
            ))}
          </div>

          {/* Total Skills Row */}
          <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b border-border">
            <div className="p-4 border-r border-border bg-secondary/10">
              <span className="text-foreground text-sm font-medium">Total Skills</span>
            </div>
            {candidates.map((candidate) => (
              <div key={candidate.id} className="p-4 border-r border-border last:border-r-0">
                <span className="text-foreground text-sm font-bold">{candidate.skills.length}</span>
              </div>
            ))}
          </div>

          {/* Required Skills Section */}
          {job && requiredSkills.length > 0 && (
            <>
              <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b-2 border-primary/30 bg-primary/5">
                <div className="p-4 border-r border-border">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <span className="label-caps text-[10px] text-primary">Required Skills</span>
                  </div>
                </div>
                {candidates.map((candidate) => (
                  <div key={candidate.id} className="p-4 border-r border-border last:border-r-0">
                    <span className="text-primary text-sm font-bold">
                      {candidate.matched_required?.length || 0} / {requiredSkills.length}
                    </span>
                  </div>
                ))}
              </div>
              {requiredSkills.map((skill) => (
                <div key={skill} className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b border-border">
                  <div className="p-3 border-r border-border bg-secondary/5">
                    <span className="text-foreground text-xs">{skill}</span>
                  </div>
                  {candidates.map((candidate) => (
                    <div key={candidate.id} className="p-3 border-r border-border last:border-r-0 flex items-center justify-center">
                      {candidate.skills.some(s => s.toLowerCase().includes(skill.toLowerCase())) ||
                       candidate.matched_required?.includes(skill) ? (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400" />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}

          {/* Preferred Skills Section */}
          {job && preferredSkills.length > 0 && (
            <>
              <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b-2 border-border bg-secondary/10">
                <div className="p-4 border-r border-border">
                  <span className="label-caps text-[10px] text-muted-foreground">Preferred Skills</span>
                </div>
                {candidates.map((candidate) => (
                  <div key={candidate.id} className="p-4 border-r border-border last:border-r-0" />
                ))}
              </div>
              {preferredSkills.slice(0, 10).map((skill) => (
                <div key={skill} className="grid grid-cols-[200px_repeat(auto-fit,minmax(250px,1fr))] gap-0 border-b border-border">
                  <div className="p-3 border-r border-border bg-secondary/5">
                    <span className="text-muted-foreground text-xs">{skill}</span>
                  </div>
                  {candidates.map((candidate) => (
                    <div key={candidate.id} className="p-3 border-r border-border last:border-r-0 flex items-center justify-center">
                      {candidate.skills.some(s => s.toLowerCase().includes(skill.toLowerCase())) ? (
                        <CheckCircle className="w-5 h-5 text-blue-400" />
                      ) : (
                        <div className="w-5 h-5 border border-border rounded-full" />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>

        {/* Summary */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {candidates.map((candidate) => (
            <div key={candidate.id} className="border border-border p-6">
              <p className="font-display font-black text-lg uppercase tracking-tight text-foreground mb-4">
                {candidate.full_name}
              </p>
              {candidate.missing_skills && candidate.missing_skills.length > 0 && (
                <div>
                  <p className="text-muted-foreground text-[10px] label-caps mb-2">Skills to Develop</p>
                  <div className="flex flex-wrap gap-1">
                    {candidate.missing_skills.slice(0, 5).map((skill) => (
                      <span key={skill} className="px-2 py-1 bg-red-500/10 border border-red-500/30 text-red-400 text-[9px] uppercase">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(!candidate.missing_skills || candidate.missing_skills.length === 0) && (
                <div className="flex items-center gap-2 text-green-400 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  <span>All requirements met</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CandidateComparison;
