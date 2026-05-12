# Design Brief

## Direction

Photography Invoice Studio — Enterprise ERP for professional photography studios combining data clarity with premium aesthetics.

## Tone

Premium business software: confident, clean, trustworthy. Minimal decoration, maximum focus on workflow efficiency and data visualization.

## Differentiation

Studio profile anchored in sidebar header with logo + studio name creates distinctive identity; red accents reserved for CTAs and critical alerts signal action urgency.

## Color Palette

| Token              | OKLCH        | Role                                  |
| :----------------- | :----------- | :------------------------------------ |
| background         | 0.99 0 0     | Clean white canvas for all content    |
| foreground         | 0.15 0 0     | Dark text for maximum legibility      |
| card               | 1.0 0 0      | Slightly elevated white cards         |
| primary (red)      | 0.55 0.22 25 | Action CTAs, active states, critical  |
| secondary          | 0.95 0.01 0  | Borders, dividers, subtle accents     |
| muted              | 0.93 0.01 0  | Disabled states, secondary borders    |
| accent             | 0.55 0.22 25 | Same as primary for consistency       |
| sidebar            | 0.12 0 0     | Dark sidebar background               |
| chart-1            | 0.55 0.22 25 | Red chart series                      |

## Typography

- Display: Space Grotesk — page titles, dashboard headers, studio branding
- Body: General Sans — form labels, table data, descriptions, UI labels
- Scale: H1 `text-3xl font-display`, H2 `text-2xl font-display`, Label `text-sm font-body font-medium`, Body `text-base font-body`

## Elevation & Depth

Two-tier shadow system: subtle 1px cards (shadow-card) for grouped content, elevated 4px shadows (shadow-elevated) for interactive surfaces; sidebar dark background creates spatial separation.

## Structural Zones

| Zone         | Background      | Border            | Notes                              |
| :----------- | :-------------- | :---------------- | :--------------------------------- |
| Sidebar      | Dark (0.12 0 0) | Subtle (0.25 0 0) | Profile section at top with logo   |
| Header       | White (0.99 0)  | Soft border-b     | Studio name, breadcrumb, user menu |
| Main Content | White (0.99 0)  | —                 | Alternating white cards on white   |
| Cards        | Card (1.0 0 0)  | Subtle border     | Rounded 12–16px, shadow-card      |
| Footer/CTA   | Card (1.0 0 0)  | Border-top        | Red primary CTAs for form actions  |

## Spacing & Rhythm

Base 4px unit: section gaps (16px), card padding (16px), element spacing (8px), micro-spacing (4px); sidebar profile has additional top padding (16px) to anchor hierarchy.

## Component Patterns

- Buttons: Rounded 8px, filled red primary for main CTAs, soft secondary for secondary actions; hover darkens via opacity shift
- Cards: Rounded 12–16px, white background, shadow-card, border-secondary; alternating cards maintain visual rhythm
- Badges/Pills: Red accent for active/highlight, grey for neutral; small text-xs weight-medium
- Inputs: 8px border-secondary, focused ring-primary, placeholder text-muted-foreground

## Motion

- Entrance: Fade in + 200ms ease-out for page loads, staggered cards on list views
- Hover: 200ms smooth transition on all interactive elements, subtle shadow lift on cards
- Decorative: None; functional motion only (transitions on focus, active states)

## Constraints

- No gradients, no blur effects, no decorative imagery
- Red (#DC2626) used sparingly: primary CTAs, alerts, active states only
- All text must meet WCAG AA contrast on both light and dark modes
- Mobile-first: stack cards vertically below 768px, maintain minimum 44px touch targets
- No placeholder text in production; all CRUD fully functional

## Signature Detail

Studio profile card in sidebar header with logo placeholder, studio name, and owner name anchors visual identity; serves as persistent branding anchor for entire app.
