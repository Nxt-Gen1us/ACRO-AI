import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Zap, CheckCircle2, BarChart3, Users, GitCompare, MessageSquare, FileText, ChevronLeft } from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  section: 'pipeline' | 'intelligence' | 'tools';
  badge?: { text: string; color: 'orange' | 'green' | 'grey' };
}

const navItems: NavItem[] = [
  { label: 'Setup', path: '/', icon: <Zap size={18} />, section: 'pipeline', badge: { text: 'Done', color: 'green' } },
  { label: 'Processing', path: '/processing', icon: <Zap size={18} />, section: 'pipeline', badge: { text: 'Done', color: 'green' } },
  { label: 'Rankings', path: '/ranking', icon: <BarChart3 size={18} />, section: 'intelligence' },
  { label: 'Candidates', path: '/candidate/1', icon: <Users size={18} />, section: 'intelligence' },
  { label: 'Compare', path: '/compare', icon: <GitCompare size={18} />, section: 'intelligence' },
  { label: 'Chatbot', path: '/chatbot', icon: <MessageSquare size={18} />, section: 'tools', badge: { text: 'AI', color: 'orange' } },
  { label: 'Report', path: '/report', icon: <FileText size={18} />, section: 'tools', badge: { text: 'PDF', color: 'grey' } },
];

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path);

  // Hide scrollbar styles
  const scrollbarHideStyles = `
    .sidebar-content::-webkit-scrollbar {
      width: 0px;
      height: 0px;
    }
    .sidebar-content {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
  `;

  const getBadgeColor = (color: string) => {
    switch (color) {
      case 'green':
        return { bg: 'rgba(34, 197, 94, 0.1)', text: '#22C55E', border: 'rgba(34, 197, 94, 0.3)' };
      case 'orange':
        return { bg: 'rgba(255, 214, 0, 0.1)', text: '#FFD600', border: 'rgba(255, 214, 0, 0.3)' };
      case 'grey':
        return { bg: 'rgba(148, 163, 184, 0.1)', text: '#94A3B8', border: 'rgba(148, 163, 184, 0.3)' };
      default:
        return { bg: 'transparent', text: '#94A3B8', border: 'transparent' };
    }
  };

  const sections = {
    pipeline: navItems.filter(item => item.section === 'pipeline'),
    intelligence: navItems.filter(item => item.section === 'intelligence'),
    tools: navItems.filter(item => item.section === 'tools'),
  };

  return (
    <>
      <style>{scrollbarHideStyles}</style>
      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen transition-all duration-300 ease-in-out z-40 overflow-hidden ${
          isOpen ? 'w-72' : 'w-0'
        }`}
        style={{
          background: 'linear-gradient(180deg, #05070A 0%, #0A0D12 100%)',
          borderRight: isOpen ? '1px solid rgba(255, 255, 255, 0.05)' : 'none',
        }}
      >
        <div className="sidebar-content h-full overflow-y-auto flex flex-col p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{
                  backgroundColor: 'rgba(255, 214, 0, 0.1)',
                  border: '1.5px solid #FFD600',
                }}
              >
                <Zap size={20} style={{ color: '#FFD600' }} />
              </div>
              <span className="text-xl font-bold" style={{ color: '#fff' }}>
                AcroAI
              </span>
            </div>

            {/* Badge */}
            <div
              className="inline-flex items-center px-3 py-1.5 rounded-full text-xs"
              style={{
                backgroundColor: 'rgba(255, 214, 0, 0.08)',
                border: '1px solid rgba(255, 214, 0, 0.25)',
                color: '#FFD600',
              }}
            >
              FAANG · Senior ML Engineer
            </div>
          </div>

          {/* Navigation Sections */}
          <div className="flex-1 space-y-8">
            {/* Pipeline Section */}
            <div>
              <div
                className="text-xs font-semibold mb-3 px-2"
                style={{ color: 'rgba(148, 163, 184, 0.5)', letterSpacing: '0.1em' }}
              >
                PIPELINE
              </div>
              <div className="space-y-2">
                {sections.pipeline.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all group"
                      style={{
                        background: active
                          ? 'linear-gradient(90deg, rgba(255, 214, 0, 0.15) 0%, rgba(255, 214, 0, 0.05) 100%)'
                          : 'transparent',
                        borderLeft: active ? '3px solid #FFD600' : '3px solid transparent',
                        paddingLeft: active ? '12px' : '12px',
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'transparent';
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div style={{ color: active ? '#FFD600' : '#94A3B8' }}>
                          {item.icon}
                        </div>
                        <span
                          className="text-sm font-medium"
                          style={{ color: active ? '#FFD600' : '#94A3B8' }}
                        >
                          {item.label}
                        </span>
                      </div>
                      {item.badge && (
                        <div
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{
                            backgroundColor: getBadgeColor(item.badge.color).bg,
                            color: getBadgeColor(item.badge.color).text,
                            border: `1px solid ${getBadgeColor(item.badge.color).border}`,
                          }}
                        >
                          {item.badge.text}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Intelligence Section */}
            <div>
              <div
                className="text-xs font-semibold mb-3 px-2"
                style={{ color: 'rgba(148, 163, 184, 0.5)', letterSpacing: '0.1em' }}
              >
                INTELLIGENCE
              </div>
              <div className="space-y-2">
                {sections.intelligence.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all group"
                      style={{
                        background: active
                          ? 'linear-gradient(90deg, rgba(255, 214, 0, 0.15) 0%, rgba(255, 214, 0, 0.05) 100%)'
                          : 'transparent',
                        borderLeft: active ? '3px solid #FFD600' : '3px solid transparent',
                        paddingLeft: active ? '12px' : '12px',
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'transparent';
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div style={{ color: active ? '#FFD600' : '#94A3B8' }}>
                          {item.icon}
                        </div>
                        <span
                          className="text-sm font-medium"
                          style={{ color: active ? '#FFD600' : '#94A3B8' }}
                        >
                          {item.label}
                        </span>
                      </div>
                      {item.badge && (
                        <div
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{
                            backgroundColor: getBadgeColor(item.badge.color).bg,
                            color: getBadgeColor(item.badge.color).text,
                            border: `1px solid ${getBadgeColor(item.badge.color).border}`,
                          }}
                        >
                          {item.badge.text}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tools Section */}
            <div>
              <div
                className="text-xs font-semibold mb-3 px-2"
                style={{ color: 'rgba(148, 163, 184, 0.5)', letterSpacing: '0.1em' }}
              >
                AI TOOLS
              </div>
              <div className="space-y-2">
                {sections.tools.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all group"
                      style={{
                        background: active
                          ? 'linear-gradient(90deg, rgba(255, 214, 0, 0.15) 0%, rgba(255, 214, 0, 0.05) 100%)'
                          : 'transparent',
                        borderLeft: active ? '3px solid #FFD600' : '3px solid transparent',
                        paddingLeft: active ? '12px' : '12px',
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'transparent';
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div style={{ color: active ? '#FFD600' : '#94A3B8' }}>
                          {item.icon}
                        </div>
                        <span
                          className="text-sm font-medium"
                          style={{ color: active ? '#FFD600' : '#94A3B8' }}
                        >
                          {item.label}
                        </span>
                      </div>
                      {item.badge && (
                        <div
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{
                            backgroundColor: getBadgeColor(item.badge.color).bg,
                            color: getBadgeColor(item.badge.color).text,
                            border: `1px solid ${getBadgeColor(item.badge.color).border}`,
                          }}
                        >
                          {item.badge.text}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Progress Section */}
          <div className="mt-auto pt-8 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.05)' }}>
            <div className="flex flex-col items-center gap-4">
              {/* Circular Progress */}
              <div className="relative w-24 h-24">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.05)"
                    strokeWidth="3"
                  />
                  {/* Progress circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#FFD600"
                    strokeWidth="3"
                    strokeDasharray={`${45 * 2 * Math.PI * 0.66} ${45 * 2 * Math.PI}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold" style={{ color: '#FFD600' }}>
                    66%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full">
                <div
                  className="h-1 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: '66%',
                      background: 'linear-gradient(90deg, #FFD600, #E6C200)',
                    }}
                  />
                </div>
                <p
                  className="text-xs mt-2 text-center font-medium"
                  style={{ color: '#94A3B8', letterSpacing: '0.05em' }}
                >
                  Pipeline 66%
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-0 top-1/2 transform -translate-y-1/2 z-50 transition-all duration-300"
        style={{
          marginLeft: isOpen ? '272px' : '0px',
          backgroundColor: '#FFD600',
          padding: '8px 6px',
          borderRadius: '0 8px 8px 0',
        }}
      >
        <ChevronLeft
          size={18}
          style={{
            color: '#030304',
            transform: isOpen ? 'rotate(0deg)' : 'rotate(180deg)',
            transition: 'transform 0.3s ease',
          }}
        />
      </button>

      {/* Overlay when open */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 transition-opacity duration-300"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            backdropFilter: 'blur(4px)',
          }}
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};
