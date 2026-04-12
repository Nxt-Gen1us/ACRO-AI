import { useState, useEffect } from "react";
import { Trophy, Target, TrendingUp, Users, ChevronRight, Sparkles, AlertCircle, Download, Filter, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Job {
  id: string;
  title: string;
  company: string;
  required_skills: string[];
  preferred_skills: string[];
}

interface RankedCandidate {
  rank: number;
  candidate_id: string;
  full_name: string;
  email: string;
  location: string;
  score: number;
  tier: string;
  missing: string[];
  matched_required: string[];
  matched_preferred: string[];
  upskill_paths: any[];
}

const JobRanking = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<string>("");
  const [rankings, setRankings] = useState<RankedCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [comparing, setComparing] = useState<string[]>([]);
  const [jobRoles, setJobRoles] = useState<string[]>([]);
  const [selectedJobRole, setSelectedJobRole] = useState<string>("all");
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:3001/api/jobs")
      .then(res => res.json())
      .then(setJobs)
      .catch(console.error);
    
    // Fetch unique job roles
    fetch("http://localhost:3001/api/candidates/job-roles")
      .then(res => res.json())
      .then(data => setJobRoles(data.map((r: any) => r.job_role)))
      .catch(console.error);
  }, []);

  const loadRankings = async (jobId: string) => {
    setLoading(true);
    setSelectedJob(jobId);
    try {
      // First trigger matching for all candidates with matching job role
      await fetch(`http://localhost:8000/api/v1/agent3/match/job/${jobId}/all`, {
        method: "POST",
      });
      
      // Then fetch the leaderboard
      const res = await fetch(`http://localhost:8000/api/v1/agent3/leaderboard/${jobId}`);
      const data = await res.json();
      
      const ranked = data.map((item: any, idx: number) => ({
        rank: idx + 1,
        candidate_id: item.id,
        full_name: item.full_name,
        email: item.email,
        location: item.location,
        score: item.match_score,
        tier: JSON.parse(item.match_details || "{}").tier || "C",
        missing: JSON.parse(item.missing_skills || "[]"),
        matched_required: JSON.parse(item.match_details || "{}").matched_required || [],
        matched_preferred: JSON.parse(item.match_details || "{}").matched_preferred || [],
        upskill_paths: JSON.parse(item.match_details || "{}").upskill_paths || [],
      }));
      
      setRankings(ranked);
    } catch (error) {
      console.error("Failed to load rankings:", error);
    }
    setLoading(false);
  };

  const toggleCompare = (candidateId: string) => {
    setComparing(prev =>
      prev.includes(candidateId)
        ? prev.filter(id => id !== candidateId)
        : prev.length < 3
        ? [...prev, candidateId]
        : prev
    );
  };

  const selectedJobData = jobs.find(j => j.id === selectedJob);
  const filteredJobs = selectedJobRole === "all" 
    ? jobs 
    : jobs.filter(j => (j as any).job_role === selectedJobRole);
  const topCandidate = rankings.length > 0 ? rankings[0] : null;

  return (
    <div className="min-h-screen bg-background p-8 md:p-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <span className="label-caps text-primary text-[10px]">Candidate Ranking</span>
          <h1 className="font-display font-black text-4xl md:text-6xl uppercase tracking-[-0.05em] text-foreground leading-[0.9] mt-2">
            JOB<br /><span className="text-primary">LEADERBOARD</span>
          </h1>
          <p className="mt-4 text-muted-foreground text-sm max-w-lg">
            Rank all candidates against a job requirement. See best matches, skill gaps, and comparison.
          </p>
          <div className="mt-6 w-12 h-[2px] bg-primary" />
        </div>

        {/* Job Selection */}
        <div className="mb-8 border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-4 h-4 text-primary" />
            <span className="label-caps text-foreground text-[11px]">Select Job Position</span>
          </div>
          
          {/* Job Role Filter */}
          {jobRoles.length > 0 && (
            <div className="mb-4">
              <label className="text-muted-foreground text-xs mb-2 block">Filter by Job Role:</label>
              <select
                value={selectedJobRole}
                onChange={(e) => setSelectedJobRole(e.target.value)}
                className="w-full md:w-64 px-3 py-2 border border-border bg-background text-foreground text-sm"
              >
                <option value="all">All Job Roles</option>
                {jobRoles.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredJobs.map((job) => (
              <button
                key={job.id}
                onClick={() => loadRankings(job.id)}
                className={`p-4 border text-left transition-all ${
                  selectedJob === job.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <p className="font-display font-black text-sm uppercase tracking-tight text-foreground">
                  {job.title}
                </p>
                <p className="text-muted-foreground text-xs mt-1">{job.company}</p>
                {(job as any).job_role && (
                  <p className="text-primary text-[10px] mt-1 uppercase">{(job as any).job_role}</p>
                )}
                <div className="flex gap-2 mt-2">
                  <span className="text-[10px] text-primary">{job.required_skills?.length || 0} required</span>
                  <span className="text-[10px] text-muted-foreground">{job.preferred_skills?.length || 0} preferred</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-primary animate-pulse" />
              <span className="text-muted-foreground text-sm">Matching candidates with {selectedJobData?.job_role || 'this role'}...</span>
            </div>
          </div>
        )}

        {/* Best Match Highlight */}
        {topCandidate && selectedJobData && (
          <div className="mb-8 border-2 border-primary bg-primary/5 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-primary" />
              <span className="label-caps text-primary text-[11px]">Best Match</span>
            </div>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="font-display font-black text-2xl uppercase tracking-tight text-foreground">
                  {topCandidate.full_name}
                </h2>
                <p className="text-muted-foreground text-sm mt-1">{topCandidate.email}</p>
                <p className="text-muted-foreground text-xs">{topCandidate.location}</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-display font-black text-primary">
                  {topCandidate.score}%
                </div>
                <div className={`mt-1 px-3 py-1 inline-block border text-xs font-bold ${
                  topCandidate.tier === "S" ? "border-green-500 text-green-400" :
                  topCandidate.tier === "A" ? "border-blue-500 text-blue-400" :
                  "border-yellow-500 text-yellow-400"
                }`}>
                  TIER {topCandidate.tier}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div>
                <p className="text-muted-foreground text-[10px] label-caps mb-2">Matched Skills</p>
                <div className="flex flex-wrap gap-1">
                  {topCandidate.matched_required.slice(0, 8).map((skill: string) => (
                    <span key={skill} className="px-2 py-1 bg-green-500/10 border border-green-500/30 text-green-400 text-[9px] uppercase">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-[10px] label-caps mb-2">Missing Skills</p>
                <div className="flex flex-wrap gap-1">
                  {topCandidate.missing.length === 0 ? (
                    <span className="text-green-400 text-xs">✓ All requirements met</span>
                  ) : (
                    topCandidate.missing.slice(0, 6).map((skill: string) => (
                      <span key={skill} className="px-2 py-1 bg-red-500/10 border border-red-500/30 text-red-400 text-[9px] uppercase">
                        {skill}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate(`/candidate/${topCandidate.candidate_id}`)}
              className="mt-4 text-primary text-sm hover:underline flex items-center gap-1"
            >
              View Full Profile <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Rankings Table */}
        {rankings.length > 0 && (
          <div className="border border-border">
            <div className="p-4 border-b border-border bg-secondary/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  <span className="label-caps text-foreground text-[11px]">All Candidates ({rankings.length})</span>
                </div>
                {comparing.length > 0 && (
                  <button
                    onClick={() => navigate(`/comparison?ids=${comparing.join(",")}&job=${selectedJob}`)}
                    className="px-4 py-2 border border-primary text-primary text-xs hover:bg-primary/10 transition-colors"
                  >
                    COMPARE {comparing.length} CANDIDATES
                  </button>
                )}
              </div>
            </div>
            
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-border bg-secondary/10 text-[10px] label-caps text-muted-foreground">
              <div className="col-span-1">Rank</div>
              <div className="col-span-4">Candidate</div>
              <div className="col-span-2">Score</div>
              <div className="col-span-2">Tier</div>
              <div className="col-span-2">Missing</div>
              <div className="col-span-1">Compare</div>
            </div>

            {/* Table Rows */}
            {rankings.map((candidate) => (
              <div
                key={candidate.candidate_id}
                className="grid grid-cols-12 gap-4 p-4 border-b border-border hover:bg-secondary/20 transition-colors"
              >
                <div className="col-span-1 flex items-center">
                  <div className={`w-8 h-8 flex items-center justify-center font-display font-black ${
                    candidate.rank === 1 ? "text-primary text-lg" : "text-muted-foreground text-sm"
                  }`}>
                    {candidate.rank === 1 && <Trophy className="w-5 h-5 text-primary" />}
                    {candidate.rank !== 1 && candidate.rank}
                  </div>
                </div>
                <div className="col-span-4 flex flex-col justify-center">
                  <p className="text-foreground text-sm font-medium">{candidate.full_name}</p>
                  <p className="text-muted-foreground text-xs">{candidate.email}</p>
                </div>
                <div className="col-span-2 flex items-center">
                  <div className="text-foreground text-lg font-bold">{candidate.score}%</div>
                </div>
                <div className="col-span-2 flex items-center">
                  <div className={`px-3 py-1 border text-xs font-bold ${
                    candidate.tier === "S" ? "border-green-500/30 text-green-400" :
                    candidate.tier === "A" ? "border-blue-500/30 text-blue-400" :
                    candidate.tier === "B" ? "border-yellow-500/30 text-yellow-400" :
                    "border-border text-muted-foreground"
                  }`}>
                    {candidate.tier}
                  </div>
                </div>
                <div className="col-span-2 flex items-center">
                  <span className={`text-sm ${candidate.missing.length === 0 ? "text-green-400" : "text-red-400"}`}>
                    {candidate.missing.length === 0 ? "None" : candidate.missing.length}
                  </span>
                </div>
                <div className="col-span-1 flex items-center">
                  <input
                    type="checkbox"
                    checked={comparing.includes(candidate.candidate_id)}
                    onChange={() => toggleCompare(candidate.candidate_id)}
                    disabled={comparing.length >= 3 && !comparing.includes(candidate.candidate_id)}
                    className="w-4 h-4 accent-primary"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && rankings.length === 0 && selectedJob && (
          <div className="border border-border p-12 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-sm">No candidates found for this job.</p>
            <p className="text-muted-foreground text-xs mt-2">Upload resumes and run the orchestrated pipeline first.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobRanking;
