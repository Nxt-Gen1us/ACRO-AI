'use client';

import { useState, useCallback, useRef } from 'react';
import { Upload, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

type Persona = 'Startup' | 'MNC' | 'FAANG' | 'Bank' | 'Consulting';

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  file: File;
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function Index() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [persona, setPersona] = useState<Persona>('FAANG');
  const [jobDescription, setJobDescription] = useState('');
  const [roleType, setRoleType] = useState('Engineering');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [charCount, setCharCount] = useState(0);

  const canAnalyze = jobDescription.length > 20 && files.length > 0;

  const handleJobDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setJobDescription(value);
    setCharCount(value.length);
  };

  const handleFiles = useCallback((fileList: FileList) => {
    const newFiles: UploadedFile[] = Array.from(fileList).map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: formatFileSize(file.size),
      file: file,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAnalyze = async () => {
    if (!canAnalyze) {
      alert('Please fill in job description (20+ chars) and select resume files');
      return;
    }

    if (!isAuthenticated) {
      navigate('/auth', { state: { from: '/processing' } });
      return;
    }

    try {
      // Upload each file to the backend
      const uploadedFiles = [];
      for (let uploadedFile of files) {
        const formData = new FormData();
        formData.append('resume', uploadedFile.file);

        // Add timeout to prevent hanging requests
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 120000); // 120 second timeout

        try {
          const response = await fetch('http://localhost:3001/api/upload', {
            method: 'POST',
            body: formData,
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            const error = await response.json();
            alert(`Upload failed for ${uploadedFile.name}: ${error.error}`);
            continue;
          }

          const result = await response.json();
          uploadedFiles.push(result);
        } catch (fetchError) {
          clearTimeout(timeoutId);
          if (fetchError instanceof Error && fetchError.name === 'AbortError') {
            alert(`Upload timeout for ${uploadedFile.name} - server took too long to respond`);
          } else {
            throw fetchError;
          }
          continue;
        }
      }

      if (uploadedFiles.length > 0) {
        // Navigate to processing with uploaded data
        navigate('/processing', {
          state: {
            persona,
            jobDescription,
            roleType,
            fileCount: uploadedFiles.length,
            uploadedFiles,
          },
        });
      } else {
        alert('No files were successfully uploaded');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const personas: Persona[] = ['Startup', 'MNC', 'FAANG', 'Bank', 'Consulting'];

  return (
    <div className="min-h-screen overflow-hidden pt-20" style={{ backgroundColor: '#030304' }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

        * {
          font-family: 'Inter', sans-serif;
        }

        h1, h2, h3, h4, h5, h6 {
          font-family: 'Space Grotesk', sans-serif;
        }

        .mono {
          font-family: 'JetBrains Mono', monospace;
        }

        /* Background Grid + Vignette */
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

        /* Breathing Orbs */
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

        .orb-3 {
          width: 250px;
          height: 250px;
          background: radial-gradient(circle, rgba(255, 214, 0, 0.09) 0%, transparent 70%);
          top: 40%;
          right: 20%;
          animation: breathe 6s ease-in-out infinite;
        }

        /* Scanline Sweep */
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

        /* Animations */
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        @keyframes ping {
          0% { transform: scale(1); opacity: 1; }
          70%, 100% { transform: scale(2.2); opacity: 0; }
        }

        @keyframes shimmer {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; }
        }

        .fade-up {
          animation: fadeUp 0.7s ease both;
        }

        .float-icon {
          animation: float 5s ease-in-out infinite;
        }

        .pulse-dot {
          width: 8px;
          height: 8px;
          background: #FFD600;
          border-radius: 50%;
          position: relative;
        }

        .pulse-dot::after {
          content: '';
          position: absolute;
          inset: -4px;
          border: 2px solid #FFD600;
          border-radius: 50%;
          opacity: 0.5;
          animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        .gradient-text {
          background: linear-gradient(90deg, #FFD600, #FFD600, #FFD600);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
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
      `}</style>

      {/* Background Layers */}
      <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
      <div className="bg-grid" />
      <div className="scanline fixed inset-0 pointer-events-none z-0" />

      {/* Main Content */}
      <div className="relative z-10 grid grid-cols-2 min-h-screen" style={{ borderRight: '1px solid rgba(255, 255, 255, 0.04)' }}>
        {/* LEFT PANEL */}
        <div className="p-12 flex flex-col justify-start overflow-y-auto" style={{ paddingLeft: '48px', paddingRight: '48px' }}>
          {/* Live Badge */}
          <div
            className="fade-up inline-flex items-center gap-2 w-fit mb-12 px-3.5 py-1.5 rounded-full mono text-xs"
            style={{
              backgroundColor: 'rgba(255, 214, 0, 0.08)',
              border: '1px solid rgba(255, 214, 0, 0.25)',
              color: '#FFD600',
              letterSpacing: '0.12em',
            }}
          >
            <div className="pulse-dot" />
            <span>AcroAI · Semantic Recruiting Intelligence</span>
          </div>

          {/* Hero Heading */}
          <h1
            className="fade-up text-5xl font-bold leading-tight mb-6"
            style={{ animationDelay: '0.1s', color: '#fff' }}
          >
            Configure your <span className="gradient-text">hiring intelligence</span>
          </h1>

          {/* Subtitle */}
          <p
            className="fade-up text-sm leading-relaxed mb-8"
            style={{ animationDelay: '0.15s', color: '#94A3B8' }}
          >
            Three AI agents. One LangGraph pipeline. Semantic understanding that keyword-based ATS can never match.
          </p>

          {/* Agent Pipeline Strip */}
          <div
            className="fade-up flex gap-3 mb-12"
            style={{ animationDelay: '0.2s' }}
          >
            {['Parsing', 'Normalise', 'Match'].map((agent, idx) => (
              <div
                key={agent}
                className="flex flex-col items-center px-3 py-2 rounded-lg transition-all hover:border-opacity-100"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <span className="mono text-xs" style={{ color: 'rgba(247, 147, 26, 0.5)', letterSpacing: '0.08em' }}>
                  AGENT {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="mono text-xs font-medium" style={{ color: '#94A3B8' }}>
                  {agent}
                </span>
              </div>
            ))}
          </div>

          {/* Hiring Persona Section */}
          <div className="fade-up mb-12" style={{ animationDelay: '0.22s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center mono text-xs font-bold"
                style={{
                  backgroundColor: 'rgba(255, 214, 0, 0.12)',
                  border: '1px solid rgba(255, 214, 0, 0.3)',
                  color: '#FFD600',
                }}
              >
                1
              </div>
              <span className="mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.14em' }}>
                HIRING PERSONA
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {personas.map((p) => (
                <button
                  key={p}
                  onClick={() => setPersona(p)}
                  className="mono text-xs px-4 py-2 rounded-full transition-all"
                  style={{
                    backgroundColor: persona === p ? 'rgba(255, 214, 0, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                    border: persona === p ? '1px solid rgba(255, 214, 0, 0.55)' : '1px solid rgba(255, 255, 255, 0.1)',
                    color: persona === p ? '#FFD600' : '#94A3B8',
                    boxShadow: persona === p ? '0 0 18px -4px rgba(255, 214, 0, 0.35)' : 'none',
                    letterSpacing: '0.06em',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Job Description Section */}
          <div className="fade-up mb-12" style={{ animationDelay: '0.25s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center mono text-xs font-bold"
                style={{
                  backgroundColor: 'rgba(255, 214, 0, 0.12)',
                  border: '1px solid rgba(255, 214, 0, 0.3)',
                  color: '#FFD600',
                }}
              >
                2
              </div>
              <span className="mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.14em' }}>
                JOB DESCRIPTION
              </span>
            </div>
            <div className="relative">
              <textarea
                value={jobDescription}
                onChange={handleJobDescriptionChange}
                placeholder="Paste the full job description here — role requirements, responsibilities, must-have skills, culture fit signals..."
                className="w-full p-4 rounded-2xl resize-none focus:outline-none transition-all"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#fff',
                  minHeight: '160px',
                  lineHeight: '1.6',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 214, 0, 0.5)';
                  e.currentTarget.style.boxShadow = '0 0 0 1px rgba(255, 214, 0, 0.15), 0 8px 32px -8px rgba(255, 214, 0, 0.25)';
                  e.currentTarget.style.backgroundColor = 'rgba(255, 214, 0, 0.02)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.4)';
                }}
              />
              <div className="corner-bracket corner-tl" />
              <div className="corner-bracket corner-tr" />
              <div className="corner-bracket corner-bl" />
              <div className="corner-bracket corner-br" />
              <div className="text-right mt-2 mono text-xs" style={{ color: '#94A3B8', opacity: 0.6 }}>
                {charCount} characters
              </div>
            </div>
          </div>

          {/* Role Type Section */}
          <div className="fade-up" style={{ animationDelay: '0.28s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center mono text-xs font-bold"
                style={{
                  backgroundColor: 'rgba(255, 214, 0, 0.12)',
                  border: '1px solid rgba(255, 214, 0, 0.3)',
                  color: '#FFD600',
                }}
              >
                3
              </div>
              <span className="mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.14em' }}>
                ROLE TYPE
              </span>
            </div>
            <select
              value={roleType}
              onChange={(e) => setRoleType(e.target.value)}
              className="mono text-sm px-4 py-2 rounded-xl focus:outline-none transition-all"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#fff',
              }}
            >
              <option>Engineering</option>
              <option>Product</option>
              <option>Data / ML</option>
              <option>Design</option>
              <option>Sales</option>
            </select>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="p-12 flex flex-col justify-start" style={{ paddingLeft: '48px', paddingRight: '48px' }}>
          {/* Upload Header */}
          <div
            className="fade-up flex items-center gap-3 mb-8"
            style={{ animationDelay: '0.22s' }}
          >
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center mono text-xs font-bold"
              style={{
                backgroundColor: 'rgba(255, 214, 0, 0.12)',
                border: '1px solid rgba(255, 214, 0, 0.3)',
                color: '#FFD600',
              }}
            >
              4
            </div>
            <span className="mono text-xs" style={{ color: '#94A3B8', letterSpacing: '0.14em' }}>
              UPLOAD RESUMES
            </span>
          </div>

          {/* Drag and Drop Zone */}
          <div
            className="fade-up flex-1 relative rounded-3xl border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer"
            style={{
              animationDelay: '0.3s',
              backgroundColor: isDragging ? 'rgba(255, 214, 0, 0.03)' : 'rgba(255, 255, 255, 0.01)',
              borderColor: isDragging ? 'rgba(255, 214, 0, 0.45)' : 'rgba(255, 255, 255, 0.1)',
              boxShadow: isDragging ? 'inset 0 0 40px rgba(255, 214, 0, 0.04), 0 0 40px -15px rgba(255, 214, 0, 0.15)' : 'none',
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="corner-bracket corner-tl" />
            <div className="corner-bracket corner-tr" />
            <div className="corner-bracket corner-bl" />
            <div className="corner-bracket corner-br" />

            {/* Upload Icon */}
            <div
              className="float-icon w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all"
              style={{
                backgroundColor: 'rgba(255, 214, 0, 0.1)',
                border: '1px solid rgba(255, 214, 0, 0.25)',
              }}
            >
              <Upload size={24} style={{ color: '#FFD600' }} strokeWidth={1.5} />
            </div>

            {/* Text */}
            <h3 className="text-2xl font-bold mb-2" style={{ color: '#fff' }}>
              Drop resumes here
            </h3>
            <p className="text-xs mb-3" style={{ color: '#94A3B8' }}>
              PDF, DOCX · Single or batch · Max 50 files
            </p>

            {/* Browse Link */}
            <label
              className="mono text-xs cursor-pointer transition-colors"
              style={{
                color: 'rgba(255, 214, 0, 0.7)',
                borderBottom: '1px solid rgba(255, 214, 0, 0.3)',
                paddingBottom: '2px',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#FFD600')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 214, 0, 0.7)')}
            >
              browse from computer
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => e.target.files && handleFiles(e.target.files)}
              />
            </label>

            {/* File List */}
            {files.length > 0 && (
              <div className="mt-6 w-full max-h-32 overflow-y-auto">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between px-3 py-2 mb-2 rounded-lg transition-all"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                    }}
                  >
                    <span className="mono text-xs" style={{ color: '#fff' }}>
                      {file.name}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(file.id);
                      }}
                      className="mono text-xs px-2 py-1 rounded transition-all"
                      style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.15)',
                        color: 'rgba(239, 68, 68, 0.8)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.3)';
                        e.currentTarget.style.color = '#EF4444';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.15)';
                        e.currentTarget.style.color = 'rgba(239, 68, 68, 0.8)';
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CTA Button */}
          <div className="fade-up mt-8" style={{ animationDelay: '0.35s' }}>
            <button
              onClick={handleAnalyze}
              disabled={!canAnalyze}
              className="w-full mono text-sm font-medium py-3 rounded-full transition-all flex items-center justify-center gap-2 relative overflow-hidden"
              style={{
                background: canAnalyze
                  ? 'linear-gradient(135deg, #E6C200, #FFD600)'
                  : 'linear-gradient(135deg, #E6C200, #FFD600)',
                opacity: canAnalyze ? 1 : 0.35,
                cursor: canAnalyze ? 'pointer' : 'not-allowed',
                color: '#fff',
                letterSpacing: '0.12em',
                transform: canAnalyze ? 'translateY(0)' : 'translateY(0)',
                boxShadow: canAnalyze ? '0 0 32px -4px rgba(255, 214, 0, 0.7), 0 8px 24px -4px rgba(230, 194, 0, 0.5)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (canAnalyze) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }
              }}
              onMouseLeave={(e) => {
                if (canAnalyze) {
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              <Zap size={16} />
              ANALYSE CANDIDATES
              <span style={{ marginLeft: '4px' }}>→</span>
            </button>

            {/* Trust Strip */}
            <div className="flex items-center justify-center gap-4 mt-4 mono text-xs" style={{ color: 'rgba(148, 163, 184, 0.6)', letterSpacing: '0.06em' }}>
              <span>Claude Sonnet 4.6</span>
              <div style={{ width: '1px', height: '14px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
              <span>LangGraph pipeline</span>
              <div style={{ width: '1px', height: '14px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
              <span>BGE semantic vectors</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
