# AcroAI Visual Design Guide

## 🎨 Color System

### Primary Colors
```
Orange:      #F7931A ████████████████████ (Main accent)
Yellow:      #FFD600 ████████████████████ (Gradient)
Dark Orange: #EA580C ████████████████████ (Hover)
```

### Semantic Colors
```
Success:     #22C55E ████████████████████ (Green)
Error:       #EF4444 ████████████████████ (Red)
Info:        #3B82F6 ████████████████████ (Blue)
Warning:     #F59E0B ████████████████████ (Amber)
```

### Text Colors
```
Primary:     #FFFFFF ████████████████████ (White)
Secondary:   #E2E8F0 ████████████████████ (Light Gray)
Muted:       #94A3B8 ████████████████████ (Medium Gray)
Dim:         #606B7F ████████████████████ (Dark Gray)
```

### Background Colors
```
Base:        #030304 ████████████████████ (Deep Black)
Elevated:    rgba(255,255,255,0.02) (Subtle)
Hover:       rgba(255,255,255,0.04) (Slightly visible)
Active:      rgba(247,147,26,0.08) (Orange tint)
```

---

## 🔤 Typography Scale

```
64px  ████████████████████ H1 - Page Title
48px  ████████████████████ H2 - Section Title
40px  ████████████████████ H3 - Subsection
32px  ████████████████████ H4 - Card Title
24px  ████████████████████ H5 - Label
20px  ████████████████████ H6 - Small Title
18px  ████████████████████ Large Text
16px  ████████████████████ Body Text (default)
14px  ████████████████████ Small Text
12px  ████████████████████ Extra Small
```

---

## 📐 Spacing Scale

```
4px   ████ xs (tight)
8px   ████████ sm (small)
12px  ████████████ md (medium)
16px  ████████████████ lg (large)
24px  ████████████████████████ xl (extra large)
32px  ████████████████████████████████ 2xl (huge)
48px  ████████████████████████████████████████████████ 3xl (massive)
```

---

## 🎯 Component Examples

### Button States

**Primary Button (Enabled)**
```
┌─────────────────────────────┐
│  ANALYSE CANDIDATES    →    │  ← Gradient background
│                             │  ← Orange glow
└─────────────────────────────┘
```

**Primary Button (Hover)**
```
┌─────────────────────────────┐
│  ANALYSE CANDIDATES    →    │  ← Lifted up 2px
│                             │  ← Stronger glow
└─────────────────────────────┘
```

**Primary Button (Disabled)**
```
┌─────────────────────────────┐
│  ANALYSE CANDIDATES    →    │  ← 35% opacity
│                             │  ← No glow
└─────────────────────────────┘
```

### Card Styles

**Glass Card**
```
┌─────────────────────────────┐
│ ┌─────────────────────────┐ │
│ │  Card Content           │ │  ← Transparent background
│ │  with subtle border     │ │  ← Soft border
│ └─────────────────────────┘ │  ← Slight shadow
└─────────────────────────────┘
```

**Accent Card (Orange)**
```
┌─────────────────────────────┐
│ ┌─────────────────────────┐ │
│ │  Important Content      │ │  ← Orange tinted background
│ │  with emphasis          │ │  ← Orange border
│ └─────────────────────────┘ │  ← Orange glow
└─────────────────────────────┘
```

### Input Field

**Default State**
```
┌─────────────────────────────┐
│ Enter text here...          │  ← Dark background
│                             │  ← Subtle border
└─────────────────────────────┘
```

**Focus State**
```
┌─────────────────────────────┐
│ Enter text here...          │  ← Orange border
│                             │  ← Orange glow
└─────────────────────────────┘
```

---

## 📊 Progress Bar

**Empty**
```
┌─────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└─────────────────────────────────────────────────────┘
```

**50% Progress**
```
┌─────────────────────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░ │
└─────────────────────────────────────────────────────┘
```

**100% Progress**
```
┌─────────────────────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
└─────────────────────────────────────────────────────┘
```

---

## 🎬 Animation Examples

### Fade Up
```
Frame 1:  Content ↓ (opacity: 0)
Frame 2:  Content ↓ (opacity: 0.5)
Frame 3:  Content → (opacity: 1)
```

### Pulse
```
Frame 1:  ● (opacity: 1)
Frame 2:  ◐ (opacity: 0.5)
Frame 3:  ◑ (opacity: 1)
```

### Shimmer
```
Frame 1:  ▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
Frame 2:  ░░░▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
Frame 3:  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░▓▓▓░
```

---

## 🌌 Background System

### Grid Pattern
```
┌─┬─┬─┬─┬─┬─┬─┬─┐
├─┼─┼─┼─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┼─┼─┼─┤
└─┴─┴─┴─┴─┴─┴─┴─┘
```

### Breathing Orbs
```
Frame 1:  ◯ (scale: 1.0)
Frame 2:  ◯ (scale: 1.05)
Frame 3:  ◯ (scale: 1.1)
Frame 4:  ◯ (scale: 1.05)
Frame 5:  ◯ (scale: 1.0)
```

---

## 🏷️ Badge Styles

### Orange Badge
```
┌──────────────┐
│ LABEL        │  ← Orange background
│              │  ← Orange border
└──────────────┘
```

