# Design

## Theme
Dark product UI for a self-custodial wallet. Near-black surfaces, cobalt primary actions, frost-cyan accent for network/status. Typography-led hierarchy; color used for state, not decoration.

## Color palette (OKLCH)

| Role | Token | Value |
|------|-------|-------|
| Background | `--background` | `oklch(0.08 0 0)` |
| Surface | `--card` | `oklch(0.12 0.008 230)` |
| Ink | `--foreground` | `oklch(0.95 0.005 230)` |
| Primary | `--primary` | `oklch(0.55 0.105 230)` |
| Primary foreground | `--primary-foreground` | `oklch(0.98 0 0)` |
| Accent | `--accent` | `oklch(0.78 0.08 200)` |
| Muted text | `--muted-foreground` | `oklch(0.68 0.02 230)` |
| Border | `--border` | `oklch(0.22 0.01 230)` |

## Typography
- Family: Geist Sans (UI), Geist Mono (addresses, hashes)
- Scale: fixed rem steps — 0.875 / 1 / 1.125 / 1.5 / 2rem
- Headings: `text-wrap: balance` on h1–h2

## Layout
- Max content width: 32rem (512px) — wallet column
- Spacing scale: 4 / 6 / 8 / 12 / 16 / 24
- Single primary column; no nested card stacks

## Motion
- Transitions: 180ms ease-out
- Reduced motion: disable spin/transform animations

## Components
- shadcn/ui primitives with project tokens
- Primary button = send / create actions
- Outline = secondary actions (copy, explorer)
- Ghost = tertiary (reveal seed)
