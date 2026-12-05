# Tools by Shift Collab: design language

The shared rules for every free interactive tool on shiftcollab.com/tools. They build on the Shift Collab Design System (colours, type, spacing, marks) and add the patterns specific to tools. Every rule below lives in one shared file (`common.js`), so a new tool picks them up automatically.

## Principles

1. **Private by design.** No network calls, no cookies, no browser storage, no `<form>` elements. The tool runs inside a closed shadow root, so site scripts (HubSpot, analytics) can't read it. Data is gone when the tab closes.
2. **The worksheet, made live.** Each tool follows its PDF's structure and wording, then adds what paper can't do: live charts, sorting, gentle prompts.
3. **Always leave with something.** Every tool ends in a save option: a branded PDF at minimum, plus Copy, a text file or an image where they fit.
4. **One calm column of attention.** One clear task per screen, generous whitespace, no more than one Ivy surface per view.

## Anatomy (top to bottom)

| Part | Rule |
|---|---|
| Frame | Cloud `#E7E6E1` panel, 28px radius, max width 1,080px, padding `clamp(20px, 4.5vw, 52px)` |
| Header | Eyebrow "Tools by Shift Collab" → Cormorant title with **one** italic word (Stone 700) → Poppins lead, max 62ch |
| Mark badge | One hand-drawn brand mark per tool, Ivy on a Peach Light petal shape, top right (moves above the title on phones) |
| Work area | White cards (20px radius, Ivy-tinted soft shadow). Tinted sub-panels use Cloud 30 `#F9F8F6` |
| Action bar | Primary Ivy pill (Save as PDF) → ghost pills (other saves) → quiet text button (Start over, with a confirm step) |
| Footer | Privacy line with shield icon → 9-8-8 / 911 crisis line → source credit |

## Marks in use

| Tool | Mark | Why |
|---|---|---|
| Lifestyle Balance Pie | 64 · eight petal star | Eight petals, eight life areas |
| Thought Record | 3 · eye over horizon | Seeing it from another angle |
| Asking for What You Need | 8 · linked circles | Connection between two people |
| Priority Matrix | 32 · diamond grid | Sorting into a grid |

Pick a new tool's mark from the design system's marks library (100 marks) by meaning, never at random. Don't reuse a mark across tools.

## Components

- **Label:** Poppins Medium 12px, uppercase, 0.14em tracking, Stone 800. For section names, quadrant subtitles and step counters.
- **Numeral:** Cormorant Light 26px, lining figures. For scores, percentages and counts.
- **Chip:** pill toggle, white with a hairline border; Ivy fill with a check icon when selected.
- **Dash list:** prompt questions with a short Peach rule as the bullet (a brand motif).
- **Slider:** Ivy fill track on Stone 200, white thumb with an Ivy ring.
- **Nudge:** gentle coaching text in Sand `#B36E48`, shown only when it applies. Never blocking.
- **Accent rule:** Peach marks "needs attention" (lowest pie area). Ivy marks the focus (the Do first quadrant, the script bubble).

## Voice

Second person, contractions, short sentences, sentence case. Examples in placeholders use everyday, low-stakes situations (work, chores, plans) and never clinical scenarios. No exclamation marks. Crisis wording is plain and always present.

## PDF layout

Ivy header band with the Cormorant title and date → content in hairline boxes → footer stating the page was made privately and naming the source. Prints cleanly on Letter or A4.

## Technical rules

- One `<shift-…>` custom element per tool, with a closed shadow DOM. Every tool's embed is self-contained, and any number can share a page.
- Snippets stay under Webflow's 50,000-character embed limit (currently 22,000 to 32,000).
- Touch targets at least 44px, visible focus rings, `prefers-reduced-motion` respected. No sideways scrolling at 360px.
- Credit the source of any adapted worksheet in the footer and on the PDF.
