# Glass.md

A reusable glassmorphism design system for web apps built with shadcn/ui and Tailwind CSS v4.

**How to use:** copy this file into a project's root folder, then tell the coding agent:
"Read Glass.md and restyle this app to follow it."

---

## 1. Instructions for the agent

- Change layout and visual design only. Keep features, routes, data, API calls and text as they are.
- Read the codebase first. List the pages, shared components and shadcn components in use.
- Work in this order: theme, header, sidebar, shared components, then every page.
- Edit the existing shadcn components. Do not create duplicates.
- Use the tokens in this file. No hardcoded colors or one-off radii in page files.
- Do not add a dependency without asking.

### Identity for each app

This file sets the material, shape and layout. Each app still needs its own identity:

- Keep the app's own name and logo.
- Pick one accent hue that suits the app and set `--hue`.
- Design one subtle background motif from the app's subject, such as page edges for a book app or brush strokes for a language app.
- Do not imitate another site's branding, mascot, artwork or signature pattern.

---

## 2. Core idea

A frosted glass frame floats over a softly glowing page. The content inside it is calm and solid.

| Glass (floats over content) | Solid (is the content) |
|---|---|
| Header, search bar | Cards, tables, lists |
| Sidebar | Forms, inputs |
| Sheets, filter panels | Dialogs, menus, popovers |
| Floating buttons | Primary buttons, badges |

The accent color marks only what is selected or important.

---

## 3. Theme

Merge this into `globals.css`. Replace variables that already exist and keep the rest. Remove any `bg-background` on `body`, or it will hide the glow.

```css
:root {
  --hue: 285; /* the app's accent: change this one number */

  --background: oklch(0.975 0.006 var(--hue));
  --foreground: oklch(0.21 0.015 var(--hue));
  --card: oklch(1 0 0);
  --card-foreground: var(--foreground);
  --popover: oklch(1 0 0);
  --popover-foreground: var(--foreground);
  --primary: oklch(0.48 0.2 var(--hue));
  --primary-foreground: oklch(0.99 0 0);
  --secondary: oklch(0.945 0.012 var(--hue));
  --secondary-foreground: var(--foreground);
  --muted: oklch(0.945 0.012 var(--hue));
  --muted-foreground: oklch(0.48 0.02 var(--hue));
  --accent: oklch(0.93 0.035 var(--hue));
  --accent-foreground: oklch(0.36 0.12 var(--hue));
  --border: oklch(0.905 0.01 var(--hue));
  --input: oklch(0.87 0.012 var(--hue));
  --ring: var(--primary);

  --glass: oklch(1 0 0 / 50%);
  --glass-strong: oklch(1 0 0 / 82%);
  --glass-line: oklch(1 0 0 / 70%);
  --glass-shadow: 0 12px 32px -14px oklch(0.2 0.03 var(--hue) / 35%);
  --glass-blur: blur(18px) saturate(150%);
  --glow: oklch(0.8 0.11 var(--hue) / 40%);
}

.dark {
  --background: oklch(0.17 0.012 var(--hue));
  --foreground: oklch(0.94 0.006 var(--hue));
  --card: oklch(0.22 0.014 var(--hue));
  --popover: oklch(0.24 0.015 var(--hue));
  --primary: oklch(0.76 0.13 var(--hue));
  --primary-foreground: oklch(0.18 0.03 var(--hue));
  --secondary: oklch(0.28 0.016 var(--hue));
  --muted: oklch(0.28 0.016 var(--hue));
  --muted-foreground: oklch(0.72 0.015 var(--hue));
  --accent: oklch(0.32 0.05 var(--hue));
  --accent-foreground: oklch(0.88 0.07 var(--hue));
  --border: oklch(0.31 0.015 var(--hue));
  --input: oklch(0.36 0.018 var(--hue));

  --glass: oklch(0.27 0.02 var(--hue) / 60%);
  --glass-strong: oklch(0.23 0.018 var(--hue) / 88%);
  --glass-line: oklch(1 0 0 / 12%);
  --glass-shadow: 0 14px 36px -14px oklch(0 0 0 / 60%);
  --glow: oklch(0.5 0.13 var(--hue) / 30%);
}

@theme inline {
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;
  --radius-2xl: 24px;
}

@layer base {
  html {
    background: var(--background);
  }
  body {
    background: transparent;
    color: var(--foreground);
  }
  /* Soft glows behind the page. Glass needs color behind it to be visible. */
  body::before {
    content: "";
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background:
      radial-gradient(50rem 40rem at 10% 0%, var(--glow), transparent 70%),
      radial-gradient(45rem 40rem at 95% 90%, var(--glow), transparent 70%);
  }
}

@utility glass {
  background: var(--glass);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-line);
  box-shadow: var(--glass-shadow);
}

/* For glass that holds a lot of text: sheets, drawers, filter panels. */
@utility glass-strong {
  background: var(--glass-strong);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-line);
  box-shadow: var(--glass-shadow);
}

@media (max-width: 767px) {
  :root {
    --glass-blur: blur(12px) saturate(140%);
  }
}

@media (prefers-reduced-transparency: reduce) {
  :root,
  .dark {
    --glass: var(--card);
    --glass-strong: var(--card);
    --glass-line: var(--border);
    --glass-blur: none;
  }
}
```

