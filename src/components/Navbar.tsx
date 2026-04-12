import { useLocation, useNavigate } from 'react-router-dom';
import { Zap, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  // Hide navbar on auth page
  if (location.pathname === '/auth') {
    return null;
  }

  const navItems = [
    { label: 'Setup', path: '/' },
    { label: 'Processing', path: '/processing' },
    { label: 'Rankings', path: '/ranking' },
    { label: 'Compare', path: '/compare' },
    { label: 'Reports', path: '/report' },
    { label: 'Assistant', path: '/chatbot' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{
        backgroundColor: 'rgba(3, 3, 4, 0.8)',
        backdropFilter: 'blur(10px)',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        boxShadow: '0 8px 32px -8px rgba(0, 0, 0, 0.5)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 transition-all hover:gap-3"
          style={{ color: '#FFD600' }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              backgroundColor: 'rgba(255, 214, 0, 0.15)',
              border: '1px solid rgba(255, 214, 0, 0.3)',
            }}
          >
            <Zap size={18} />
          </div>
          <span className="font-bold text-lg hidden sm:inline">AcroAI</span>
        </button>

        {/* Navigation Items */}
        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="px-4 py-2 rounded-lg transition-all mono text-xs font-medium"
                style={{
                  backgroundColor: active ? 'rgba(255, 214, 0, 0.12)' : 'transparent',
                  border: active ? '1px solid rgba(255, 214, 0, 0.4)' : '1px solid transparent',
                  color: active ? '#FFD600' : '#94A3B8',
                  boxShadow: active ? '0 0 20px rgba(255, 214, 0, 0.2)' : 'none',
                  letterSpacing: '0.08em',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
                    e.currentTarget.style.color = '#E2E8F0';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#94A3B8';
                  }
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Status Badge or Login */}
        <div className="flex items-center gap-4">
          {isAuthenticated && user ? (
            <>
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-full mono text-xs hidden md:flex"
                style={{
                  backgroundColor: 'rgba(34, 197, 94, 0.08)',
                  border: '1px solid rgba(34, 197, 94, 0.25)',
                  color: '#22C55E',
                  letterSpacing: '0.08em',
                }}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: '#22C55E',
                    animation: 'pulse 2s ease-in-out infinite',
                  }}
                />
                <span>SYSTEM ACTIVE</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg mono text-xs transition-all"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  color: '#EF4444',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)';
                }}
              >
                <LogOut size={14} />
                <span>LOGOUT</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate('/auth')}
              className="mono text-xs font-medium px-4 py-2 rounded-lg transition-all"
              style={{
                backgroundColor: 'rgba(255, 214, 0, 0.12)',
                border: '1px solid rgba(255, 214, 0, 0.4)',
                color: '#FFD600',
                boxShadow: '0 0 20px rgba(255, 214, 0, 0.2)',
                letterSpacing: '0.08em',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              LOGIN
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
