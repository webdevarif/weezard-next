# Weezard Design System Direction

source: extracted-from-code

## Character

Weezard pairs deep editorial `navy` (`212 78% 19%`) and crisp `blue` (`224 66% 52%`) with clean white surfaces, subtle `border` hairlines, and `secondary` (`214 12% 33%`) slate text. Headings use `DM Sans` (`font-dm-sans`) and body or interface copy uses `Manrope` (`font-manrope`).

## Composition and Component Patterns

- High contrast light surfaces (`bg-background` / `bg-white`) with structured cards (`rounded-xl`, `border`, soft elevation).
- Clear visual hierarchy using `text-navy` headings, `text-secondary` supporting copy, and `bg-blue` / `bg-navy` primary actions.
- Responsive layouts that adapt cleanly between desktop (`1024px` / `1280px` / `1440px`) and mobile (`< 768px`) viewports.

## Build Mandate

- Use the existing Tailwind tokens (`navy`, `blue`, `purple`, `yellow`, `secondary`, `border`, `background`, `foreground`, `font-dm-sans`, `font-manrope`) rather than inventing ad hoc palettes.
- Every admin screen must ship as a complete, intentional surface with clear loading, empty, and error states, semantic HTML, and full keyboard and screen reader accessibility.

## Token Sources

- CSS variables and typography scale: `src/app/globals.css`
- Tailwind theme mapping: `tailwind.config.ts`
