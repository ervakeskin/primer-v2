---
name: Triage 0800
colors:
  surface: '#071424'
  surface-dim: '#071424'
  surface-bright: '#2e3a4c'
  surface-container-lowest: '#030e1f'
  surface-container-low: '#101c2d'
  surface-container: '#142031'
  surface-container-high: '#1f2a3c'
  surface-container-highest: '#2a3547'
  on-surface: '#d7e3fb'
  on-surface-variant: '#dec1b1'
  inverse-surface: '#d7e3fb'
  inverse-on-surface: '#253143'
  outline: '#a58b7d'
  outline-variant: '#574236'
  surface-tint: '#ffb689'
  primary: '#ffb689'
  on-primary: '#512300'
  primary-container: '#f07a1a'
  on-primary-container: '#552500'
  inverse-primary: '#984800'
  secondary: '#b5c8e7'
  on-secondary: '#1e314a'
  secondary-container: '#384a64'
  on-secondary-container: '#a7b9d9'
  tertiary: '#7bd0ff'
  on-tertiary: '#00354a'
  tertiary-container: '#00a6df'
  on-tertiary-container: '#00374d'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdbc8'
  primary-fixed-dim: '#ffb689'
  on-primary-fixed: '#311300'
  on-primary-fixed-variant: '#743500'
  secondary-fixed: '#d4e3ff'
  secondary-fixed-dim: '#b5c8e7'
  on-secondary-fixed: '#071c34'
  on-secondary-fixed-variant: '#354862'
  tertiary-fixed: '#c4e7ff'
  tertiary-fixed-dim: '#7bd0ff'
  on-tertiary-fixed: '#001e2c'
  on-tertiary-fixed-variant: '#004c69'
  background: '#071424'
  on-background: '#d7e3fb'
  surface-variant: '#2a3547'
typography:
  headline-xl:
    fontFamily: Epilogue
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Epilogue
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Epilogue
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Epilogue
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.04em
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.06em
  code-inline:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style
The brand personality is high-stakes, analytical, and immersion-driven—capturing the cold, pressurized clarity of a hospital infrastructure crisis at the start of a Monday morning shift. It balances high-velocity incident command mechanics with the human intimacy of on-call triage notes. 

The aesthetic is a hybrid of **Tactical Command Center** and **Field Engineering Notebook**:
- Deep, low-illumination server room navy bases evoke late-night telemetry screens and quiet, flickering terminal racks.
- The handwritten header personality contrasts sharply against utilitarian infrastructure body text, mimicking an engineer's physical logbook scrawled under fluorescent desk lamps while systems fail around them.
- Terminal-inspired telemetry tags, monospaced logs, and glowing orange incident alerts punctuate the interface with high-contrast priority, demanding instant operational focus.

## Colors
The color architecture mirrors a dim-lit hospital server room with targeted hardware indicator lights. 

- **Primary (`#F07A1A`):** The "Severity 1" amber/orange alert accent. Used sparingly for interactive state triggers, critical incident counters, active choice selections, and mission-critical action buttons. Hover and active states elevate to `#FF8F3D`.
- **Secondary (`#1C2F48`):** Elevated slate blue. Forms the primary card backgrounds, modal wrappers, interactive chips, and floating navigation tiers.
- **Tertiary (`#38BDF8`):** Phosphor telemetry blue. Used exclusively for read-only system telemetry, server rack health metrics, and terminal log timestamps.
- **Neutral Base (`#0E1A2B`):** Deep abyssal navy canvas. Sets the dark, low-fatigue backdrop across all primary screens.
- **Container Tiers:** Canvas base sits at `#0E1A2B`, secondary nesting layer sits at `#152438`, and interactive actionable surfaces rest at `#1C2F48`.
- **Content Hierarchy:** Crisp, calm light text (`#E2E8F0`) for all primary reading layers; muted slate (`#94A3B8`) for secondary instructions, disabled metadata, and telemetry labels; subtle line borders use `#243B5A`.

## Typography
The system employs a deliberate typographic tension between human situational logs and rigorous system telemetry:

