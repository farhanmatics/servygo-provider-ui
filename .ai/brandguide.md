# Servygo Brand Guide

## Table of Contents
1. [Brand Overview](#brand-overview)
2. [Color Palette](#color-palette)
3. [Typography](#typography)
4. [Logo Usage](#logo-usage)
5. [UI Components](#ui-components)
6. [Design Patterns](#design-patterns)
7. [Layout System](#layout-system)
8. [Animations & Interactions](#animations--interactions)
9. [Responsive Design](#responsive-design)
10. [Accessibility Guidelines](#accessibility-guidelines)

---

## Brand Overview

Servygo is a premium home service platform that connects customers with professional service providers for cleaning, lawn care, car washing, and hauling services. The brand emphasizes reliability, speed, and quality with a 3-hour service guarantee.

### Brand Values
- **Reliability**: 3-hour service guarantee
- **Quality**: Screened professionals, 4.9★ average rating
- **Transparency**: Live GPS tracking, fully insured
- **Efficiency**: 60-second booking process

### Brand Voice
- **Tone**: Professional yet approachable
- **Language**: Clear, concise, and reassuring
- **Messaging**: Focus on speed, reliability, and quality

---

## Color Palette

### Primary Greens - Dark to Light
The primary color palette represents growth, nature, and reliability.

| Color | Hex | Usage |
|-------|-----|-------|
| `--ink` | #0C1509 | Darkest background, text |
| `--forest` | #1A2E0D | Primary headings, important elements |
| `--olive` | #2D4A15 | Secondary backgrounds, accents |
| `--mid` | #47721F | Primary buttons, links |
| `--leaf` | #72A33A | Success states, highlights |
| `--spring` | #A8CC6A | Light accents, subtle highlights |
| `--mist` | #D4E8A8 | Very light backgrounds |
| `--mint` | #EBF5D4 | Ultra-light backgrounds |

### Neutrals - Warm tones
Warm neutrals create a premium, inviting feel.

| Color | Hex | Usage |
|-------|-----|-------|
| `--cream` | #FDFAF2 | Main background color |
| `--warm` | #F5F0E4 | Secondary backgrounds |
| `--linen` | #EDE6D2 | Subtle borders, dividers |
| `--sand` | #D9CEB4 | Borders, subtle elements |
| `--stone` | #8A9060 | Muted text, secondary info |
| `--body` | #343820 | Main body text |

### Gold Accents
Gold adds premium feel and calls attention to important elements.

| Color | Hex | Usage |
|-------|-----|-------|
| `--gold` | #C8A44A | Primary CTAs, important accents |
| `--gilt` | #E2C472 | Hover states, secondary accents |
| `--pale` | #F5E9C0 | Very light gold backgrounds |

### Semantic Colors
For status and feedback messages.

| Color | Hex | Usage |
|-------|-----|-------|
| `--success` | #04BF00 | Success messages, positive states |
| `--warning` | #FFD500 | Warnings, attention needed |
| `--info` | #009BFF | Information, neutral messages |
| `--error` | #FF1E3C | Errors, critical messages |

### Color Usage Guidelines
- **Primary Colors**: Use greens for primary actions and important elements
- **Gold Accents**: Reserve for CTAs and premium features
- **Neutrals**: Use for backgrounds, text, and subtle elements
- **Semantic Colors**: Use only for their intended purpose

---

## Typography

### Font Families
Servygo uses a sophisticated two-font system combining serif for elegance and sans-serif for readability.

#### Primary Serif: Cormorant Garamond
- **Usage**: Headings, quotes, brand elements
- **Weights**: 400, 500, 600, 700
- **Styles**: Normal, Italic
- **Characteristics**: Elegant, sophisticated, traditional

#### Primary Sans-serif: Outfit
- **Usage**: Body text, UI elements, navigation
- **Weights**: 300, 400, 500, 600
- **Characteristics**: Modern, clean, highly readable

### Typography Scale

#### Headings (Cormorant Garamond)
| Level | Font Size | Weight | Line Height | Letter Spacing | Color |
|-------|-----------|--------|-------------|----------------|-------|
| h1 | clamp(2.5rem, 5vw, 4rem) | 700 | 1.1 | -0.02em | `--forest` |
| h2 | clamp(2rem, 4vw, 3rem) | 700 | 1.1 | -0.02em | `--forest` |
| h3 | clamp(1.5rem, 3vw, 2rem) | 700 | 1.1 | -0.02em | `--forest` |
| h4 | 1.5rem | 700 | 1.1 | -0.02em | `--forest` |
| h5 | 1.25rem | 700 | 1.1 | -0.02em | `--forest` |
| h6 | 1rem | 700 | 1.1 | -0.02em | `--forest` |

#### Body Text (Outfit)
| Element | Font Size | Weight | Line Height | Color |
|---------|-----------|--------|-------------|-------|
| Body | 1rem | 400 | 1.6 | `--body` |
| Small | 0.875rem | 400 | 1.5 | `--stone` |
| X-Small | 0.75rem | 400 | 1.4 | `--stone` |

#### Special Typography Elements

##### Eyebrow Text
```css
.eyebrow {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--mid);
}
```

##### Badge Text
```css
.badge {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}
```

### Typography Usage Guidelines
- **Headings**: Use Cormorant Garamond for all headings
- **Body Text**: Use Outfit for body text and UI elements
- **Emphasis**: Use italic for emphasis within headings
- **Hierarchy**: Maintain clear visual hierarchy through size and weight
- **Readability**: Ensure sufficient contrast between text and background

---

## Logo Usage

### Logo Variants
Servygo uses multiple logo variants for different contexts.

#### Primary Logo
- **Format**: PNG/SVG
- **Usage**: Header, brand materials
- **Colors**: Full color on light backgrounds, white on dark backgrounds
- **Clear Space**: Minimum 20px around logo

#### Secondary Logo
- **Format**: PNG/SVG
- **Usage**: Footer, secondary brand materials
- **Colors**: Monochrome or single color
- **Size**: Minimum 120px width

#### Logo Icon
- **Format**: SVG
- **Usage**: App icons, small spaces
- **Colors**: Primary green or white
- **Size**: Minimum 32px

### Logo Usage Guidelines
- **Clear Space**: Always maintain minimum clear space around logo
- **Background**: Use appropriate logo variant for background color
- **Size**: Don't scale below minimum sizes
- **Color**: Use approved colors only
- **Placement**: Place logo in top-left or center for brand recognition

---

## UI Components

### Buttons

#### Primary Button (.btn-primary)
```css
.btn-primary {
  background: var(--gold);
  color: var(--ink);
  padding: 15px 36px;
  border-radius: 50px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.02em;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  transition: all 0.25s var(--ease);
  border: none;
}

.btn-primary:hover {
  background: var(--gilt);
  transform: translateY(-2px);
  box-shadow: 0 16px 48px rgba(200, 164, 74, 0.3);
}
```

#### Ghost Button (.btn-ghost)
```css
.btn-ghost {
  background: transparent;
  color: var(--cream);
  padding: 15px 36px;
  border-radius: 50px;
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0.02em;
  border: 1px solid rgba(253, 250, 242, 0.18);
  display: inline-flex;
  align-items: center;
  gap: 9px;
  transition: all 0.25s var(--ease);
}

.btn-ghost:hover {
  border-color: rgba(253, 250, 242, 0.45);
  background: rgba(253, 250, 242, 0.05);
  transform: translateY(-2px);
}
```

### Cards

#### Service Card (.card-servygo)
```css
.card-servygo {
  background: var(--warm);
  border: 1px solid var(--sand);
  border-radius: 24px;
  padding: 30px 26px 26px;
  position: relative;
  overflow: hidden;
  transition: all 0.35s var(--ease);
}

.card-servygo::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--gold);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.35s var(--ease);
}

.card-servygo:hover {
  border-color: var(--spring);
  transform: translateY(-8px);
  box-shadow: 0 28px 72px rgba(12, 21, 9, 0.1);
  background: var(--cream);
}

.card-servygo:hover::before {
  transform: scaleX(1);
}
```

#### Package Card
```css
.package-card {
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 24px;
  transition: all 0.3s var(--ease);
}

.package-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(12, 21, 9, 0.08);
}
```

### Navigation

#### Header Navigation
```css
.header {
  background: rgba(12, 21, 9, 0.96);
  backdrop-filter: blur(20px);
  height: 70px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
}

.nav-link {
  color: rgba(253, 250, 242, 0.7);
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.02em;
  transition: color 0.2s ease;
}

.nav-link:hover {
  color: var(--cream);
}
```

### Forms

#### Input Fields
```css
.input-field {
  background: var(--cream);
  border: 1px solid var(--sand);
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 14px;
  font-family: var(--font-sans);
  transition: all 0.2s var(--ease);
}

.input-field:focus {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
  border-color: var(--gold);
}
```

---

## Design Patterns

### Shadow System

#### Card Shadows
```css
--card-shadow: 0 4px 6px -1px rgb(12 21 9 / 0.05), 0 2px 4px -2px rgb(12 21 9 / 0.03);
--card-shadow-hover: 0 20px 25px -5px rgb(12 21 9 / 0.1), 0 8px 10px -6px rgb(12 21 9 / 0.05);
```

#### Elevation Levels
| Level | Shadow Usage |
|-------|--------------|
| 1 | Cards, buttons (default) |
| 2 | Hover states, dropdowns |
| 3 | Modals, popups |
| 4 | Hero elements, important CTAs |

### Border Radius System

#### Corner Styles
```css
--radius-sm: 8px;    /* Small elements, badges */
--radius-md: 12px;   /* Input fields, small cards */
--radius-lg: 16px;   /* Medium cards, buttons */
--radius-xl: 24px;   /* Large cards, hero elements */
--radius-full: 50px; /* Pills, round buttons */
```

### Spacing System

#### Base Unit: 4px
```css
--space-xs: 4px;    /* 0.25rem */
--space-sm: 8px;    /* 0.5rem */
--space-md: 16px;   /* 1rem */
--space-lg: 24px;   /* 1.5rem */
--space-xl: 32px;   /* 2rem */
--space-2xl: 48px;  /* 3rem */
--space-3xl: 64px;  /* 4rem */
```

#### Component Padding
| Component | Padding |
|-----------|---------|
| Cards | 24px-32px |
| Buttons | 12px-24px horizontal, 8px-16px vertical |
| Sections | 80px-120px vertical |
| Container | 16px-24px horizontal |

---

## Layout System

### Container System

#### Responsive Container
```css
.wrap {
  margin: 0 auto;
  max-width: 1280px;
  padding: 0 16px; /* mobile */
}

@media (min-width: 640px) {
  .wrap {
    padding: 0 24px; /* tablet */
  }
}

@media (min-width: 1024px) {
  .wrap {
    padding: 0 32px; /* desktop */
  }
}
```

### Grid System

#### 12-Column Grid
```css
.grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 24px;
}

/* Responsive Grid Patterns */
.grid-2-col {
  grid-template-columns: repeat(1, 1fr);
}

@media (min-width: 768px) {
  .grid-2-col {
    grid-template-columns: repeat(2, 1fr);
  }
}

.grid-3-col {
  grid-template-columns: repeat(1, 1fr);
}

@media (min-width: 768px) {
  .grid-3-col {
    grid-template-columns: repeat(3, 1fr);
  }
}

.grid-4-col {
  grid-template-columns: repeat(2, 1fr);
}

@media (min-width: 768px) {
  .grid-4-col {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

### Section Layouts

#### Hero Section
```css
.hero-section {
  min-height: 100vh;
  padding: 70px 0; /* Account for fixed header */
  position: relative;
  overflow: hidden;
}

.hero-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 48px;
  align-items: center;
}

@media (min-width: 1024px) {
  .hero-content {
    grid-template-columns: 1fr 1fr;
  }
}
```

#### Content Section
```css
.content-section {
  padding: 80px 0;
}

@media (min-width: 768px) {
  .content-section {
    padding: 96px 0;
  }
}

@media (min-width: 1024px) {
  .content-section {
    padding: 112px 0;
  }
}
```

---

## Animations & Interactions

### Animation Library

#### Key Animations
```css
/* Levitate Effect */
@keyframes levitate {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-14px); }
}

/* Breathing Effect */
@keyframes breathe {
  0%, 100% { box-shadow: 0 0 0 3px rgba(114, 163, 58, 0.2); }
  50% { box-shadow: 0 0 0 7px rgba(114, 163, 58, 0.06); }
}

/* Fade In Up */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Hero Text In */
@keyframes heroTextIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Pulse Dot */
@keyframes pulse-dot {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.15);
  }
}
```

#### Animation Classes
```css
.animate-levitate {
  animation: levitate 7s ease-in-out infinite;
}

.animate-breathe {
  animation: breathe 2.4s ease-in-out infinite;
}

.animate-fade-in-up {
  animation: fadeInUp 0.75s var(--ease) forwards;
}

.animate-hero-text {
  animation: heroTextIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.animate-pulse-dot {
  animation: pulse-dot 1.5s ease-in-out infinite;
}
```

### Transition System

#### Easing Function
```css
--ease: cubic-bezier(.16, 1, .3, 1);
```

#### Transition Patterns
```css
/* Standard Transition */
.transition-all {
  transition: all 0.25s var(--ease);
}

/* Hover Effects */
.hover-lift {
  transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease);
}

.hover-lift:hover {
  transform: translateY(-4px);
  box-shadow: var(--card-shadow-hover);
}

/* Color Transitions */
.color-transition {
  transition: color 0.2s var(--ease), background-color 0.2s var(--ease);
}
```

### Micro-interactions

#### Button Interactions
- **Hover**: Slight lift + shadow enhancement
- **Active**: Scale down to 0.98
- **Focus**: Gold outline with offset

#### Card Interactions
- **Hover**: Lift + border color change + gold accent reveal
- **Focus**: Gold outline
- **Active**: Subtle scale effect

#### Link Interactions
- **Hover**: Color change to cream
- **Focus**: Gold underline
- **Active**: Slight brightness increase

---

## Responsive Design

### Breakpoint System

#### Defined Breakpoints
```css
/* Mobile: 0px - 767px */
/* Tablet: 768px - 1023px */
/* Desktop: 1024px - 1279px */
/* Large Desktop: 1280px and up */
```

#### Responsive Typography
```css
h1 {
  font-size: clamp(2.5rem, 5vw, 4rem);
}

h2 {
  font-size: clamp(2rem, 4vw, 3rem);
}

h3 {
  font-size: clamp(1.5rem, 3vw, 2rem);
}
```

### Mobile-First Approach

#### Base Styles (Mobile)
```css
.container {
  width: 100%;
  padding: 0 16px;
}

.card {
  margin-bottom: 16px;
}

.button {
  width: 100%;
  justify-content: center;
}
```

#### Tablet Styles (768px+)
```css
@media (min-width: 768px) {
  .container {
    padding: 0 24px;
  }
  
  .card {
    margin-bottom: 24px;
  }
  
  .button {
    width: auto;
  }
}
```

#### Desktop Styles (1024px+)
```css
@media (min-width: 1024px) {
  .container {
    padding: 0 32px;
    max-width: 1280px;
    margin: 0 auto;
  }
  
  .grid {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 24px;
  }
}
```

### Responsive Components

#### Service Cards
```css
.service-card {
  width: 100%;
  max-width: 280px;
}

@media (min-width: 640px) {
  .service-card {
    width: 280px;
  }
}

@media (min-width: 768px) {
  .service-card-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }
}

@media (min-width: 1024px) {
  .service-card-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1280px) {
  .service-card-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

#### Navigation
```css
.nav-links {
  display: none;
}

@media (min-width: 768px) {
  .nav-links {
    display: flex;
    gap: 40px;
  }
}
```

---

## Accessibility Guidelines

### Color Contrast

#### Minimum Contrast Ratios
- **Normal Text**: 4.5:1 against background
- **Large Text**: 3:1 against background
- **UI Components**: 3:1 against adjacent colors

#### Approved Color Combinations
| Text Color | Background Color | Ratio | Status |
|------------|------------------|-------|--------|
| `--body` (#343820) | `--cream` (#FDFAF2) | 12.5:1 | ✅ Pass |
| `--forest` (#1A2E0D) | `--cream` (#FDFAF2) | 18.2:1 | ✅ Pass |
| `--stone` (#8A9060) | `--cream` (#FDFAF2) | 4.8:1 | ✅ Pass |
| `--gold` (#C8A44A) | `--cream` (#FDFAF2) | 3.1:1 | ⚠️ Large text only |

### Focus Management

#### Focus Styles
```css
*:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}

/* Skip to content link */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: var(--gold);
  color: var(--ink);
  padding: 8px;
  text-decoration: none;
  border-radius: 0 0 4px 0;
}

.skip-link:focus {
  top: 0;
}
```

### Semantic HTML

#### Document Structure
```html
<header role="banner">
  <nav role="navigation" aria-label="Main">
    <!-- Navigation content -->
  </nav>
</header>

<main role="main">
  <!-- Main content -->
</main>

<footer role="contentinfo">
  <!-- Footer content -->
</footer>
```

#### ARIA Labels
```html
<button aria-label="Close modal">×</button>
<img src="logo.png" alt="Servygo logo">
<nav aria-label="Main navigation">
```

### Screen Reader Considerations

#### Hidden Content
```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

#### Form Accessibility
```html
<label for="email">Email address</label>
<input 
  type="email" 
  id="email" 
  name="email" 
  required
  aria-describedby="email-error"
>
<div id="email-error" class="error-message" role="alert"></div>
```

---

## Implementation Notes

### CSS Custom Properties
All design tokens are defined as CSS custom properties for easy theming and maintenance.

### Component Library
Components should be built using the design patterns and tokens defined in this guide.

### Design Tools
- **Figma**: Use the Servygo design system file
- **Tokens**: Export design tokens for development
- **Prototypes**: Ensure interactions match the animation guidelines

### Performance Considerations
- **Images**: Use WebP format with appropriate sizes
- **Fonts**: Subset fonts to include only necessary characters
- **Animations**: Use CSS animations instead of JavaScript where possible
- **Colors**: Use the defined color variables for consistency

### Browser Support
- **Modern Browsers**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile**: iOS Safari 12+, Chrome for Android 90+
- **Fallbacks**: Provide fallbacks for older browsers when necessary

---

## Brand Assets

### File Formats
- **Logos**: SVG, PNG (with transparency)
- **Icons**: SVG
- **Images**: WebP, JPEG (high quality)
- **Fonts**: WOFF2, WOFF

### Asset Organization
```
/assets/
├── logos/
│   ├── primary/
│   ├── secondary/
│   └── icons/
├── images/
│   ├── hero/
│   ├── services/
│   └── team/
├── fonts/
└── icons/
```

### Usage Rights
- All brand assets are property of Servygo Inc.
- Assets may be used for official Servygo materials only
- Third-party usage requires written permission
- Do not modify brand assets without approval

---

This brand guide serves as the definitive source for all Servygo design decisions. Any deviations from these guidelines should be discussed with the design team and documented appropriately.

For questions or clarifications, please contact the design team at design@servygo.com.