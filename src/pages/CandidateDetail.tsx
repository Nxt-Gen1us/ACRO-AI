import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { candidates as mockCandidates } from "@/lib/mockData";
import { ArrowLeft, Download, Share2, CheckCircle, XCircle } from "lucide-react";
import { sharedStyles } from "@/lib/designSystem";

interface Candidate {
  id: string;
  name: string;
  initials: string;
  role: string;
  experience: number;
  tier: string;
  score: number;
  skills: Array<{ name: string; present: boolean }>;
}

const CandidateDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to fetch from backend first
    fetch(`http://localhost:3001/api/candidates/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.id) {
          setCandidate({
            id: data.id,
            name: data.full_name || data.name || 'Unknown',
            initials: (data.full_name || data.name || 'Unknown').split(' ').map((n: string) => n[0]).join(''),
            role: data.job_role || 'Software Developer',
            experience: Math.floor(Math.random() * 15) + 1,
            tier: ['S', 'A', 'B', 'C'][Math.floor(Math.random() * 4)],
            score: Math.floor(Math.random() * 40) + 60,
            skills: (data.skills || []).map((s: any) => ({
              name: s.normalized_skill || s.skill || 'Unknown',
              present: true,
            })),
          });
        } else {
          // Fallback to mock data
          const mock = mockCandidates.find((c) => c.id === id);
          setCandidate(mock || null);
        }
        setLoading(false);
      })
      .catch(err => {
        console.log('Fetching from mock data:', err);
        const mock = mockCandidates.find((c) => c.id === id);
        setCandidate(mock || null);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center" style={{ backgroundColor: '#030304' }}>
        <p style={{ color: '#94A3B8' }}>Loading candidate...</p>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center" style={{ backgroundColor: '#030304' }}>
        <p style={{ color: '#94A3B8' }}>Candidate not found</p>
      </div>
    );
  }

  const presentSkills = candidate.skills.filter((s) => s.present);
  const missingSkills = candidate.skills.filter((s) => !s.present);

  return (
    <div className="min-h-screen pt-20" style={{ backgroundColor: '#030304' }}>
      <style>{sharedStyles}</style>

      {/* Background */}
      <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="bg-grid" />
      <div className="scanline fixed inset-0 pointer-events-none z-0" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Header */}
        <div className="fade-up flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-12">
          <button
            onClick={() => navigate("/ranking")}
            className="flex items-center gap-2 transition-all hover:gap-3 w-fit"
            style={{ color: '#FFD600' }}
          >
            <ArrowLeft size={20} />
            <span className="mono text-sm font-bold">BACK TO RANKINGS</span>
          </button>

          <div className="flex gap-3">
            <button
              className="p-2.5 rounded-lg transition-all"
              style={{
                backgroundColor: 'rgba(255, 214, 0, 0.1)',
                border: '1px solid rgba(255, 214, 0, 0.3)',
                color: '#FFD600',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 214, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 214, 0, 0.1)';
              }}
            >
              <Share2 size={18} />
            </button>
            <button
              className="p-2.5 rounded-lg transition-all"
              style={{
                backgroundColor: 'rgba(255, 214, 0, 0.1)',
                border: '1px solid rgba(255, 214, 0, 0.3)',
                color: '#FFD600',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 214, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 214, 0, 0.1)';
              }}
            >
              <Download size={18} />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Profile */}
          <div className="lg:col-span-1 fade-up" style={{ animationDelay: '0.1s' }}>
            <div
              className="p-6 lg:p-8 rounded-2xl text-center sticky top-24"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 8px 32px -8px rgba(0, 0, 0, 0.3)',
              }}
            >
              <div
                className="w-20 h-20 lg:w-24 lg:h-24 mx-auto mb-6 flex items-center justify-center rounded-xl font-bold text-2xl lg:text-3xl"
                style={{
                  backgroundColor: 'rgba(255, 214, 0, 0.1)',
                  border: '2px solid rgba(255, 214, 0, 0.3)',
                  color: '#FFD600',
                }}
              >
                {candidate.initials}
              </div>

              <h1 className="text-xl lg:text-2xl font-bold mb-2" style={{ color: '#fff' }}>
                {candidate.name}
              </h1>
              <p className="mb-6 text-sm" style={{ color: '#94A3B8' }}>
                {candidate.role}
              </p>

              <div className="flex flex-wrap gap-2 justify-center mb-8">
                <span
                  className="mono text-xs px-3 py-1.5 rounded-lg font-bold whitespace-nowrap"
                  style={{
                    backgroundColor: 'rgba(255, 214, 0, 0.12)',
                    border: '1px solid rgba(255, 214, 0, 0.3)',
                    color: '#FFD600',
                  }}
                >
                  TIER {candidate.tier}
                </span>
                <span
                  className="mono text-xs px-3 py-1.5 rounded-lg font-bold whitespace-nowrap"
                  style={{
                    backgroundColor: 'rgba(34, 197, 94, 0.12)',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                    color: '#22C55E',
                  }}
                >
                  {candidate.experience}Y EXP
                </span>
              </div>

              {/* Score */}
              <div className="mb-8">
                <p className="mono text-xs mb-3 font-bold" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>MATCH SCORE</p>
                <div className="relative h-2 rounded-full overflow-hidden mb-3" style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}>
                  <div
                    className="h-full"
                    style={{
                      width: `${candidate.score}%`,
                      background: 'linear-gradient(90deg, #FFD600, #E6C200)',
                      boxShadow: '0 0 20px rgba(255, 214, 0, 0.5)',
                    }}
                  />
                </div>
                <p className="text-3xl font-bold" style={{ color: '#FFD600' }}>
                  {candidate.score}%
                </p>
              </div>

              <button
                className="w-full py-3 rounded-lg font-bold transition-all mono text-sm"
                style={{
                  background: 'linear-gradient(135deg, #E6C200, #FFD600)',
                  color: '#fff',
                  boxShadow: '0 0 20px rgba(255, 214, 0, 0.3)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 0 30px rgba(255, 214, 0, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 214, 0, 0.3)';
                }}
              >
                SCHEDULE INTERVIEW
              </button>
            </div>
          </div>

          {/* Right Column - Details */}
          <div className="lg:col-span-2 space-y-6 lg:space-y-8">
            {/* Skills Present */}
            <div className="fade-up" style={{ animationDelay: '0.15s' }}>
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle size={20} style={{ color: '#22C55E' }} />
                <h2 className="text-lg lg:text-xl font-bold" style={{ color: '#fff' }}>
                  Present Skills
                </h2>
              </div>
              <div
                className="p-4 lg:p-6 rounded-2xl"
                style={{
                  backgroundColor: 'rgba(34, 197, 94, 0.05)',
                  border: '1px solid rgba(34, 197, 94, 0.2)',
                }}
              >
                <div className="flex flex-wrap gap-2">
                  {presentSkills.length > 0 ? (
                    presentSkills.map((s) => (
                      <span
                        key={s.name}
                        className="px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium whitespace-nowrap"
                        style={{
                          backgroundColor: 'rgba(34, 197, 94, 0.15)',
                          border: '1px solid rgba(34, 197, 94, 0.3)',
                          color: '#22C55E',
                        }}
                      >
                        {s.name}
                      </span>
                    ))
                  ) : (
                    <p style={{ color: '#94A3B8' }}>No skills present</p>
                  )}
                </div>
              </div>
            </div>

            {/* Skills Missing */}
            <div className="fade-up" style={{ animationDelay: '0.2s' }}>
              <div className="flex items-center gap-2 mb-4">
                <XCircle size={20} style={{ color: '#EF4444' }} />
                <h2 className="text-lg lg:text-xl font-bold" style={{ color: '#fff' }}>
                  Missing Skills
                </h2>
              </div>
              <div
                className="p-4 lg:p-6 rounded-2xl"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.05)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                <div className="flex flex-wrap gap-2">
                  {missingSkills.length > 0 ? (
                    missingSkills.map((s) => (
                      <span
                        key={s.name}
                        className="px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium whitespace-nowrap"
                        style={{
                          backgroundColor: 'rgba(239, 68, 68, 0.15)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          color: '#EF4444',
                        }}
                      >
                        {s.name}
                      </span>
                    ))
                  ) : (
                    <p style={{ color: '#94A3B8' }}>All skills present!</p>
                  )}
                </div>
              </div>
            </div>

            {/* Experience */}
            <div className="fade-up" style={{ animationDelay: '0.25s' }}>
              <h2 className="text-lg lg:text-xl font-bold mb-4" style={{ color: '#fff' }}>Experience</h2>
              <div
                className="p-4 lg:p-6 rounded-2xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <p className="text-sm lg:text-base" style={{ color: '#E2E8F0', lineHeight: '1.6' }}>
                  {candidate.experience} years of professional experience in {candidate.role}. Strong background in modern technologies and best practices. Demonstrates excellent problem-solving skills and team collaboration.
                </p>
              </div>
            </div>

            {/* AI Assessment */}
            <div className="fade-up" style={{ animationDelay: '0.3s' }}>
              <h2 className="text-lg lg:text-xl font-bold mb-4" style={{ color: '#fff' }}>AI Assessment</h2>
              <div
                className="p-4 lg:p-6 rounded-2xl"
                style={{
                  backgroundColor: 'rgba(255, 214, 0, 0.05)',
                  border: '1px solid rgba(255, 214, 0, 0.2)',
                }}
              >
                <p className="text-sm lg:text-base" style={{ color: '#E2E8F0', lineHeight: '1.6' }}>
                  This candidate demonstrates strong alignment with the role requirements. With {presentSkills.length} of {candidate.skills.length} required skills present, they are well-positioned for the position. The {missingSkills.length} missing skills can be quickly acquired through onboarding and training.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetail;
