import { motion } from "framer-motion";
import { candidates, jobs as mockJobs } from "@/data/mockData";
import { SkillChip } from "@/components/SkillChip";
import { MatchScoreCircle } from "@/components/MatchScoreCircle";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { MapPin, Clock } from "lucide-react";
import { useState } from "react";
import { useJobs } from "@/hooks/useApi";

const radarData = [
  { subject: "React", A: 95, B: 80 },
  { subject: "TypeScript", A: 90, B: 85 },
  { subject: "AWS", A: 40, B: 70 },
  { subject: "Python", A: 60, B: 75 },
  { subject: "DevOps", A: 50, B: 65 },
];

const JobsPage = () => {
  const { data: dbJobs, isError } = useJobs();
  const jobs = (isError || !dbJobs?.length) ? mockJobs : dbJobs.map(j => ({
    id: j.id,
    title: j.title,
    company: j.company,
    location: j.location || "Remote",
    requiredSkills: Array.isArray(j.required_skills) ? j.required_skills : [],
    niceToHave: Array.isArray(j.preferred_skills) ? j.preferred_skills : [],
    experienceRange: "",
    candidatesMatched: 0,
    postedDate: j.posted_at || "",
  }));
  const [selectedJob, setSelectedJob] = useState(jobs[0]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Job Matching</h1>
        <p className="text-sm text-muted-foreground">Match candidates to open positions using AI.</p>
      </div>

      <div className="grid grid-cols-5 gap-6 h-[calc(100vh-220px)]">
        {/* Job list */}
        <div className="col-span-2 space-y-3 overflow-y-auto pr-2">
          {jobs.map(job => (
            <motion.div
              key={job.id}
              whileHover={{ y: -2 }}
              onClick={() => setSelectedJob(job)}
              className={`glass-card-hover p-5 cursor-pointer ${selectedJob.id === job.id ? "glow-border" : ""}`}
            >
              <h3 className="font-semibold text-foreground">{job.title}</h3>
              <p className="text-sm text-muted-foreground">{job.company}</p>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.experienceRange}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {job.requiredSkills.map(s => <SkillChip key={s} skill={s} />)}
              </div>
              <p className="text-xs text-primary mt-3">{job.candidatesMatched} candidates matched</p>
            </motion.div>
          ))}
        </div>

        {/* Matched candidates */}
        <div className="col-span-3 space-y-4 overflow-y-auto">
          <div className="glass-card p-5">
            <h2 className="text-lg font-semibold text-foreground mb-2">{selectedJob.title} — {selectedJob.company}</h2>
            <div className="flex gap-2 mb-3">
              <span className="text-xs text-muted-foreground">Required:</span>
              {selectedJob.requiredSkills.map(s => <SkillChip key={s} skill={s} />)}
            </div>
            <div className="flex gap-2">
              <span className="text-xs text-muted-foreground">Nice to have:</span>
              {selectedJob.niceToHave.map(s => <SkillChip key={s} skill={s} variant="new" />)}
            </div>
          </div>

          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Candidate Comparison</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(0 0% 100% / 0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(218 11% 65%)", fontSize: 12 }} />
                <Radar name="Top Candidate" dataKey="A" stroke="hsl(217 90% 65%)" fill="hsl(217 90% 65%)" fillOpacity={0.2} />
                <Radar name="Job Req" dataKey="B" stroke="hsl(263 70% 58%)" fill="hsl(263 70% 58%)" fillOpacity={0.1} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <h3 className="text-sm font-semibold text-foreground">Top Matched Candidates</h3>
          {candidates.slice(0, 4).map((c, i) => {
            const missing = selectedJob.requiredSkills.filter(s => !c.topSkills.includes(s));
            return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card-hover p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-sm font-bold text-foreground">{c.avatar}</div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.role} · {c.experienceYears} yrs</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {c.topSkills.map(s => <SkillChip key={s} skill={s} />)}
                      {missing.map(s => <SkillChip key={s} skill={s} variant="missing" />)}
                    </div>
                  </div>
                  <MatchScoreCircle score={c.matchScore} size={48} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default JobsPage;
