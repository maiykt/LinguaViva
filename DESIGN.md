---
name: Warm Editorial
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#59413c'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#8d716a'
  outline-variant: '#e1bfb8'
  surface-tint: '#ae3115'
  primary: '#ae3115'
  on-primary: '#ffffff'
  primary-container: '#ff6b4a'
  on-primary-container: '#661000'
  inverse-primary: '#ffb4a3'
  secondary: '#006a61'
  on-secondary: '#ffffff'
  secondary-container: '#86f2e4'
  on-secondary-container: '#006f66'
  tertiary: '#006a69'
  on-tertiary: '#ffffff'
  tertiary-container: '#00acab'
  on-tertiary-container: '#003939'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad2'
  primary-fixed-dim: '#ffb4a3'
  on-primary-fixed: '#3d0600'
  on-primary-fixed-variant: '#8c1900'
  secondary-fixed: '#89f5e7'
  secondary-fixed-dim: '#6bd8cb'
  on-secondary-fixed: '#00201d'
  on-secondary-fixed-variant: '#005049'
  tertiary-fixed: '#76f6f4'
  tertiary-fixed-dim: '#56d9d8'
  on-tertiary-fixed: '#002020'
  on-tertiary-fixed-variant: '#00504f'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system powers a modern, friendly, and vibrant language learning web platform. It balances the approachable energy of gamified learning with the clarity and focus of an editorial publication.

### Target Audience & Emotional Response
Designed for curious, self-motivated learners of all ages, the interface should feel encouraging, calm, and rewarding—never overwhelming or childish. It evokes warmth, clarity, and steady momentum.

### Design Style
The aesthetic blends **Corporate / Modern** structure with **Minimalism** and **Tactile** warmth:
- **Generous Whitespace:** Ample breathing room around lesson cards, reading passages, and interactive exercises keeps cognitive load low.
- **Friendly Geometry:** Softly rounded corners and clean sans-serif typography create an inviting, approachable surface.
- **Purposeful Vibrancy:** Energetic accents are reserved for primary actions, progress indicators, and positive reinforcement, while the reading canvas remains calm and distraction-free.

## Colors

The palette pairs a warm, paper-like canvas with high-contrast slate typography and two purposeful, energetic accents.

- **Background (`#FAF9F6`):** A warm off-white canvas that reduces eye strain during extended reading and study sessions. Elevated cards and interactive surfaces use pure white (`#FFFFFF`) to stand out gently against the warm base.
- **Primary (`#FF6B4A`):** Energetic coral-orange reserved for primary CTAs, "Continue Lesson" buttons, active streaks, and key interactive highlights.
- **Secondary (`#0D9488`):** Fresh teal used for secondary actions, progress bars, mastery badges, and positive/correct feedback states.
- **Neutral (`#1E293B`):** Deep navy/slate for primary headings and body copy, ensuring crisp editorial legibility. Muted slate tones (`#475569` and `#64748B`) handle secondary descriptions, captions, and subtle dividers.

## Typography

The typographic hierarchy pairs **Plus Jakarta Sans** for headings with **Inter** for body copy and interface labels.

- **Headings (`Plus Jakarta Sans`):** Geometric yet soft, its rounded terminals bring warmth to section titles, lesson headers, and celebratory milestones. Tight negative letter-spacing on larger sizes keeps display text cohesive.
- **Body & UI (`Inter`):** Neutral, highly legible, and optimized for screen reading. Used for vocabulary explanations, dialogue transcripts, and form controls.
- **Responsive Scaling:** Display and large headline roles step down on mobile viewports (`display-lg-mobile`, `headline-lg-mobile`) to preserve comfortable line lengths and prevent awkward wrapping.

## Layout & Spacing

This design system uses a **12-column fluid grid** with a maximum content width of `1200px` centered on the warm off-white canvas. This keeps reading passages and interactive exercises focused without feeling cramped.

### Responsive Adaptation
- **Mobile (`< 640px`):** 4-column grid with `1rem` (`16px`) outer margins and `1rem` gutters. Lesson cards and exercise options stack vertically.
- **Tablet (`640px – 1024px`):** 8-column grid with `1.5rem` (`24px`) margins and gutters. Two-column card grids are used for course modules.
- **Desktop (`> 1024px`):** 12-column grid with `1.5rem` (`24px`) gutters and generous outer margins. Sidebars (such as daily streak stats or vocabulary notes) occupy 4 columns alongside an 8-column main learning area.

## Elevation & Depth

Visual hierarchy is achieved through **tonal layering** and **ambient shadows** rather than heavy borders:

- **Base Canvas:** The warm `#FAF9F6` background sits at the lowest plane.
- **Elevated Surfaces:** Lesson cards, modals, and interactive tiles use pure white (`#FFFFFF`) with a subtle, diffused shadow (`0 4px 16px rgba(30, 41, 59, 0.06)`) tinted with the deep slate neutral.
- **Interactive Hover:** Hovering over a clickable card gently lifts it with a slightly deeper shadow (`0 8px 24px rgba(30, 41, 59, 0.10)`) and a subtle `2px` upward translation.
- **Subtle Borders:** Where separation is needed without elevation (such as input fields or inactive answer tiles), use a low-contrast `1px` border in `#E2E8F0`.

## Shapes

A **Rounded** (`0.5rem` / `8px` base radius) shape language reinforces the platform's friendly, approachable personality.

- **Standard Controls (`0.5rem`):** Input fields, secondary buttons, and compact tags use the base radius.
- **Cards & Containers (`1rem`):** Lesson cards, quiz containers, and modal dialogs use `rounded-lg` (`1rem` / `16px`) to feel soft and welcoming.
- **Pill Elements (`9999px`):** Primary CTA buttons, progress bars, and streak badges use full pill rounding to invite tactile interaction.

## Components

### Buttons
- **Primary CTA:** Pill-shaped (`9999px` radius), `#FF6B4A` background, `#FFFFFF` text in `label-lg`. Includes a subtle bottom shadow or press state for tactile feedback.
- **Secondary:** Pill-shaped, `#0D9488` outline or soft teal tint (`rgba(13, 148, 136, 0.1)`) with `#0D9488` text.
- **Ghost / Text:** Transparent background with `#1E293B` text, shifting to a `#F1F5F9` background on hover.

### Cards
- **Lesson & Module Cards:** Pure white (`#FFFFFF`) background, `1rem` (`16px`) border radius, `space-lg` (`1.5rem`) internal padding, and ambient slate shadow. Feature a clear header, concise progress bar in `#0D9488`, and a single primary action.

### Chips & Badges
- **Topic & Difficulty Chips:** Compact pill shapes with `space-xs` vertical and `space-sm` horizontal padding. Use `#F1F5F9` background with `#475569` text, or a soft teal tint for completed/mastered states.

### Input Fields
- **Text & Answer Inputs:** `#FFFFFF` background, `0.5rem` (`8px`) radius, `1px` `#CBD5E1` border, and `space-md` (`1rem`) horizontal padding. Focus states highlight with a `2px` `#0D9488` ring.

### Checkboxes & Radio Buttons
- **Selection Controls:** `20px` square (with `0.25rem` radius) for checkboxes and `20px` circle for radios. Unchecked states use a `1.5px` `#CBD5E1` border; checked states fill with `#0D9488` and a crisp white checkmark.

### Lists & Interactive Exercise Tiles
- **Vocabulary & Choice Lists:** Vertical stacks separated by `space-sm` (`0.5rem`) gaps. Interactive answer tiles use `1rem` radius, `#FFFFFF` background, and a `1px` `#E2E8F0` border, shifting to `#FF6B4A` or `#0D9488` borders when selected.