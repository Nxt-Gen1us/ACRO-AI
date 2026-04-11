import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Mail, Phone, MapPin, Linkedin, Github, Briefcase, GraduationCap, FolderOpen, Lightbulb } from "lucide-react";
import { candidates } from "@/data/mockData";
import { MatchScoreCircle } from "@/components/MatchScoreCircle";
import { SkillChip } from "@/components/SkillChip";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";

const radarData = [
  { subject: "Frontend", A: 90, B: 80 },
  { subject: "Backend", A: 70, B: 85 },
  { subject: "DevOps", A: 60, B: 70 },
  { subject: "Data", A: 40, B: 90 },
  { subject: "Cloud", A: 75, B: 65 },
  { subject: "Leadership", A: 85, B: 50 },
];

const tabs = ["Summary", "Skills", "Experience", "Education", "Projects", "Match Analysis"];

const CandidateDetailPage = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("Summary");
  const candidate = candidates.find(c => c.id === id) || candidates[0];

  const missingSkills = ["Docker", "AWS Lambda", "Terraform"];
  const learningPaths = [
    { title: "Docker for Developers", provider: "Udemy", duration: "8 hours" },
    { title: "AWS Solutions Architect", provider: "AWS", duration: "40 hours" },
  ];

  return (
    <div className="space-y-6">
      <Link to="/app/candidates" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Candidates
      </Link>

      {/* Profile card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center text-2xl font-bold text-foreground">
            {candidate.avatar}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">{candidate.name}</h1>
            <p className="text-muted-foreground">{candidate.role}</p>
            <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{candidate.email}</span>
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{candidate.phone}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{candidate.location}</span>
              <span className="flex items-center gap-1"><Linkedin className="w-3.5 h-3.5" />LinkedIn</span>
              <span className="flex items-center gap-1"><Github className="w-3.5 h-3.5" />GitHub</span>
            </div>
          </div>
          <MatchScoreCircle score={candidate.matchScore} size={80} />
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface rounded-xl border border-glass-border">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {activeTab === "Summary" && (
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card p-5 space-y-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2"><Briefcase className="w-4 h-4 text-primary" /> Experience</h3>
              <div className="space-y-4">
                {[
                  { role: "Senior Frontend Engineer", company: "TechCorp", period: "2021 - Present", desc: "Led React architecture for enterprise SaaS platform." },
                  { role: "Frontend Developer", company: "StartupXYZ", period: "2018 - 2021", desc: "Built customer-facing dashboards with React and TypeScript." },
                ].map(exp => (
                  <div key={exp.role} className="border-l-2 border-primary/30 pl-4">
                    <p className="text-sm font-medium text-foreground">{exp.role}</p>
                    <p className="text-xs text-muted-foreground">{exp.company} · {exp.period}</p>
                    <p className="text-xs text-muted-foreground mt-1">{exp.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div className="glass-card p-5">
                <h3 className="font-semibold text-foreground flex items-center gap-2"><GraduationCap className="w-4 h-4 text-secondary" /> Education</h3>
                <div className="mt-3 border-l-2 border-secondary/30 pl-4">
                  <p className="text-sm font-medium text-foreground">B.S. Computer Science</p>
                  <p className="text-xs text-muted-foreground">Stanford University · 2014 - 2018</p>
                </div>
              </div>
              <div className="glass-card p-5">
                <h3 className="font-semibold text-foreground flex items-center gap-2"><FolderOpen className="w-4 h-4 text-accent" /> Projects</h3>
                <div className="mt-3 space-y-2">
                  <div className="border-l-2 border-accent/30 pl-4">
                    <p className="text-sm font-medium text-foreground">Open Source Design System</p>
                    <p className="text-xs text-muted-foreground">React component library with 2k+ GitHub stars</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Skills" && (
          <div className="glass-card p-5">
            <h3 className="font-semibold text-foreground mb-4">Skills Profile</h3>
            <div className="flex flex-wrap gap-2">
              {candidate.topSkills.map(s => <SkillChip key={s} skill={s} />)}
              {["CSS", "HTML5", "Git", "Jest", "Webpack", "Figma"].map(s => <SkillChip key={s} skill={s} />)}
            </div>
          </div>
        )}

        {activeTab === "Match Analysis" && (
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card p-5">
              <h3 className="font-semibold text-foreground mb-4">Skill Radar</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(0 0% 100% / 0.08)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(218 11% 65%)", fontSize: 12 }} />
                  <Radar name="Candidate" dataKey="A" stroke="hsl(217 90% 65%)" fill="hsl(217 90% 65%)" fillOpacity={0.2} />
                  <Radar name="Job Req" dataKey="B" stroke="hsl(263 70% 58%)" fill="hsl(263 70% 58%)" fillOpacity={0.1} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              <div className="glass-card p-5 border-destructive/20">
                <h3 className="font-semibold text-foreground mb-3">Missing Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {missingSkills.map(s => <SkillChip key={s} skill={s} variant="missing" />)}
                </div>
              </div>
              <div className="glass-card p-5 glow-border-accent">
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-accent" /> Recommended Learning
                </h3>
                <div className="space-y-2">
                  {learningPaths.map(lp => (
                    <div key={lp.title} className="flex items-center justify-between p-3 rounded-xl bg-surface border border-glass-border">
                      <div>
                        <p className="text-sm font-medium text-foreground">{lp.title}</p>
                        <p className="text-xs text-muted-foreground">{lp.provider} · {lp.duration}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {(activeTab === "Experience" || activeTab === "Education" || activeTab === "Projects") && (
          <div className="glass-card p-10 text-center">
            <p className="text-muted-foreground">Detailed {activeTab.toLowerCase()} view coming soon.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default CandidateDetailPage;