- **Headlines:** Set in expressive, high-character display lettering to mimic an incident commander’s active whiteboard annotations and rapid shift briefings.
- **Narrative & Body (`Inter`):** Clean, neutral, high-legibility sans-serif optimized for long-form narrative choices, incident descriptions, and diagnosis reading under high-pressure mobile flows.
- **System Labels & Telemetry (`JetBrains Mono`):** Rigorous, fixed-width monospaced formatting reserved for timestamps, error stack traces, server node IDs (`NODE_ICU_04`), packet throughput, and telemetry tags.

## Layout & Spacing
Designed primarily as an edge-to-edge, single-thumb interactive mobile console:

- **Grid Model:** Fluid single-column stack on mobile viewports (bounded to a centered 480px width maximum on wider screens to maintain focused immersion).
- **Rhythm:** Compact 8pt base unit grid. Spacing is intentionally dense inside telemetry and terminal readout clusters (`space-xs` and `space-sm`) to emulate high-density network monitors, while story narrative modules expand into generous `space-lg` gaps for effortless thumb tapping.
- **Safe Zones:** Padded bottom actions reserve 84px to account for dynamic thumb navigation and persistent audio/status HUD panels.

## Elevation & Depth
Depth is created through **tonal stacking** and **subtle terminal edge glows** rather than drop shadows:

- **Tier 0 (Base Canvas):** `#0E1A2B` — Represents the ambient darkness of the server room.
- **Tier 1 (Surface Containers):** `#152438` — Outlined with a 1px border of `#243B5A`. Used for passive narrative panels and past message feeds.
- **Tier 2 (Interactive Modules):** `#1C2F48` — Used for active decision cards and interactive diagnostic nodes. Outlined with `rgba(240, 122, 26, 0.2)` when attention is requested.
- **Tier 3 (Active Alert Overlays):** Modal sheets and active alarms sit atop `#152438` with an orange-tinted ambient halo: `0 8px 32px -4px rgba(240, 122, 26, 0.25)`.
- **Backdrop Treatments:** Modal sheets apply a 12px blur with 80% opacity dark overlay (`rgba(14, 26, 43, 0.85)`).

## Shapes
A roundedness level of `2` provides a polished tactical console feel:
- Interactive story decision cards and narrative logs feature `0.5rem` (8px) corners, balancing the precision of hardware interfaces with modern touch targets.
- Telemetry badges, system status tags, and log snippets maintain compact `0.25rem` (4px) rounded corners to evoke punched-out terminal labels.
- Standout primary action keys utilize soft, fully tactile corners that invite prompt tap interactions during timed crisis scenarios.

## Components

### Action & Decision Buttons
- **Crisis Action (Primary):** Solid `#F07A1A` background with `#0E1A2B` bold text. Elevated micro-transition to `#FF8F3D` upon tap. Includes terminal leading caret (`> EXECUTE DIAGNOSTIC`).
- **Secondary Branch (Option Card):** `#1C2F48` background with 1px border of `#243B5A`. Text in `#E2E8F0`. On touch/focus, the border illuminates to `#F07A1A` with a soft inner tint.
- **Emergency Abort / Escalation:** Ghost button with `#F07A1A` outline and `#F07A1A` label text.

### Telemetry Tags & Chips
- Monospaced, uppercase, pill/block hybrid (`rounded-sm`).
- **Severity 1 Tag:** Background `rgba(240, 122, 26, 0.15)`, text `#F07A1A`, border `1px solid rgba(240, 122, 26, 0.4)`.
- **System Nominal Tag:** Background `rgba(56, 189, 248, 0.1)`, text `#38BDF8`, border `1px solid rgba(56, 189, 248, 0.3)`.

### Story Narrative Cards
- Deep containers (`#152438`) featuring an upper telemetry header row (displaying timestamp e.g., `[08:04:12 EST]` and speaker role e.g., `LEAD_ARCHITECT`).
- Distinct border left accent (3px solid `#F07A1A`) for urgent incoming clinical alerts.

### Interactive Choice Selectors (Radios / Checkboxes)
- Styled as tactical toggle pins. Inactive state: square border in `#243B5A` on `#152438`. Active state: filled `#F07A1A` with an inner dark core.

### Terminal Log Feeds & Input Fields
- Monospaced inputs with blinking box caret (`▌`).
- Inset background (`#0A1320`) with 1px inset border (`#1C2F48`), text rendered in `#E2E8F0` and muted system parameters in `#94A3B8`.