### Green Badge
```
┌──────────────┐
│ SUCCESS      │  ← Green background
│              │  ← Green border
└──────────────┘
```

### Red Badge
```
┌──────────────┐
│ ERROR        │  ← Red background
│              │  ← Red border
└──────────────┘
```

---

## 📱 Responsive Layout

### Mobile (< 640px)
```
┌─────────────────┐
│ Header          │
├─────────────────┤
│ Content         │
│ (1 column)      │
│                 │
├─────────────────┤
│ Footer          │
└─────────────────┘
```

### Tablet (640px - 1024px)
```
┌─────────────────────────────┐
│ Header                      │
├──────────────┬──────────────┤
│ Sidebar      │ Content      │
│ (2 columns)  │              │
│              │              │
├──────────────┴──────────────┤
│ Footer                      │
└─────────────────────────────┘
```

### Desktop (> 1024px)
```
┌──────────────────────────────────────┐
│ Header                               │
├──────────┬──────────────┬────────────┤
│ Sidebar  │ Main Content │ Sidebar    │
│          │ (3 columns)  │            │
│          │              │            │
├──────────┴──────────────┴────────────┤
│ Footer                               │
└──────────────────────────────────────┘
```

---

## 🎨 Hover Effects

### Button Hover
```
Before:  ┌─────────────┐
         │ BUTTON      │
         └─────────────┘

After:   ┌─────────────┐
         │ BUTTON      │  ← Lifted 2px
         └─────────────┘  ← Stronger glow
```

### Card Hover
```
Before:  ┌─────────────┐
         │ Card        │
         └─────────────┘

After:   ┌─────────────┐
         │ Card        │  ← Orange tint
         └─────────────┘  ← Orange border
```

---

## 🔔 Status Indicators

### Active (Pulsing)
```
● ◐ ◑ ◐ ● ◐ ◑ ◐ ●
```

### Loading (Spinning)
```
◐ ◓ ◑ ◒ ◐ ◓ ◑ ◒ ◐
```

### Success (Checkmark)
```
✓
```

### Error (X)
```
✗
```

---

## 📊 Data Visualization

### Score Bar
```
Score: 85%
┌─────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░ │
└─────────────────────────────────────┘
```

### Tier Distribution
```
S: ████████ (8)
A: ████████████ (12)
B: ████████ (8)
C: ████ (4)
```

### Skill Heatmap
```
Python      ████████████████████ (100%)
AWS         ██████████████████░░ (90%)
Docker      ████████████████░░░░ (80%)
Kubernetes  ████████████░░░░░░░░ (60%)
```

---

## 🎯 Layout Patterns

### Page Header
```
┌─────────────────────────────────────┐
│ TITLE                               │
│ ACCENT                              │
│ ─────                               │
│ Subtitle text                       │
└─────────────────────────────────────┘
```

### Metric Grid
```
┌──────────┬──────────┬──────────┐
│ Metric 1 │ Metric 2 │ Metric 3 │
│ Value    │ Value    │ Value    │
├──────────┼──────────┼──────────┤
│ Metric 4 │ Metric 5 │ Metric 6 │
│ Value    │ Value    │ Value    │
└──────────┴──────────┴──────────┘
```

### Info Box
```
┌─────────────────────────────────────┐
│ 💡 Important Information            │
│                                     │
│ This is a key message or insight    │
│ that users should know about.       │
└─────────────────────────────────────┘
```

---

## 🎬 Animation Timing

```
Fast:    150ms  (quick feedback)
Base:    300ms  (standard transition)
Slow:    500ms  (emphasis)
Slower:  800ms  (AI response)
```

---

## ✨ Glow Effects

### Subtle Glow
```
Box Shadow: 0 0 20px rgba(247, 147, 26, 0.3)
```

### Strong Glow
```
Box Shadow: 0 0 30px rgba(247, 147, 26, 0.5)
```

### Pulsing Glow
```
Animation: glow 2s ease-in-out infinite
```

---

## 🎨 Design Tokens Summary

| Token | Value | Usage |
|-------|-------|-------|
| Primary Color | #F7931A | Buttons, accents, highlights |
| Secondary Color | #FFD600 | Gradients, emphasis |
| Success Color | #22C55E | Positive states, checkmarks |
| Error Color | #EF4444 | Negative states, errors |
| Background | #030304 | Page background |
| Text Primary | #FFFFFF | Main text |
| Text Muted | #94A3B8 | Secondary text |
| Border | rgba(255,255,255,0.08) | Card borders |
| Glow | rgba(247,147,26,0.3) | Hover effects |

---

## 🚀 Quick Implementation

### Copy-Paste Button
```jsx
<button
  style={{
    background: 'linear-gradient(135deg, #EA580C, #F7931A)',
    color: '#fff',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 0 20px rgba(247, 147, 26, 0.3)',
  }}
>
  ACTION
</button>
```

### Copy-Paste Card
```jsx
<div
  style={{
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 8px 24px -8px rgba(0, 0, 0, 0.3)',
  }}
>
  Content
</div>
```

---

**This visual guide provides a quick reference for the AcroAI design system.**
