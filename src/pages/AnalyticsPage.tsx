import { motion } from "framer-motion";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { GlassChart } from "@/components/GlassChart";
import { chartData } from "@/data/mockData";

const tooltipStyle = {
  contentStyle: { background: "hsl(220 20% 10%)", border: "1px solid hsl(0 0% 100% / 0.1)", borderRadius: "12px", fontSize: "12px" },
  labelStyle: { color: "hsl(210 40% 98%)" },
};

const COLORS = ["hsl(217 90% 65%)", "hsl(263 70% 58%)", "hsl(187 82% 58%)", "hsl(142 71% 45%)", "hsl(38 92% 50%)"];

const AnalyticsPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
      <p className="text-sm text-muted-foreground">Insights into your talent intelligence pipeline.</p>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <GlassChart title="Resume Processing Volume">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData.resumeUploads}>
              <defs>
                <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(217 90% 65%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(217 90% 65%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip {...tooltipStyle} />
              <Area type="monotone" dataKey="count" stroke="hsl(217 90% 65%)" fill="url(#aGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassChart>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <GlassChart title="Match Accuracy Trend">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData.matchAccuracy}>
              <defs>
                <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(142 71% 45%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(142 71% 45%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} domain={[75, 100]} />
              <Tooltip {...tooltipStyle} />
              <Area type="monotone" dataKey="accuracy" stroke="hsl(142 71% 45%)" fill="url(#accGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassChart>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <GlassChart title="Match Score Distribution">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData.matchScoreDistribution}>
              <XAxis dataKey="range" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" fill="hsl(263 70% 58%)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassChart>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <GlassChart title="Hiring Funnel">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData.hiringFunnel} layout="vertical">
              <XAxis type="number" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="stage" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} width={90} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                {chartData.hiringFunnel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </GlassChart>
      </motion.div>
    </div>

    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
      <GlassChart title="Top Skills in Demand">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData.topSkills}>
            <XAxis dataKey="skill" stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(218 11% 65%)" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip {...tooltipStyle} />
            <Bar dataKey="count" fill="hsl(187 82% 58%)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </GlassChart>
    </motion.div>
  </div>
);

export default AnalyticsPage;
