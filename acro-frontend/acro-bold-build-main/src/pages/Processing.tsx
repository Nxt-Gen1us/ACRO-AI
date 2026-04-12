'use client';

import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface AgentState {
  id: number;
  title: string;
  status: 'pending' | 'active' | 'completed';
  theme: 'green' | 'teal' | 'orange';
  content: string[];
  footer: string;
  details?: string;
}

export default function Processing() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || { fileCount: 12 };
  
  const [progress, setProgress] = useState(0);
  const [agents, setAgents] = useState<AgentState[]>([
    {
      id: 1,
      title: 'Agent 1 — Parsing',
      status: 'completed',
      theme: 'green',
      content: ['12 resumes parsed into structured JSON'],
      footer: 'Processing time: ~2.3s avg • 12 / 12 completed',
      details: 'Claude Sonnet 4.6 — 12 API calls — 0 failures',
    },
    {
      id: 2,
      title: 'Agent 2 — Normalisation',
      status: 'completed',
      theme: 'teal',
      content: ['Skill taxonomy mapped — 84 canonical skills resolved', 'TensorFlow + PyTorch → Deep Learning (hierarchy inferred)'],
      footer: 'BGE-base-en-v1.5 • Local • Low latency • ChromaDB',
    },
    {
      id: 3,
      title: 'Agent 3 — Matching',
      status: 'active',
      theme: 'orange',
      content: ['Loading FAANG persona weights...', 'Computing weighted cosine similarity — candidate 8 / 12', 'Scoring gap criticality + trainability index...'],
      footer: 'FAANG persona • BGE vectors • 8 / 12 scored',
    },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 15;
      });
    }, 800);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAgents((prev) =>
        prev.map((agent) =>
          agent.id === 3 ? { ...agent, status: 'completed' } : agent
        )
      );
      setProgress(100);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const skillTags = ['TF', 'PyTorch', 'Deep Learning', 'AWS', 'Kubernetes', 'Python', 'ReactJS', 'Node.js', 'PostgreSQL', 'Docker'];

  const getThemeColors = (theme: string) => {
    switch (theme) {
      case 'green':
        return {
          glow: 'rgba(34, 197, 94, 0.15)',
          border: 'rgba(34, 197, 94, 0.3)',
          text: '#22C55E',
          bg: 'rgba(34, 197, 94, 0.05)',
        };
      case 'teal':
        return {
          glow: 'rgba(20, 184, 166, 0.15)',
          border: 'rgba(20, 184, 166, 0.3)',
          text: '#14B8A6',
          bg: 'rgba(20, 184, 166, 0.05)',
        };
      case 'orange':
        return {
          glow: 'rgba(247, 147, 26, 0.15)',
          border: 'rgba(247, 147, 26, 0.3)',
          text: '#F7931A',
          bg: 'rgba(247, 147, 26, 0.05)',
        };
      default:
        return {
          glow: 'rgba(247, 147, 26, 0.15)',
          border: 'rgba(247, 147, 26, 0.3)',
          text: '#F7931A',
          bg: 'rgba(247, 147, 26, 0.05)',
        };
    }
  };

  return (
    <div className="min-h-screen overflow-hidden pt-20" style={{ backgroundColor: '#030304' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

        * { font-family: 'Inter', sans-serif; }
        h1, h2, h3, h4, h5, h6 { font-family: 'Space Grotesk', sans-serif; }
        .mono { font-family: 'JetBrains Mono', monospace; }

        .bg-grid {
          position: absolute;
          inset: 0;
          background-size: 60px 60px;
          background-image:
            linear-gradient(to right, rgba(30, 41, 59, 0.4) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(30, 41, 59, 0.4) 1px, transparent 1px);
          mask-image: radial-gradient(ellipse 80% 60% at 50% 40%, black 30%, transparent 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 60% at 50% 40%, black 30%, transparent 100%);
          pointer-events: none;
          z-index: 1;
        }

        @keyframes breathe {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }

        .orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          z-index: 0;
        }

        .orb-1 {
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(255, 214, 0, 0.12) 0%, transparent 70%);
          top: -200px;
          right: -150px;
          animation: breathe 8s ease-in-out infinite;
        }

        .orb-2 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(255, 214, 0, 0.06) 0%, transparent 70%);
          bottom: -100px;
          left: -100px;
          animation: breathe 11s ease-in-out infinite reverse;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        @keyframes slideIn {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; }
        }

        .fade-up { animation: fadeUp 0.7s ease both; }
        .pulse-dot { width: 8px; height: 8px; background: #FFD600; border-radius: 50%; animation: pulse 2s ease-in-out infinite; }
        .progress-fill { animation: slideIn 0.8s ease-out; }
        .spinner { animation: spin 2s linear infinite; }

        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(900px); }
        }

        .scanline::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(to right, transparent, rgba(255, 214, 0, 0.15), transparent);
          animation: scanline 12s linear infinite;
        }

        .corner-bracket {
          position: absolute;
          width: 10px;
          height: 10px;
          border: 1px solid rgba(255, 214, 0, 0.5);
        }

        .corner-tl { top: 12px; left: 12px; border-right: none; border-bottom: none; border-radius: 4px 0 0 0; }
        .corner-tr { top: 12px; right: 12px; border-left: none; border-bottom: none; border-radius: 0 4px 0 0; }
        .corner-bl { bottom: 12px; left: 12px; border-right: none; border-top: none; border-radius: 0 0 0 4px; }
        .corner-br { bottom: 12px; right: 12px; border-left: none; border-top: none; border-radius: 0 0 4px 0; }

        .gradient-text {
          background: linear-gradient(90deg, #FFD600, #FFD600, #FFD600);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="bg-grid" />
      <div className="scanline fixed inset-0 pointer-events-none z-0" />

      <div className="relative z-10 max-w-5xl mx-auto px-8 py-16">
        <div
          className="fade-up inline-flex items-center gap-2 mb-12 px-3.5 py-1.5 rounded-full mono text-xs"
          style={{
            backgroundColor: 'rgba(255, 214, 0, 0.08)',
            border: '1px solid rgba(255, 214, 0, 0.25)',
            color: '#FFD600',
            letterSpacing: '0.12em',
          }}
        >
          <div className="pulse-dot" />
          <span>Pipeline Active • LangGraph Orchestrator</span>
        </div>

        <div className="fade-up mb-8" style={{ animationDelay: '0.1s' }}>
          <h1 className="text-6xl font-bold leading-tight" style={{ color: '#fff' }}>
            PROCESSING
            <br />
            <span className="gradient-text">CANDIDATES</span>
          </h1>
        </div>

        <p
          className="fade-up text-sm leading-relaxed mb-12 max-w-2xl"
          style={{
            animationDelay: '0.15s',
            color: '#94A3B8',
          }}
        >
          Three specialised agents are working in sequence. Each agent reads from shared state, executes its task, and writes results back into the pipeline.
        </p>

        <div className="fade-up grid grid-cols-2 gap-6 mb-12" style={{ animationDelay: '0.2s' }}>
          <div
            className="p-6 rounded-2xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 32px -8px rgba(255, 214, 0, 0.1)',
            }}
          >
            <div className="text-4xl font-bold mb-2" style={{ color: '#FFD600' }}>
              {state.fileCount || 12}
            </div>
            <div className="mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
              RESUMES LOADED
            </div>
          </div>

          <div
            className="p-6 rounded-2xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 32px -8px rgba(255, 214, 0, 0.1)',
            }}
          >
            <div className="text-4xl font-bold mb-2" style={{ color: '#FFD600' }}>
              {Math.floor((state.fileCount || 12) * (progress / 100))}
            </div>
            <div className="mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
              PROCESSED
            </div>
          </div>
        </div>

        <div className="fade-up mb-12" style={{ animationDelay: '0.25s' }}>
          <div className="flex items-center justify-between mb-4">
            <span className="mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
              OVERALL PIPELINE PROGRESS
            </span>
            <span className="mono text-xs font-medium" style={{ color: '#FFD600' }}>
              {Math.floor(progress)}%
            </span>
          </div>

          <div
            className="relative h-1 rounded-full overflow-hidden"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div
              className="h-full progress-fill"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #FFD600, #FFD600)',
                boxShadow: '0 0 20px rgba(255, 214, 0, 0.6)',
                transition: 'width 0.3s ease-out',
              }}
            />
          </div>

          <div className="flex flex-wrap gap-2 mt-6">
            {skillTags.map((tag, idx) => (
              <span
                key={tag}
                className="mono text-xs px-3 py-1 rounded-full"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: 'rgba(148, 163, 184, 0.7)',
                  opacity: 0.6 + (idx % 3) * 0.15,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="fade-up space-y-6" style={{ animationDelay: '0.3s' }}>
          {agents.map((agent, idx) => {
            const colors = getThemeColors(agent.theme);
            const isActive = agent.status === 'active';
            const isCompleted = agent.status === 'completed';

            return (
              <div
                key={agent.id}
                className="relative rounded-2xl p-6 transition-all"
                style={{
                  backgroundColor: colors.bg,
                  border: `1px solid ${colors.border}`,
                  boxShadow: isActive ? `0 0 32px -8px ${colors.glow}` : `0 8px 32px -8px ${colors.glow}`,
                }}
              >
                <div className="corner-bracket corner-tl" style={{ borderColor: colors.text }} />
                <div className="corner-bracket corner-tr" style={{ borderColor: colors.text }} />
                <div className="corner-bracket corner-bl" style={{ borderColor: colors.text }} />
                <div className="corner-bracket corner-br" style={{ borderColor: colors.text }} />

                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div
                      className="mono text-lg font-bold mt-1"
                      style={{ color: colors.text }}
                    >
                      {String(agent.id).padStart(2, '0')}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold mb-2" style={{ color: '#fff' }}>
                        {agent.title}
                      </h3>
                      {agent.details && (
                        <p className="mono text-xs mb-3" style={{ color: colors.text }}>
                          {agent.details}
                        </p>
                      )}
                      <div className="space-y-1">
                        {agent.content.map((line, i) => (
                          <p key={i} className="text-sm" style={{ color: '#E2E8F0' }}>
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>

                  {isActive && (
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full spinner"
                        style={{ backgroundColor: colors.text }}
                      />
                    </div>
                  )}

                  {isCompleted && (
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: colors.bg, border: `2px solid ${colors.text}` }}
                    >
                      <span style={{ color: colors.text, fontSize: '12px' }}>✓</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t" style={{ borderColor: colors.border }}>
                  <p className="mono text-xs" style={{ color: 'rgba(148, 163, 184, 0.7)' }}>
                    {agent.footer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="fade-up flex justify-center mt-16" style={{ animationDelay: '0.35s' }}>
          <button
            onClick={() => navigate('/ranking')}
            className="flex flex-col items-center gap-2 transition-all hover:scale-110"
            style={{ color: 'rgba(255, 214, 0, 0.6)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#FFD600')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 214, 0, 0.6)')}
          >
            <ChevronDown size={24} />
            <span className="mono text-xs" style={{ letterSpacing: '0.08em' }}>VIEW RANKINGS</span>
          </button>
        </div>
      </div>
    </div>
  );
}