Starting hues: 20 coral, 75 amber, 155 green, 240 blue, 285 violet, 350 pink.

---

## 4. Corners

| Element | Radius | Class |
|---|---|---|
| Badge | 6px | `rounded-sm` |
| Input, select, tabs | 10px | `rounded-md` |
| Popover, dropdown menu | 14px | `rounded-lg` |
| Card | 18px | `rounded-xl` |
| Sidebar, sheet, dialog | 24px | `rounded-2xl` |
| Button, header, search bar | Pill | `rounded-full` |

Nested corners: inner radius = outer radius minus padding. A 24px panel with 8px padding holds 16px items.

---

## 5. shadcn components

| Component | Classes | Notes |
|---|---|---|
| Header | `glass rounded-full` | 56px tall, 12px from the screen edges |
| Sidebar | `glass rounded-2xl` | Use `variant="floating"`; put the glass on the inner element that has `bg-sidebar` |
| Sheet (right) | `glass-strong rounded-l-2xl` | 320-380px wide |
| Sheet (bottom) | `glass-strong rounded-t-2xl` | Phones only, at most 85% of screen height |
| Dialog | `bg-card rounded-2xl` | Solid, 24px padding |
| Card | `bg-card border rounded-xl` | Solid, 16-20px padding, no heavy shadow |
| Popover, dropdown | `bg-popover border rounded-lg` | Solid |
| Input, select | `rounded-md h-10` | Accent ring on focus |
| Button | `rounded-full h-10 px-4` | One primary button per area |
| Badge | `rounded-sm` | Accent only when it means something |
| Floating button | `glass rounded-full size-12` | Bottom right, 16px from the edges |

Where glass is added, remove the component's own `bg-*`, `border-*` and `shadow-*` classes.

---

## 6. Layout

- **Desktop:** floating header and floating sidebar, both inset 12px. Content is centered, up to 1280px wide.
- **Page order:** title and one-line description, main action, filters, content.
- **List pages:** responsive card grid with 16px gaps.
- **Detail pages:** main content takes two thirds, key facts take one third.
- **Forms:** one column, up to 640px wide, in grouped cards.
- **Phone:** the sidebar becomes a sheet, filters become a bottom sheet, and detail pages become one column. Nothing scrolls sideways at 360px.
- **Spacing:** 4px grid, 24px between sections, 16-20px inside cards.
- Leave enough top padding that the first content clears the floating header.

---

## 7. Type

| Use | Size / line height | Weight |
|---|---|---|
| Page title | 28/36 (24/32 on phones) | 600 |
| Section title | 20/28 | 600 |
| Card title | 16/24 | 500 |
| Body | 14/22 | 400 |
| Button, nav | 14/20 | 500 |
| Caption | 12/16 | 500 |

- Nothing below 11px.
- Use one font family that covers every language in the app.
- For Thai, use at least 1.6 line height in body text so vowel and tone marks do not clip.

---

## 8. States and motion

- **Hover:** a light tint. No scaling or lifting.
- **Selected:** `bg-accent text-accent-foreground`, plus a filled icon in navigation.
- **Focus:** a visible 2px accent ring with a 2px offset.
- **Disabled:** 40% opacity.
- **Loading:** skeleton blocks in `bg-muted`, shaped like the content.
- **Empty:** one icon, a short title and one action.
- **Error:** a short message and a retry button. Never use the accent for errors.
- **Timing:** 150ms for color, 300ms ease-out for panels.
- Respect `prefers-reduced-motion`.

---

## 9. Do not

- Put glass on cards, table rows or other repeated items. It is slow and hard to read.
- Nest glass inside glass.
- Use glass over a flat background with no glow behind it.
- Place `position: fixed` elements inside a glass element. `backdrop-filter` makes them position against the glass instead of the screen, so render them in a portal.
- Use more than one accent color for decoration.

---

## 10. Final check

- [ ] Every page checked at 360px, 768px and 1440px, in light and dark mode
- [ ] Text contrast is at least 4.5:1, including text on glass
- [ ] Touch targets are at least 44px on phones
- [ ] Everything works by keyboard, with visible focus
- [ ] No hardcoded colors or one-off radii left in page files
- [ ] Type check, lint and build pass
- [ ] The app has its own logo, accent and background motif
