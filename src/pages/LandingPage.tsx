import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Sparkles, Upload, Play, FileText, Network, Target, BarChart3,
  ArrowRight, CheckCircle2, Zap, Users, Clock, Brain, Cpu, TrendingUp
} from "lucide-react";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { useRef } from "react";

const features = [
  { icon: FileText, title: "Resume Parsing", desc: "AI-powered extraction from PDF, DOCX, and plain text with layout-aware parsing and OCR.", color: "primary" },
  { icon: Network, title: "Skill Normalization", desc: "Intelligent mapping of raw skills to a hierarchical taxonomy with synonym and abbreviation handling.", color: "secondary" },
  { icon: Target, title: "AI Matching", desc: "Semantic matching using embeddings for deep candidate-job compatibility scoring.", color: "accent" },
  { icon: BarChart3, title: "Recruiter Analytics", desc: "Real-time dashboards tracking hiring funnels, skill trends, and match quality metrics.", color: "success" },
];

const steps = [
  { label: "Upload Resume", icon: Upload, desc: "PDF, DOCX, TXT" },
  { label: "Parsing Agent", icon: FileText, desc: "Extract structured data" },
  { label: "Skill Taxonomy", icon: Brain, desc: "Normalize & classify" },
  { label: "Matching Agent", icon: Target, desc: "Semantic scoring" },
  { label: "Dashboard", icon: BarChart3, desc: "Insights & analytics" },
];

