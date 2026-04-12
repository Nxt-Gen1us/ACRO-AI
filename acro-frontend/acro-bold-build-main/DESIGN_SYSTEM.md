# AcroAI Design System

## Overview

AcroAI is a premium AI-powered recruitment platform with a unified, futuristic dark-themed design system. Every page follows the same visual language to create a cohesive, professional experience that feels like a live AI intelligence system.

## Core Design Principles

### 1. **Dark Theme with Neon Accents**
- Base background: `#030304` (deep black)
- Primary accent: `#F7931A` (vibrant orange)
- Secondary accent: `#FFD600` (bright yellow)
- Success: `#22C55E` (green)
- Error: `#EF4444` (red)

### 2. **Glassmorphism & Transparency**
- All cards use semi-transparent backgrounds with blur effects
- Subtle borders with low opacity
- Creates depth without visual clutter

### 3. **Animated Grid Background**
- Subtle 60px grid pattern
- Radial gradient mask for vignette effect
- Breathing orbs for ambient motion
- Gives "AI system running" feeling

### 4. **Smooth Animations**
- All interactions have smooth transitions (150ms - 800ms)
- Hover states with glow effects
- Loading states with pulse/spin animations
- Page transitions with fade-up animations

### 5. **Typography Hierarchy**
- Display: Space Grotesk (headings)
- Body: Inter (content)
- Mono: JetBrains Mono (labels, code)

## Color Palette

```
Primary:     #F7931A (Orange)
Primary Light: #FFD600 (Yellow)
Primary Dark: #EA580C (Dark Orange)

Semantic:
- Success:   #22C55E (Green)
- Warning:   #F59E0B (Amber)
- Error:     #EF4444 (Red)
- Info:      #3B82F6 (Blue)

Text:
- Primary:   #FFFFFF (White)
- Secondary: #E2E8F0 (Light Gray)
- Muted:     #94A3B8 (Medium Gray)
- Dim:       rgba(148, 163, 184, 0.6) (Dimmed Gray)

Backgrounds:
- Base:      #030304 (Deep Black)
- Elevated:  rgba(255, 255, 255, 0.02)
- Hover:     rgba(255, 255, 255, 0.04)
- Active:    rgba(247, 147, 26, 0.08)
```

## Component Styles

### Buttons

**Primary Button**
```
Background: linear-gradient(135deg, #EA580C, #F7931A)
Box Shadow: 0 0 20px rgba(247, 147, 26, 0.3)
Hover: translateY(-2px), shadow increases
```

**Secondary Button**
```
Background: rgba(255, 255, 255, 0.02)
Border: 1px solid rgba(255, 255, 255, 0.08)
Hover: Background increases to rgba(255, 255, 255, 0.04)
```

### Cards

**Glass Card**
```
Background: rgba(255, 255, 255, 0.02)
Border: 1px solid rgba(255, 255, 255, 0.08)
Box Shadow: 0 8px 24px -8px rgba(0, 0, 0, 0.3)
Backdrop Filter: blur(10px)
```

**Accent Card (Orange)**
```
Background: rgba(247, 147, 26, 0.05)
Border: 1px solid rgba(247, 147, 26, 0.2)
Box Shadow: 0 0 20px rgba(247, 147, 26, 0.15)
```

### Inputs

**Text Input**
```
Background: rgba(0, 0, 0, 0.4)
Border: 1px solid rgba(255, 255, 255, 0.08)
Focus: Border becomes rgba(247, 147, 26, 0.5), glow effect
```

### Progress Bars

**Animated Progress**
```
Background: linear-gradient(90deg, #F7931A, #FFD600)
Box Shadow: 0 0 20px rgba(247, 147, 26, 0.6)
Animation: slideIn 0.8s ease-out
```

## Spacing System

```
xs:   4px
sm:   8px
md:   12px
lg:   16px
xl:   24px
2xl:  32px
3xl:  48px
```

## Border Radius

```
sm:   6px
md:   12px
lg:   16px
xl:   20px
2xl:  24px
full: 9999px
```

## Animations

### Keyframes

**fadeUp**
```
from: opacity 0, translateY(20px)
to:   opacity 1, translateY(0)
duration: 0.7s
```

**pulse**
```
0%, 100%: opacity 1
50%:      opacity 0.5
duration: 2s
```

**shimmer**
```
0%:   background-position 200% center
100%: background-position -200% center
duration: 4s
```

**breathe**
```
0%, 100%: scale(1), opacity 1
50%:      scale(1.1), opacity 0.7
duration: 8s-11s
```

## Page-Specific Guidelines

### Setup Page (Index)
- Two-column layout
- Left: Configuration form
- Right: File upload zone
- Animated background with orbs
- Gradient text for emphasis

### Processing Page
- Centered content
- Live pipeline visualization
- Agent cards with status indicators
- Animated progress bar
- Skill tags display

### Ranking Page
- Sidebar filters
- Main content area with candidate list
- Hover effects on rows
- Score visualization with progress bars
- Tier badges with color coding

### Candidate Detail Page
- Profile card on left
- Details on right
- Skill heatmap (green/red)
- AI assessment section
- Action buttons (schedule, share, download)

### Comparison Page
- Side-by-side candidate cards
- Skills comparison table
- AI recommendation box
- Metric comparison grid

### Report Page
- Executive summary
- Key metrics grid
- Tier distribution
- Top candidates list
- Recommendations section

### Chatbot Page
- Message history
- User messages (orange accent)
- AI messages (subtle background)
- Input field with suggestions
- Loading animation

## Implementation

All pages import from `@/lib/designSystem.ts`:

```typescript
import { sharedStyles } from "@/lib/designSystem";

// In component:
<style>{sharedStyles}</style>
```

This ensures consistent styling across all pages.

## Responsive Design

- Mobile-first approach
- Grid layouts adapt from 1 to 2-3 columns
- Touch-friendly button sizes (min 44px)
- Readable font sizes on all screens
- Sidebar collapses on mobile

## Accessibility

- High contrast ratios (WCAG AA compliant)
- Semantic HTML structure
- Keyboard navigation support
- Focus states visible
- Reduced motion support via `@media (prefers-reduced-motion: reduce)`

## Performance

- Minimal animations on low-end devices
- Optimized grid background (CSS-based)
- Efficient color system (CSS variables)
- Lazy loading for images
- Smooth 60fps animations

## Future Enhancements

- Dark/Light mode toggle
- Custom color themes
- Animation intensity settings
- Accessibility audit
- Performance monitoring
