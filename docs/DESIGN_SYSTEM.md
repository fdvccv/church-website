# Design System

The direction is editorial and warm: a serif display face for headlines and Scripture, a clean sans for reading and UI, warm paper backgrounds, deep navy and ink, and a restrained gold accent. All tokens are defined once in `src/app/globals.css` (`@theme`) and used as Tailwind utilities (`bg-ink`, `text-accent-ink`, `text-h2`…).

## Colour

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `ink` | `#16202C` | Body text, primary buttons, dark sections | 15.4:1 on paper |
| `navy` / `navy-soft` | `#1E3048` / `#2B4262` | Utility bar, missions section, cards on dark | — |
| `paper` | `#FAF7F2` | Page background | — |
| `sand` / `sand-deep` | `#F2ECE2` / `#E9E0D1` | Alternating sections, image placeholders | — |
| `line` | `#E4DCCF` | Borders and dividers | decorative |
| `stone` | `#59616B` | Secondary text | 5.9:1 on paper, 5.3:1 on sand |
| `accent` | `#C2923A` | Gold: accent buttons (with ink text), icons, eyebrows on dark | 5.9:1 on ink (also ink-on-gold buttons) |
| `accent-light` | `#E6C27A` | Gold text on navy-soft | 6.0:1 |
| `accent-ink` | `#875E14` | Gold *text* on light backgrounds (links, eyebrows) | 5.4:1 on paper, 4.9:1 on sand |
| `olive` | `#55644A` | Check icons | — |
| `danger` / `success` (+ `-soft`) | `#A3261E` / `#2F6B3D` | Form errors and confirmations | 6.9:1 / 5.6:1 |

Rule: never put `accent` gold *text* on a light background; use `accent-ink`. The axe scan enforces this.

## Typography

| Token | Size (fluid) | Use |
|---|---|---|
| `text-display` | 44 → 76px | Homepage hero |
| `text-h1` | 36 → 56px | One per page (PageHeader) |
| `text-h2` | 28 → 42px | Section headings |
| `text-h3` | 20 → 24px | Card and sub-section headings |
| `text-lead` | 18 → 21px | Intros |
| `text-body` | 17px / 1.65 | Body copy |
| `.eyebrow` | 12.5px, 0.16em tracking, caps | Section labels |

Fonts: **Fraunces** (display serif, optical sizing) for h1–h4 and quotes, and **Inter** for everything else. Both are self-hosted by `next/font`, with no layout shift and no third-party requests.

## Space, shape, depth, motion

- **Container** `container-page`: max 1240px, gutters 20 → 40px. **Section rhythm** `section-pad`: 64 → 128px.
- **Radius:** `sm` 6px (buttons, inputs), `md` 10px (cards, images), `lg` 16px (feature panels). Corners stay restrained on purpose.
- **Shadow:** `shadow-sm` for card hover, `shadow-lg` for menus and dialogs. Nothing else.
- **Motion:** 150–250ms ease-out on hover and focus, 3% image zoom on card hover, menus fade and slide 4px. `prefers-reduced-motion` disables all of it.
- **Breakpoints:** sm 640, md 768, lg 1024 (desktop nav appears), xl 1280.

## Components (`src/components`)

| Component | Notes |
|---|---|
| `Header`, `DesktopNav`, `MobileNav`, `Footer`, `Logo` | Disclosure-pattern dropdowns (keyboard, Escape, outside click). Mobile uses a native `<dialog>` drawer with built-in focus trapping. |
| `Button`, `ButtonLink`, `ArrowLink` | Variants: primary, accent, secondary, ghost, inverse, inverse-outline. Sizes sm, md, lg. External links announce "opens in a new tab". |
| `SectionHeading`, `PageHeader`, `Breadcrumbs` | PageHeader renders the page's single `<h1>`, with or without a photo. Breadcrumbs emit JSON-LD. |
| `MinistryCard`, `TeachingCard`, `EventCard`, `ImageCard` | Whole card is clickable through a stretched link, while the heading stays the accessible name. |
| `VideoPlayer` | Click-to-load youtube-nocookie facade, with a labelled placeholder when no video is set |
| `TeachingLibrary`, `MinistryDirectory`, `EventBrowser` | Search and filter components with live result counts (`role="status"`) and empty states |
| `Form` | Labels, hints, inline errors, focusable error summary, honeypot, optional Turnstile, success with reference |
| `Faq` | Native `<details>` accordion |
| `EmptyState`, `ErrorState`, `LoadingState`, `PlaceholderBadge` | Consistent states |
| `Prose` | Renders CMS markdown with raw HTML escaped |
| `ServiceTimesList`, `MapEmbed`, `ContactBlock`, `PeopleGrid`, `OutreachSections` | Shared content sections |

## Accessibility rules built in
- One `<h1>` per page and logical heading order. Landmarks: header, nav (labelled), main, footer.
- A skip link is the first focusable element. The visible focus ring is a 3px gold outline.
- Every image has alt text (decorative images use `alt=""`). The CMS requires alt text for content images.
- Touch targets are at least 44px for icon buttons and at least 40px for chips.
- Forms: errors are announced, linked from the summary and tied to fields with `aria-describedby`. Required fields are marked visually and in text.
