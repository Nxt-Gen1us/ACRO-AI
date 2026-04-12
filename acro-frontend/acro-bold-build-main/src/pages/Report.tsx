import { useNavigate } from "react-router-dom";
import { candidates } from "@/lib/mockData";
import { ArrowLeft, Download, Share2, TrendingUp, Users, Target, Award } from "lucide-react";
import { sharedStyles } from "@/lib/designSystem";

const Report = () => {
  const navigate = useNavigate();

  const avgScore = Math.round(candidates.reduce((a, c) => a + c.score, 0) / candidates.length);
  const topScore = Math.max(...candidates.map((c) => c.score));
  const tierDistribution = {
    S: candidates.filter((c) => c.tier === "S").length,
    A: candidates.filter((c) => c.tier === "A").length,
    B: candidates.filter((c) => c.tier === "B").length,
    C: candidates.filter((c) => c.tier === "C").length,
  };

  return (
    <div className="min-h-screen pt-20" style={{ backgroundColor: '#030304' }}>
      <style>{sharedStyles}</style>

      {/* Background */}
      <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="bg-grid" />
      <div className="scanline fixed inset-0 pointer-events-none z-0" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="fade-up flex items-center justify-between mb-12">
          <button
            onClick={() => navigate("/ranking")}
            className="flex items-center gap-2 transition-all hover:gap-3"
            style={{ color: '#F7931A' }}
          >
            <ArrowLeft size={20} />
            <span className="mono text-sm font-bold">BACK</span>
          </button>

          <div className="flex gap-3">
            <button
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all font-medium"
              style={{
                backgroundColor: 'rgba(247, 147, 26, 0.1)',
                border: '1px solid rgba(247, 147, 26, 0.3)',
                color: '#F7931A',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(247, 147, 26, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(247, 147, 26, 0.1)';
              }}
            >
              <Share2 size={16} />
              <span className="mono text-xs font-bold">SHARE</span>
            </button>
            <button
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all font-medium"
              style={{
                background: 'linear-gradient(135deg, #EA580C, #F7931A)',
                color: '#fff',
                boxShadow: '0 0 20px rgba(247, 147, 26, 0.3)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 0 30px rgba(247, 147, 26, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(247, 147, 26, 0.3)';
              }}
            >
              <Download size={16} />
              <span className="mono text-xs font-bold">EXPORT PDF</span>
            </button>
          </div>
        </div>

        {/* Report Title */}
        <div className="fade-up mb-12 text-center" style={{ animationDelay: '0.1s' }}>
          <h1 className="text-5xl font-bold mb-4" style={{ color: '#fff' }}>
            RECRUITMENT <span className="gradient-text">REPORT</span>
          </h1>
          <p style={{ color: '#94A3B8' }}>
            Generated on {new Date().toLocaleDateString()} • {candidates.length} candidates analysed
          </p>
        </div>

        {/* Key Metrics */}
        <div className="fade-up grid grid-cols-2 md:grid-cols-4 gap-4 mb-12" style={{ animationDelay: '0.15s' }}>
          {[
            { label: "Total Candidates", value: candidates.length.toString(), icon: Users },
            { label: "Avg Score", value: avgScore.toString(), icon: TrendingUp },
            { label: "Top Score", value: topScore.toString(), icon: Award },
            { label: "Tier S Count", value: tierDistribution.S.toString(), icon: Target },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="mono text-xs font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                    {m.label}
                  </p>
                  <Icon size={16} style={{ color: '#F7931A' }} />
                </div>
                <p className="text-2xl font-bold" style={{ color: '#F7931A' }}>
                  {m.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Executive Summary */}
        <div className="fade-up mb-12" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-2xl font-bold mb-4" style={{ color: '#fff' }}>Executive Summary</h2>
          <div
            className="p-8 rounded-2xl"
            style={{
              backgroundColor: 'rgba(247, 147, 26, 0.05)',
              border: '1px solid rgba(247, 147, 26, 0.2)',
            }}
          >
            <p style={{ color: '#E2E8F0', lineHeight: '1.8' }}>
              This recruitment cycle analysed {candidates.length} candidates using advanced AI-powered semantic matching. The average match score of {avgScore}% indicates a strong candidate pool. With {tierDistribution.S} tier-S candidates identified, we recommend prioritizing interviews with top performers. The analysis reveals strong technical alignment across the board, with most candidates possessing core required skills.
            </p>
          </div>
        </div>

        {/* Tier Distribution */}
        <div className="fade-up mb-12" style={{ animationDelay: '0.25s' }}>
          <h2 className="text-2xl font-bold mb-4" style={{ color: '#fff' }}>Tier Distribution</h2>
          <div className="grid grid-cols-4 gap-4">
            {Object.entries(tierDistribution).map(([tier, count]) => (
              <div
                key={tier}
                className="p-6 rounded-2xl text-center"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <p className="text-3xl font-bold mb-2" style={{ color: '#F7931A' }}>
                  {count}
                </p>
                <p className="mono text-xs font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                  TIER {tier}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Candidates */}
        <div className="fade-up mb-12" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-2xl font-bold mb-4" style={{ color: '#fff' }}>Top Candidates</h2>
          <div className="space-y-3">
            {candidates
              .sort((a, b) => b.score - a.score)
              .slice(0, 5)
              .map((c, idx) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-6 rounded-xl"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold" style={{ color: '#F7931A' }}>
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="font-bold" style={{ color: '#fff' }}>
                        {c.name}
                      </p>
                      <p className="text-sm" style={{ color: '#94A3B8' }}>
                        {c.role} • {c.experience}y exp
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold" style={{ color: '#F7931A' }}>
                      {c.score}%
                    </p>
                    <span
                      className="mono text-xs px-2 py-1 rounded inline-block mt-1 font-bold"
                      style={{
                        backgroundColor: 'rgba(247, 147, 26, 0.12)',
                        border: '1px solid rgba(247, 147, 26, 0.3)',
                        color: '#F7931A',
                      }}
                    >
                      TIER {c.tier}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="fade-up" style={{ animationDelay: '0.35s' }}>
          <h2 className="text-2xl font-bold mb-4" style={{ color: '#fff' }}>Recommendations</h2>
          <div
            className="p-8 rounded-2xl space-y-4"
            style={{
              backgroundColor: 'rgba(34, 197, 94, 0.05)',
              border: '1px solid rgba(34, 197, 94, 0.2)',
            }}
          >
            <div className="flex gap-4">
              <span style={{ color: '#22C55E', fontWeight: 'bold', fontSize: '18px' }}>1.</span>
              <p style={{ color: '#E2E8F0' }}>
                Prioritize interviews with tier-S candidates for immediate consideration
              </p>
            </div>
            <div className="flex gap-4">
              <span style={{ color: '#22C55E', fontWeight: 'bold', fontSize: '18px' }}>2.</span>
              <p style={{ color: '#E2E8F0' }}>
                Consider tier-A candidates as strong backup options with high potential
              </p>
            </div>
            <div className="flex gap-4">
              <span style={{ color: '#22C55E', fontWeight: 'bold', fontSize: '18px' }}>3.</span>
              <p style={{ color: '#E2E8F0' }}>
                Tier-B candidates may require additional training but show promise
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;