const heroPreviewCandidates = [
  { name: "Sarah Chen", role: "Senior Frontend", score: 94, skills: ["React", "TypeScript", "Next.js"] },
  { name: "Priya Patel", role: "ML Engineer", score: 91, skills: ["Python", "TensorFlow", "MLOps"] },
  { name: "Alex Rivera", role: "Full Stack Dev", score: 87, skills: ["Python", "React", "AWS"] },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const LandingPage = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div className="min-h-screen bg-background bg-grid overflow-hidden">
      {/* Background blobs - larger and more vivid */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-10 left-1/4 w-[700px] h-[700px] bg-primary/10 rounded-full blur-[160px] animate-blob" />
        <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[160px] animate-blob-delay" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/6 rounded-full blur-[160px] animate-blob-delay-2" />
      </div>

      {/* Floating particles */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-primary/40 animate-float-particle"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.8}s`,
            }}
          />
        ))}
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="w-4.5 h-4.5 text-foreground" />
          </div>
          <span className="font-bold text-xl text-foreground tracking-tight">TalentIQ</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
          <a href="#workflow" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How it works</a>
          <a href="#stats" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Results</a>
          <Link to="/app" className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5">
            Get Started <ArrowRight className="w-3.5 h-3.5 inline ml-1" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section ref={heroRef} className="relative z-10 max-w-7xl mx-auto px-8 pt-24 pb-36">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="grid lg:grid-cols-2 gap-20 items-center">
          {/* Left */}
          <motion.div variants={stagger} initial="initial" animate="animate">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <Zap className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold text-primary tracking-wide uppercase">Multi-Agent AI Platform</span>
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-5xl lg:text-[3.5rem] xl:text-6xl font-extrabold text-foreground leading-[1.1] tracking-tight">
              Hire Smarter with{" "}
              <span className="text-gradient">Multi-Agent Resume Intelligence</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-7 text-lg text-muted-foreground max-w-lg leading-relaxed">
              Parse resumes, normalize skills, match candidates, and uncover talent instantly with AI-powered agents.
            </motion.p>
            <motion.div variants={fadeUp} className="flex gap-4 mt-10">
              <Link to="/app/upload" className="group inline-flex items-center gap-2.5 px-7 py-3.5 bg-primary text-primary-foreground rounded-2xl font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-1">
                <Upload className="w-4.5 h-4.5" /> Upload Resume
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <button className="inline-flex items-center gap-2.5 px-7 py-3.5 glass-card text-foreground rounded-2xl font-semibold hover:-translate-y-1 transition-all">
                <Play className="w-4.5 h-4.5" /> Watch Demo
              </button>
            </motion.div>

            {/* Trust row */}
            <motion.div variants={fadeUp} className="flex items-center gap-6 mt-10 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-success" /> 10,000+ resumes analyzed</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-success" /> 95% match accuracy</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-success" /> {"< 10s"} processing</span>
            </motion.div>
          </motion.div>

          {/* Right - Animated AI visualization */}
          <motion.div
            initial={{ opacity: 0, y: 40, rotateY: -5 }}
            animate={{ opacity: 1, y: 0, rotateY: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative"
            style={{ perspective: 1000 }}
          >
            {/* Glow backdrop */}
            <div className="absolute -inset-8 bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/10 rounded-3xl blur-3xl" />
            
            <div className="relative glass-card p-6 glow-border">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/25 to-secondary/25 flex items-center justify-center">
                    <Cpu className="w-4.5 h-4.5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">AI Match Engine</p>
                    <p className="text-xs text-muted-foreground">Real-time candidate scoring</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 border border-success/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                  <span className="text-[10px] font-semibold text-success">LIVE</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-4">
                {heroPreviewCandidates.map((c, i) => (
                  <motion.div
                    key={c.name}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.2, duration: 0.5 }}
                    className="flex items-center justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-xs font-bold text-foreground">
                      {c.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.role}</p>
                      <div className="flex gap-1 mt-1">
                        {c.skills.map(s => (
                          <span key={s} className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-primary/10 text-primary/80">{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Animated match circle */}
                  <div className="relative w-12 h-12">
                    <svg className="w-12 h-12 -rotate-90" viewBox="0 0 40 40">
                      <circle cx="20" cy="20" r="16" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
                      <motion.circle
                        cx="20" cy="20" r="16" fill="none"
                        stroke={c.score >= 90 ? "hsl(var(--success))" : "hsl(var(--primary))"}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${c.score} ${100 - c.score}`}
                        initial={{ strokeDasharray: "0 100" }}
                        animate={{ strokeDasharray: `${c.score} ${100 - c.score}` }}
                        transition={{ delay: 1 + i * 0.2, duration: 1, ease: "easeOut" }}
                      />
                    </svg>
                    <span className={`absolute inset-0 flex items-center justify-center text-xs font-bold ${c.score >= 90 ? "text-success" : "text-primary"}`}>
                      {c.score}%
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Connection lines animation */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground"
              >
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> 3 candidates</span>
                <span className="flex items-center gap-1"><Target className="w-3 h-3" /> 12 skills matched</span>
                <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> 91% avg score</span>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Social Proof / Metrics */}
      <section id="stats" className="relative z-10 max-w-7xl mx-auto px-8 py-16">
        <div className="grid grid-cols-4 gap-6">
          {[
            { value: 10000, suffix: "+", label: "Resumes Processed", icon: FileText, glow: "glow-blue" },
            { value: 95, suffix: "%", label: "Matching Accuracy", icon: Target, glow: "glow-green" },
            { value: 5000, suffix: "+", label: "Skills Normalized", icon: Network, glow: "glow-purple" },
            { value: 10, prefix: "<", suffix: "s", label: "Processing Time", icon: Clock, glow: "glow-cyan" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`glass-card p-8 text-center ${s.glow}`}
            >
              <s.icon className="w-7 h-7 text-primary mx-auto mb-4" />
              <p className="text-4xl font-extrabold text-foreground">
                {s.prefix || ""}
                <AnimatedCounter end={s.value} suffix={s.suffix} />
              </p>
              <p className="text-sm text-muted-foreground mt-2">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-8 py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-foreground tracking-tight">Powered by Intelligent Agents</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">Four specialized AI agents work in concert to transform your hiring process end-to-end.</p>
        </motion.div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card-hover animated-gradient-border p-7"
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-${f.color}/20 to-${f.color}/5 border border-${f.color}/20 flex items-center justify-center mb-5`}>
                <f.icon className={`w-5 h-5 text-${f.color}`} />
              </div>
              <h3 className="font-bold text-foreground mb-2 text-lg">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="relative z-10 max-w-7xl mx-auto px-8 py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-foreground tracking-tight">How It Works</h2>
          <p className="mt-4 text-lg text-muted-foreground">From resume upload to actionable talent insights in under 10 seconds.</p>
        </motion.div>
        <div className="flex items-start justify-center gap-3">
          {steps.map((step, i) => (
            <motion.div
              key={step.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="flex items-center gap-3"
            >
              <div className="glass-card-hover p-5 flex flex-col items-center gap-2.5 min-w-[130px] text-center animated-gradient-border">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <step.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs font-semibold text-foreground">{step.label}</span>
                <span className="text-[10px] text-muted-foreground">{step.desc}</span>
                <CheckCircle2 className="w-4 h-4 text-success" />
              </div>
              {i < steps.length - 1 && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 + 0.1 }}
                  className="flex items-center"
                >
                  <div className="w-8 h-0.5 bg-gradient-to-r from-primary/60 to-primary/20 rounded" />
                  <ArrowRight className="w-4 h-4 text-primary/40 -ml-1" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-glass-border py-14 px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-foreground" />
            </div>
            <span className="font-bold text-foreground">TalentIQ</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2024 TalentIQ. Built with Multi-Agent AI.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
