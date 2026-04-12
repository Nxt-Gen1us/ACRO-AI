'use client';

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, Loader } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

type AuthMode = 'login' | 'register' | 'phone' | 'otp';

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, sendPhoneOTP, verifyPhoneOTP, loginWithGoogle, isLoading } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  // Phone auth
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(loginEmail, loginPassword);
      setSuccess('Login successful! Redirecting...');
      setTimeout(() => {
        navigate(location.state?.from || '/processing');
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register(registerName, registerEmail, registerPassword);
      setSuccess('Account created! Redirecting...');
      setTimeout(() => {
        navigate(location.state?.from || '/processing');
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await sendPhoneOTP(phoneNumber);
      setSuccess('OTP sent! Check your phone.');
      setMode('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await verifyPhoneOTP(phoneNumber, otp);
      setSuccess('Phone verified! Redirecting...');
      setTimeout(() => {
        navigate(location.state?.from || '/processing');
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await loginWithGoogle();
      setSuccess('Google login successful! Redirecting...');
      setTimeout(() => {
        navigate(location.state?.from || '/processing');
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google login failed');
    }
  };

  return (
    <div className="min-h-screen overflow-hidden" style={{ backgroundColor: '#030304' }}>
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

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .fade-up { animation: fadeUp 0.7s ease both; }
        .slide-in { animation: slideIn 0.5s ease both; }
        .pulse-dot { animation: pulse 2s ease-in-out infinite; }

        .gradient-text {
          background: linear-gradient(90deg, #FFD600, #FFD600, #FFD600);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .input-focus {
          transition: all 0.3s ease;
        }

        .input-focus:focus {
          border-color: rgba(255, 214, 0, 0.5) !important;
          box-shadow: 0 0 0 1px rgba(255, 214, 0, 0.15), 0 8px 32px -8px rgba(255, 214, 0, 0.25) !important;
          background-color: rgba(255, 214, 0, 0.02) !important;
        }

        .btn-primary {
          background: linear-gradient(135deg, #E6C200, #FFD600);
          transition: all 0.3s ease;
          box-shadow: 0 0 16px -4px rgba(255, 214, 0, 0.4), 0 4px 12px -4px rgba(230, 194, 0, 0.3);
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 0 24px -2px rgba(255, 214, 0, 0.5), 0 8px 16px -4px rgba(230, 194, 0, 0.4);
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .tab-active {
          background: rgba(255, 214, 0, 0.12);
          border-color: rgba(255, 214, 0, 0.4);
          color: #FFD600;
          box-shadow: 0 0 12px rgba(255, 214, 0, 0.15);
        }

        .tab-inactive {
          background: transparent;
          border-color: transparent;
          color: #94A3B8;
        }

        .divider-text {
          position: relative;
          text-align: center;
          margin: 24px 0;
        }

        .divider-text::before,
        .divider-text::after {
          content: '';
          position: absolute;
          top: 50%;
          width: 45%;
          height: 1px;
          background: rgba(255, 255, 255, 0.1);
        }

        .divider-text::before {
          left: 0;
        }

        .divider-text::after {
          right: 0;
        }
      `}</style>

      {/* Background */}
      <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="bg-grid" />

      {/* Content */}
      <div className="relative z-20 min-h-screen flex items-center justify-center p-4">
        <div className="fade-up w-full max-w-md">
          {/* Auth Card */}
          <div
            className="rounded-3xl p-8 backdrop-blur-xl"
            style={{
              backgroundColor: 'rgba(3, 3, 4, 0.7)',
              border: '1px solid rgba(255, 214, 0, 0.1)',
              boxShadow: '0 4px 16px -8px rgba(255, 214, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
            }}
          >
            {/* Header */}
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-bold mb-2" style={{ color: '#fff' }}>
                Welcome to <span className="gradient-text">AcroAI</span>
              </h1>
              <p className="text-sm" style={{ color: '#94A3B8' }}>
                Sign in to analyse candidates with AI intelligence
              </p>
            </div>

            {/* Tabs */}
            {mode !== 'otp' && (
              <div className="flex gap-2 mb-8">
                <button
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`flex-1 mono text-xs font-medium py-2 rounded-lg transition-all ${
                    mode === 'login' ? 'tab-active' : 'tab-inactive'
                  }`}
                  style={{ letterSpacing: '0.08em' }}
                >
                  LOGIN
                </button>
                <button
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`flex-1 mono text-xs font-medium py-2 rounded-lg transition-all ${
                    mode === 'register' ? 'tab-active' : 'tab-inactive'
                  }`}
                  style={{ letterSpacing: '0.08em' }}
                >
                  REGISTER
                </button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div
                className="mb-6 p-3 rounded-lg text-sm slide-in"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#FCA5A5',
                }}
              >
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div
                className="mb-6 p-3 rounded-lg text-sm slide-in"
                style={{
                  backgroundColor: 'rgba(34, 197, 94, 0.1)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  color: '#86EFAC',
                }}
              >
                {success}
              </div>
            )}

            {/* Login Form */}
            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs mono mb-2" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                    EMAIL
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-3" style={{ color: '#FFD600' }} />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-focus w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#fff',
                      }}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs mono mb-2" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                    PASSWORD
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-3" style={{ color: '#FFD600' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-focus w-full pl-10 pr-10 py-2.5 rounded-lg focus:outline-none"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#fff',
                      }}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 transition-colors"
                      style={{ color: '#94A3B8' }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full mono text-sm font-medium py-2.5 rounded-lg text-white transition-all flex items-center justify-center gap-2"
                  style={{ letterSpacing: '0.08em' }}
                >
                  {isLoading ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      LOGGING IN...
                    </>
                  ) : (
                    'LOGIN'
                  )}
                </button>
              </form>
            )}

            {/* Register Form */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs mono mb-2" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                    FULL NAME
                  </label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-3" style={{ color: '#FFD600' }} />
                    <input
                      type="text"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      placeholder="John Doe"
                      className="input-focus w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#fff',
                      }}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs mono mb-2" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                    EMAIL
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-3" style={{ color: '#FFD600' }} />
                    <input
                      type="email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-focus w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#fff',
                      }}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs mono mb-2" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                    PASSWORD
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-3" style={{ color: '#FFD600' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-focus w-full pl-10 pr-10 py-2.5 rounded-lg focus:outline-none"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#fff',
                      }}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 transition-colors"
                      style={{ color: '#94A3B8' }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full mono text-sm font-medium py-2.5 rounded-lg text-white transition-all flex items-center justify-center gap-2"
                  style={{ letterSpacing: '0.08em' }}
                >
                  {isLoading ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      CREATING ACCOUNT...
                    </>
                  ) : (
                    'CREATE ACCOUNT'
                  )}
                </button>
              </form>
            )}

            {/* Phone Auth Form */}
            {mode === 'phone' && (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div>
                  <label className="block text-xs mono mb-2" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                    PHONE NUMBER
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-3" style={{ color: '#FFD600' }} />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="input-focus w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#fff',
                      }}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full mono text-sm font-medium py-2.5 rounded-lg text-white transition-all flex items-center justify-center gap-2"
                  style={{ letterSpacing: '0.08em' }}
                >
                  {isLoading ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      SENDING OTP...
                    </>
                  ) : (
                    'SEND OTP'
                  )}
                </button>
              </form>
            )}

            {/* OTP Verification Form */}
            {mode === 'otp' && (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div>
                  <label className="block text-xs mono mb-2" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                    ENTER OTP
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="input-focus w-full px-4 py-2.5 rounded-lg focus:outline-none text-center text-2xl tracking-widest"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      color: '#FFD600',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                    disabled={isLoading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.length !== 6}
                  className="btn-primary w-full mono text-sm font-medium py-2.5 rounded-lg text-white transition-all flex items-center justify-center gap-2"
                  style={{ letterSpacing: '0.08em' }}
                >
                  {isLoading ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      VERIFYING...
                    </>
                  ) : (
                    'VERIFY & LOGIN'
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('phone');
                    setOtp('');
                  }}
                  className="btn-secondary w-full mono text-xs font-medium py-2 rounded-lg transition-all"
                  style={{ color: '#94A3B8', letterSpacing: '0.08em' }}
                >
                  BACK
                </button>
              </form>
            )}

            {/* Divider */}
            {mode !== 'otp' && (
              <>
                <div className="divider-text mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.08em' }}>
                  OR
                </div>

                {/* Social Login */}
                <div className="space-y-3">
                  <button
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                    className="btn-secondary w-full mono text-xs font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
                    style={{ color: '#E2E8F0', letterSpacing: '0.08em' }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#FFD600" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#FFD600" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FFD600" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#FFD600" />
                    </svg>
                    CONTINUE WITH GOOGLE
                  </button>

                  <button
                    onClick={() => {
                      setMode('phone');
                      setError('');
                    }}
                    disabled={isLoading}
                    className="btn-secondary w-full mono text-xs font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
                    style={{ color: '#E2E8F0', letterSpacing: '0.08em' }}
                  >
                    <Phone size={16} />
                    {mode === 'phone' ? 'BACK TO EMAIL' : 'LOGIN WITH PHONE'}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="mono text-xs" style={{ color: 'rgba(148, 163, 184, 0.6)', letterSpacing: '0.08em' }}>
              🔒 Secure AI-powered recruitment system
            </p>
          </div>when
        </div>
      </div>
    </div>
  );
}
