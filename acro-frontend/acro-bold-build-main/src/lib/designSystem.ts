// Global Design System for AcroAI
export const designSystem = {
  colors: {
    // Primary
    primary: '#FFD600',
    primaryLight: '#FFED4E',
    primaryDark: '#E6C200',
    
    // Semantic
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    
    // Backgrounds
    bg: {
      base: '#030304',
      elevated: 'rgba(255, 255, 255, 0.02)',
      hover: 'rgba(255, 255, 255, 0.04)',
      active: 'rgba(255, 214, 0, 0.08)',
    },
    
    // Text
    text: {
      primary: '#FFFFFF',
      secondary: '#E2E8F0',
      muted: '#94A3B8',
      dim: 'rgba(148, 163, 184, 0.6)',
    },
    
    // Borders
    border: {
      subtle: 'rgba(255, 255, 255, 0.08)',
      default: 'rgba(255, 255, 255, 0.12)',
      strong: 'rgba(255, 255, 255, 0.2)',
      primary: 'rgba(255, 214, 0, 0.3)',
      primaryGlow: 'rgba(255, 214, 0, 0.5)',
    },
    
    // Glows
    glow: {
      primary: 'rgba(255, 214, 0, 0.15)',
      primaryStrong: 'rgba(255, 214, 0, 0.3)',
      success: 'rgba(34, 197, 94, 0.15)',
      error: 'rgba(239, 68, 68, 0.15)',
    },
  },
  
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '48px',
  },
  
  typography: {
    fonts: {
      display: "'Space Grotesk', sans-serif",
      body: "'Inter', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    
    sizes: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '32px',
      '4xl': '40px',
      '5xl': '48px',
      '6xl': '64px',
    },
  },
  
  shadows: {
    sm: '0 4px 12px -4px rgba(0, 0, 0, 0.3)',
    md: '0 8px 24px -8px rgba(0, 0, 0, 0.4)',
    lg: '0 12px 32px -8px rgba(0, 0, 0, 0.5)',
    glow: '0 0 20px rgba(255, 214, 0, 0.3)',
    glowStrong: '0 0 32px rgba(255, 214, 0, 0.5)',
  },
  
  animations: {
    duration: {
      fast: '150ms',
      base: '300ms',
      slow: '500ms',
      slower: '800ms',
    },
    easing: {
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
      linear: 'linear',
    },
  },
  
  borderRadius: {
    sm: '6px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    full: '9999px',
  },
};

export const sharedStyles = `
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

  /* Background Grid */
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
    background: radial-gradient(circle, rgba(247, 147, 26, 0.12) 0%, transparent 70%);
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

  /* Animations */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slideInLeft {
    from { opacity: 0; transform: translateX(-20px); }
    to { opacity: 1; transform: translateX(0); }
  }

  @keyframes slideInRight {
    from { opacity: 0; transform: translateX(20px); }
    to { opacity: 1; transform: translateX(0); }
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

  @keyframes shimmer {
    0% { background-position: 200% center; }
    100% { background-position: -200% center; }
  }

  @keyframes glow {
    0%, 100% { box-shadow: 0 0 20px rgba(255, 214, 0, 0.3); }
    50% { box-shadow: 0 0 30px rgba(255, 214, 0, 0.5); }
  }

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

  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; }
  }

  .fade-up { animation: fadeUp 0.7s ease both; }
  .fade-in { animation: fadeIn 0.5s ease both; }
  .slide-in-left { animation: slideInLeft 0.6s ease both; }
  .slide-in-right { animation: slideInRight 0.6s ease both; }
  .pulse-dot { width: 8px; height: 8px; background: #F7931A; border-radius: 50%; animation: pulse 2s ease-in-out infinite; }
  .progress-fill { animation: slideIn 0.8s ease-out; }
  .spinner { animation: spin 2s linear infinite; }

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
    animation: shimmer 4s linear infinite;
  }

  /* Glass effect */
  .glass {
    background: rgba(255, 255, 255, 0.02);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .glass-hover {
    transition: all 0.3s ease;
  }

  .glass-hover:hover {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.12);
  }
`;
