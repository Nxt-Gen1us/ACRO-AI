# AcroAI Design System - Quick Reference

## 🎨 Colors

```typescript
// Primary
#F7931A - Orange (main accent)
#FFD600 - Yellow (gradient)
#EA580C - Dark Orange (hover)

// Semantic
#22C55E - Green (success)
#EF4444 - Red (error)
#3B82F6 - Blue (info)

// Text
#FFFFFF - White (primary)
#E2E8F0 - Light Gray (secondary)
#94A3B8 - Medium Gray (muted)

// Backgrounds
#030304 - Deep Black (base)
rgba(255, 255, 255, 0.02) - Elevated
rgba(255, 255, 255, 0.04) - Hover
rgba(247, 147, 26, 0.08) - Active
```

## 🔤 Typography

```typescript
// Fonts
'Space Grotesk' - Headings (h1-h6)
'Inter' - Body text
'JetBrains Mono' - Labels, code

// Sizes
12px - xs
14px - sm
16px - base
18px - lg
20px - xl
24px - 2xl
32px - 3xl
40px - 4xl
48px - 5xl
64px - 6xl
```

## 📏 Spacing

```typescript
4px  - xs
8px  - sm
12px - md
16px - lg
24px - xl
32px - 2xl
48px - 3xl
```

## 🎯 Border Radius

```typescript
6px   - sm
12px  - md
16px  - lg
20px  - xl
24px  - 2xl
9999px - full
```

## 🔘 Button Styles

### Primary Button
```jsx
<button
  style={{
    background: 'linear-gradient(135deg, #EA580C, #F7931A)',
    color: '#fff',
    boxShadow: '0 0 20px rgba(247, 147, 26, 0.3)',
  }}
>
  ACTION
</button>
```

### Secondary Button
```jsx
<button
  style={{
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    color: '#94A3B8',
  }}
>
  ACTION
</button>
```

## 🎴 Card Styles

### Glass Card
```jsx
<div
  style={{
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: '0 8px 24px -8px rgba(0, 0, 0, 0.3)',
    borderRadius: '16px',
    padding: '24px',
  }}
>
  Content
</div>
```

### Accent Card (Orange)
```jsx
<div
  style={{
    backgroundColor: 'rgba(247, 147, 26, 0.05)',
    border: '1px solid rgba(247, 147, 26, 0.2)',
    boxShadow: '0 0 20px rgba(247, 147, 26, 0.15)',
    borderRadius: '16px',
    padding: '24px',
  }}
>
  Content
</div>
```

## 📝 Input Styles

```jsx
<input
  style={{
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    color: '#fff',
    borderRadius: '12px',
    padding: '12px 16px',
  }}
  onFocus={(e) => {
    e.currentTarget.style.borderColor = 'rgba(247, 147, 26, 0.5)';
    e.currentTarget.style.boxShadow = '0 0 20px rgba(247, 147, 26, 0.2)';
  }}
  onBlur={(e) => {
    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
    e.currentTarget.style.boxShadow = 'none';
  }}
/>
```

## 📊 Progress Bar

```jsx
<div
  style={{
    height: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '9999px',
    overflow: 'hidden',
  }}
>
  <div
    style={{
      height: '100%',
      width: `${progress}%`,
      background: 'linear-gradient(90deg, #F7931A, #FFD600)',
      boxShadow: '0 0 20px rgba(247, 147, 26, 0.6)',
      transition: 'width 0.3s ease-out',
    }}
  />
</div>
```

## 🎬 Common Animations

### Fade Up
```jsx
<div className="fade-up">Content</div>
```

### Pulse
```jsx
<div className="pulse-dot" />
```

### Spinner
```jsx
<div className="spinner" style={{ width: '20px', height: '20px' }} />
```

## 🌌 Background Setup

```jsx
<div style={{ backgroundColor: '#030304' }}>
  <style>{sharedStyles}</style>
  
  {/* Background layers */}
  <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
  <div className="orb orb-1" />
  <div className="orb orb-2" />
  <div className="bg-grid" />
  
  {/* Content */}
  <div className="relative z-10">
    {/* Your content */}
  </div>
</div>
```

## 🏷️ Badge Styles

### Orange Badge
```jsx
<span
  style={{
    backgroundColor: 'rgba(247, 147, 26, 0.12)',
    border: '1px solid rgba(247, 147, 26, 0.3)',
    color: '#F7931A',
    padding: '6px 12px',
    borderRadius: '6px',
    fontSize: '12px',
  }}
>
  LABEL
</span>
```

### Green Badge
```jsx
<span
  style={{
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    border: '1px solid rgba(34, 197, 94, 0.3)',
    color: '#22C55E',
    padding: '6px 12px',
    borderRadius: '6px',
    fontSize: '12px',
  }}
>
  SUCCESS
</span>
```

## 🎯 Hover Effects

### Button Hover
```jsx
onMouseEnter={(e) => {
  e.currentTarget.style.transform = 'translateY(-2px)';
  e.currentTarget.style.boxShadow = '0 0 30px rgba(247, 147, 26, 0.5)';
}}
onMouseLeave={(e) => {
  e.currentTarget.style.transform = 'translateY(0)';
  e.currentTarget.style.boxShadow = '0 0 20px rgba(247, 147, 26, 0.3)';
}}
```

### Card Hover
```jsx
onMouseEnter={(e) => {
  e.currentTarget.style.backgroundColor = 'rgba(247, 147, 26, 0.05)';
  e.currentTarget.style.borderColor = 'rgba(247, 147, 26, 0.3)';
}}
onMouseLeave={(e) => {
  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
}}
```

## 📱 Responsive Breakpoints

```typescript
// Tailwind breakpoints
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

## ✨ Common Patterns

### Page Header
```jsx
<div className="fade-up mb-12">
  <h1 className="text-5xl md:text-6xl font-bold" style={{ color: '#fff' }}>
    TITLE
    <br />
    <span className="gradient-text">ACCENT</span>
  </h1>
  <div className="mt-6 w-12 h-1" style={{ background: 'linear-gradient(90deg, #F7931A, #FFD600)' }} />
</div>
```

### Metric Card
```jsx
<div
  className="p-6 rounded-xl"
  style={{
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
  }}
>
  <p className="mono text-xs" style={{ color: '#94A3B8' }}>LABEL</p>
  <p className="text-3xl font-bold" style={{ color: '#F7931A' }}>VALUE</p>
</div>
```

### Info Box
```jsx
<div
  className="p-6 rounded-2xl"
  style={{
    backgroundColor: 'rgba(247, 147, 26, 0.05)',
    border: '1px solid rgba(247, 147, 26, 0.2)',
  }}
>
  <p style={{ color: '#E2E8F0' }}>Message</p>
</div>
```

## 🔗 Import Design System

```typescript
import { sharedStyles } from "@/lib/designSystem";

// In component:
<style>{sharedStyles}</style>
```

## 📚 Resources

- **Design System**: `src/lib/designSystem.ts`
- **Full Documentation**: `DESIGN_SYSTEM.md`
- **Redesign Summary**: `REDESIGN_SUMMARY.md`
