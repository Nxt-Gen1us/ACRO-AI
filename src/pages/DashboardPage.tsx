import { Users, Briefcase, Target, Sparkles } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { KpiCard } from "@/components/KpiCard";
import { AgentLogPanel } from "@/components/AgentLogPanel";
import { GlassChart } from "@/components/GlassChart";
import { CandidateCard } from "@/components/CandidateCard";
import { candidates, chartData } from "@/data/mockData";

const tooltipStyle = {
  contentStyle: {
    background: "hsl(220 20% 8%)",
    border: "1px solid hsl(0 0% 100% / 0.1)",
    borderRadius: "14px",
    fontSize: "12px",
    boxShadow: "0 8px 30px hsl(0 0% 0% / 0.4)",
  },
  labelStyle: { color: "hsl(210 40% 98%)" },
};

const DashboardPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-extrabold text-foreground">Dashboard</h1>
      <p className="text-sm text-muted-foreground">Overview of your talent intelligence pipeline.</p>
    </div>

    <div className="grid grid-cols-4 gap-4">
      <KpiCard title="Total Candidates" value="2,847" change="+12% this month" icon={Users} color="primary" sparkData={[120, 180, 250, 310, 420, 580]} />
      <KpiCard title="Active Jobs" value="38" change="+5 new this week" icon={Briefcase} color="secondary" sparkData={[20, 25, 28, 30, 34, 38]} />
      <KpiCard title="Match Accuracy" value="95%" change="+3% improvement" icon={Target} color="success" sparkData={[82, 85, 88, 90, 93, 95]} />
      <KpiCard title="New Skills Detected" value="24" change="8 emerging skills" icon={Sparkles} color="accent" sparkData={[5, 8, 12, 15, 19, 24]} />
    </div>

    <div className="grid grid-cols-3 gap-4">
      <div className="col-span-2 space-y-4">
        <GlassChart title="Resume Uploads Over Time">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData.resumeUploads}>
              <defs>
                <linearGradient id="uploadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(217 90% 65%)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(217 90% 65%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip {...tooltipStyle} />
              <Area type="monotone" dataKey="count" stroke="hsl(217 90% 65%)" fill="url(#uploadGrad)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassChart>

        <GlassChart title="Most Common Skills">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData.topSkills} layout="vertical">
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="hsl(217 90% 65%)" />
                  <stop offset="100%" stopColor="hsl(263 70% 58%)" />
                </linearGradient>
              </defs>
              <XAxis type="number" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="skill" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} width={80} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" fill="url(#barGrad)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassChart>
      </div>

      <AgentLogPanel />
    </div>

    <div>
      <h2 className="text-lg font-bold text-foreground mb-4">Recent Candidates</h2>
      <div className="grid grid-cols-2 gap-4">
        {candidates.slice(0, 4).map(c => <CandidateCard key={c.id} candidate={c} />)}
      </div>
    </div>
  </div>
);

export default DashboardPage;
