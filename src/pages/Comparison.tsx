import { useNavigate } from "react-router-dom";
import { candidates } from "@/lib/mockData";
import { ArrowLeft, Zap } from "lucide-react";
import { sharedStyles } from "@/lib/designSystem";
import { useState } from "react";

const Comparison = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string[]>([candidates[0].id, candidates[1].id]);

  const selectedCandidates = candidates.filter((c) => selected.includes(c.id));

  const allSkills = Array.from(
    new Set(candidates.flatMap((c) => c.skills.map((s) => s.name)))
  );

  return (
    <div className="min-h-screen pt-20" style={{ backgroundColor: '#030304' }}>
      <style>{sharedStyles}</style>

      {/* Background */}
      <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="bg-grid" />
      <div className="scanline fixed inset-0 pointer-events-none z-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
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

          <h1 className="text-4xl font-bold" style={{ color: '#fff' }}>
            CANDIDATE <span className="gradient-text">COMPARISON</span>
          </h1>

          <div style={{ width: '80px' }} />
        </div>

        {/* Candidate Selector */}
        <div className="fade-up mb-12 grid grid-cols-2 gap-6" style={{ animationDelay: '0.1s' }}>
          {[0, 1].map((idx) => (
            <div key={idx}>
              <label className="mono text-xs mb-3 block font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                CANDIDATE {idx + 1}
              </label>
              <select
                value={selected[idx]}
                onChange={(e) => {
                  const newSelected = [...selected];
                  newSelected[idx] = e.target.value;
                  setSelected(newSelected);
                }}
                className="w-full p-3 rounded-lg focus:outline-none transition-all"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#fff',
                }}
              >
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Comparison Grid */}
        <div className="fade-up space-y-8" style={{ animationDelay: '0.15s' }}>
          {/* Scores */}
          <div className="grid grid-cols-3 gap-6">
            <div
              className="p-6 rounded-2xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <p className="mono text-xs mb-6 font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>METRIC</p>
              <div className="space-y-6">
                <div>
                  <p className="text-sm font-bold" style={{ color: '#E2E8F0' }}>Match Score</p>
                </div>
                <div>
                  <p className="text-sm font-bold" style={{ color: '#E2E8F0' }}>Tier</p>
                </div>
                <div>
                  <p className="text-sm font-bold" style={{ color: '#E2E8F0' }}>Experience</p>
                </div>
                <div>
                  <p className="text-sm font-bold" style={{ color: '#E2E8F0' }}>Skills Match</p>
                </div>
              </div>
            </div>

            {selectedCandidates.map((candidate) => (
              <div
                key={candidate.id}
                className="p-6 rounded-2xl"
                style={{
                  backgroundColor: 'rgba(247, 147, 26, 0.05)',
                  border: '1px solid rgba(247, 147, 26, 0.2)',
                }}
              >
                <p className="font-bold mb-6 text-lg" style={{ color: '#F7931A' }}>
                  {candidate.name}
                </p>
                <div className="space-y-6">
                  <div>
                    <p className="text-3xl font-bold" style={{ color: '#F7931A' }}>
                      {candidate.score}%
                    </p>
                  </div>
                  <div>
                    <span
                      className="mono text-xs px-2 py-1 rounded font-bold"
                      style={{
                        backgroundColor: 'rgba(247, 147, 26, 0.12)',
                        border: '1px solid rgba(247, 147, 26, 0.3)',
                        color: '#F7931A',
                      }}
                    >
                      {candidate.tier}
                    </span>
                  </div>
                  <div>
                    <p style={{ color: '#E2E8F0', fontWeight: 'bold' }}>{candidate.experience}y</p>
                  </div>
                  <div>
                    <p style={{ color: '#22C55E', fontWeight: 'bold' }}>
                      {candidate.skills.filter((s) => s.present).length}/{candidate.skills.length}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Skills Comparison */}
          <div
            className="p-8 rounded-2xl overflow-x-auto"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <h2 className="text-lg font-bold mb-6" style={{ color: '#fff' }}>Skills Breakdown</h2>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <th className="text-left py-4 px-4 font-bold" style={{ color: '#94A3B8' }}>Skill</th>
                  {selectedCandidates.map((c) => (
                    <th key={c.id} className="text-center py-4 px-4 font-bold" style={{ color: '#94A3B8' }}>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allSkills.map((skill) => (
                  <tr key={skill} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                    <td className="py-4 px-4" style={{ color: '#E2E8F0' }}>
                      {skill}
                    </td>
                    {selectedCandidates.map((c) => {
                      const skillData = c.skills.find((s) => s.name === skill);
                      return (
                        <td key={c.id} className="text-center py-4 px-4">
                          {skillData ? (
                            <span
                              style={{
                                color: skillData.present ? '#22C55E' : '#EF4444',
                                fontWeight: 'bold',
                                fontSize: '16px',
                              }}
                            >
                              {skillData.present ? '✓' : '✗'}
                            </span>
                          ) : (
                            <span style={{ color: '#94A3B8' }}>—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* AI Recommendation */}
          <div
            className="p-8 rounded-2xl"
            style={{
              backgroundColor: 'rgba(247, 147, 26, 0.05)',
              border: '1px solid rgba(247, 147, 26, 0.2)',
              boxShadow: '0 0 20px rgba(247, 147, 26, 0.15)',
            }}
          >
            <div className="flex items-start gap-4">
              <Zap size={24} style={{ color: '#F7931A', marginTop: '2px' }} />
              <div>
                <h3 className="font-bold mb-3 text-lg" style={{ color: '#F7931A' }}>AI Recommendation</h3>
                <p style={{ color: '#E2E8F0', lineHeight: '1.6' }}>
                  Based on skill alignment and experience, <span style={{ color: '#F7931A', fontWeight: 'bold' }}>
                    {selectedCandidates[0].score > selectedCandidates[1].score
                      ? selectedCandidates[0].name
                      : selectedCandidates[1].name}
                  </span> is the stronger candidate for this role. They have better overall match score and more relevant experience.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comparison;
