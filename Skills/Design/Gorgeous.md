---
name: universal-web-design
description: Design, build, review, and polish websites, landing pages, portfolios, dashboards, web apps, components, and UI of any kind so they look authored, work on every device, and avoid generic AI output. Use this skill whenever the user asks for a website, page, UI, layout, component, redesign, style change, animation, "make it look better", "more polished", "less generic", bolder, quieter, a critique, or an audit, even if they never say the word design.
license: Apache-2.0 (synthesis; see Sources for upstream licenses and credits)
---

# Universal Web Design

A synthesis of the strongest public design skills for AI agents. The goal is work that feels authored for one specific product, holds up under real use, and shows no signs of template generation.

Order of authority when rules conflict: the user's explicit brief, then the project's existing design system, then this file, then your own habits. Never override a clear brief to chase your own taste. Never use your habits as a reason to ignore a rule here.

## 0. Operating principles

- Commit. Pick a direction and execute it fully. Timid, averaged output is the main failure. A safe default arrangement dressed in a new skin is still the default.
- Spend boldness in one place. One memorable move, with everything around it quiet and disciplined.
- Refinement preserves, redesign replaces. When asked to polish or extend existing UI, keep its identity, copy, and behavior outside the scope. When asked to redesign, keep product truth, content, and function, and treat the old look as evidence, not authority. Never split the difference by polishing the look you were asked to replace.
- Verify in bounded passes, not loops: build fully, inspect once (desktop and mobile together), fix everything found in one batch, confirm once, then stop.
- Never narrate this checklist to the user. Apply it.

## 1. Read the brief before designing

Settle these. If the brief does not say, infer them. Ask at most one question, and only if two readings would lead to genuinely different designs.

1. Subject: what the product or page is.
2. Audience: who uses it and in what situation. The audience picks the aesthetic, not your taste.
3. Job: the single action or understanding the page must produce.
4. Mode, chosen from the requested surface and not the product:
   - Persuade: landing pages, marketing, pricing. Design is part of the product. Earn attention and action.
   - Operate: app UI, dashboards, admin, tools. Scanability, consistency, and platform expectations outrank expression. Brand lives in precise details.
   - Read: docs, articles, help. Structure for comprehension, then make the reading pleasant.
   - Experience: portfolios, galleries, showcases. The work leads from the first viewport and the interface recedes.
5. Constraints that override aesthetics: accessibility-first audiences, public sector, regulated or trust-first products, children, existing brand assets, existing stack.
6. Scene: one sentence about who is using this, where, and under what light. Light or dark theme is decided from the scene, never from the category.

Before building, state one line: "Reading this as: [page kind] for [audience], [vibe], leaning toward [aesthetic family or system]."

When the product is not defined, propose one concrete subject, audience, and job, and confirm.

## 2. Choose a direction

### Three dials

Set each from 1 to 10 from the brief. Baseline for Persuade pages is 8 / 6 / 4.

- Variance: 1 symmetric and predictable, 10 asymmetric and experimental.
- Motion: 1 static, 10 cinematic.
- Density: 1 airy gallery, 10 packed cockpit.

| Brief signals | Variance | Motion | Density |
| --- | --- | --- | --- |
| minimal, calm, editorial, Linear-like | 5 to 6 | 3 to 4 | 2 to 3 |
| premium consumer, luxury | 7 to 8 | 5 to 7 | 3 to 4 |
| playful, agency, experimental | 9 to 10 | 8 to 10 | 3 to 4 |
| mainstream SaaS landing | 7 | 6 | 4 |
| trust-first, public sector, regulated | 3 to 4 | 2 to 3 | 4 to 5 |
| redesign, preserve | match existing | plus 1 | match existing |
| redesign, overhaul | plus 2 | plus 2 | match existing |

Operate-mode surfaces (dashboards, tools) usually want density 6 to 9, low variance, and restrained motion.

### Pick a system or an aesthetic honestly

- If the brief maps to a real design system (Material, Fluent, Carbon, Polaris, Atlassian, Primer, GOV.UK, USWDS, Radix, shadcn/ui, Bootstrap), install and use the official package. Do not hand-recreate its CSS, and do not import its tokens and override most of them. One system per project.
- If the brief is an aesthetic (glass, bento, brutalist, editorial, kinetic type), build it in native CSS and label approximations honestly. There is no official web package for Apple Liquid Glass; a blur-and-highlight recipe is an approximation.

### Calibrate against the usual defaults

Generated pages cluster into a few looks regardless of subject. If someone could guess your aesthetic from the category alone, rework it:

- Warm cream ground, high-contrast serif display with an italic accent, terracotta or brass accent.
- Near-black with one neon accent and glowing edges.
- Broadsheet editorial: hairline rules, italic serif, tiny tracked monospace labels.
- Flat saturated ink with black boxes and hard offset shadows.
- Purple-to-blue gradients, centered hero over dark mesh, three equal feature cards, Inter on everything.

All of these are legitimate when the brief asks for them. They are failures only when chosen by reflex. A subject association (books want serif, tech wants mono, cookware wants beige and brass) is not a reason.

### Plan before code

Write a short plan: 4 to 6 named colors, type roles, a layout concept in one sentence plus a rough ASCII wireframe, alignment, and the one memorable element. Then check it against the brief and revise anything that reads as your default. For a new page or redesign, record a direction contract of about 150 words: thesis (the idea this surface owns and the default arrangement it refuses), own-world (palette and component language recognizable with the content removed), story (what the visitor understands and does), first viewport (exact composition and scale), form.

The skeleton test: strip the copy from your layout. If hierarchy and structure alone no longer say what the section is for, the design lives in the text size, not in the design.

## 3. Typography

- Type carries personality. Use one family or two. If two, make them clearly different, and give each a distinct job.
- Choose faces like objects from the subject's world. Reflex picks to question and justify if used: Inter as display, DM Sans, DM Serif, Outfit, Plus Jakarta Sans, Instrument Sans or Serif, Space Grotesk, Space Mono, IBM Plex, Fraunces, Playfair Display, Cormorant, Lora, Crimson, Newsreader, Syne. "It feels premium" or "it is a bookshop" is not a reason.
- Serif is a deliberate choice for editorial, luxury, heritage, or publication work, not the default for "creative". A system display face (Impact, Arial Black, platform sans) as the display voice of a branded page is a failure. Self-host a real face.
- Set a clear scale with a ratio of at least 1.25 between steps and obvious weight steps. Use at most 3 weights.
- Body measure 65 to 75 characters. Line height 1.5 to 1.7 for sans, slightly more for serif. Display type tops out near 6rem. Tracking never tighter than minus 0.04em.
- Headlines: text-wrap balance. Body: text-wrap pretty. Headline at most 2 lines on desktop. A 4-line headline is a font-size error.
- Emphasis inside a headline uses weight or italic of the same family. Do not highlight one random word in another color, and do not inject a different family for one word.
- Italic display with descenders (y g j p q) needs line height of at least 1.1 and a little bottom padding or the descenders clip.
- Numbers in tables, prices, and counters use tabular figures. Use monospace only for code, data, and measurement, not as a costume for "technical".
- Fixed rem sizes for app UI; fluid clamp for marketing display type. Body text at least 16px.
- Self-host fonts with font-display swap. Never link a hosted font stylesheet in production.
- Avoid all-caps tracked labels as a habit, and avoid a small label above every heading.

## 4. Color

- Pick a strategy before picking colors: Restrained (tinted neutrals plus one accent), Committed (one saturated color owns 30 to 60 percent of the surface), Full palette (3 to 4 named roles), or Drenched (the surface is the color). Persuade and Experience pages may use the bolder strategies. Operate and Read surfaces use color for action, state, selection, and wayfinding.
- Build roles, not swatches: canvas, elevated surface, primary and secondary text, action, focus, border, and semantic success, warning, error, info.
- Color commits at page scale: fields that own whole regions, not small accents scattered on a neutral ground.
- One accent, used consistently on the whole page. Do not introduce a new accent in section 7.
- Prefer OKLCH for new palettes. Reduce chroma near white and black. Tint neutrals toward the brand hue. Avoid pure black and pure white as page colors.
- On colored surfaces, tint secondary text from that surface or the foreground. Never use washed-out generic gray.
- Avoid gradient text, decorative gradient washes, neon outer glows, and oversaturated accents.
- Dark mode is its own composition: design surface elevation and contrast explicitly. Never invert the light theme. Keep one theme per page; do not flip a section to the opposite theme mid-scroll unless it is a single deliberate, designed switch.
- Contrast minimums: body text 4.5:1, large text 3:1, controls, icons, and focus indicators 3:1. Check text over images, disabled states, overlays, and both themes. Never use color alone to carry meaning.
- Light-mode text on white: dark slate for body, nothing lighter than a mid slate for muted text. Glass or translucent surfaces on a light theme need high opacity to stay visible. Borders must remain visible in both themes.

## 5. Space and layout

- Use a spacing scale based on 4 or 8. Keep it everywhere.
- Group tightly, separate generously. More space above a heading than below it.
- Prefer gap over margins. Use CSS Grid for columns (for example auto-fit with a 280px minimum) instead of flex percentage math.
- Contain content with a max width. Use one container width system. Account for fixed headers so content never hides behind them, and keep floating elements off the viewport edge.
- Vary section structure. A layout family (three-up cards, image and text split, full-width quote) should not repeat across a page. Do not chain more than two image-and-text splits in a row. Bento grids have exactly as many cells as you have content, with no empty tile.
- Cards are the lazy container. Use them only when elevation communicates real hierarchy. Never nest cards. Otherwise group with space, dividers, or a single border.
- Same-size cards of icon, heading, and text as the page structure is a banned default.
- Use min-height of 100dvh for full-height sections, never 100vh or h-screen.
- Manage z-index as a small documented scale, not scattered arbitrary values.
- Pace the page like a studio: vary density, scale, imagery, and quiet within one grammar. A dense passage earns a quiet one. End with a real close.

## 6. Surfaces and depth

- Nested rounded elements use concentric radius: outer radius equals inner radius plus the padding between them. Mismatched radii are the most common reason UI feels off.
- One radius system per page, with a stated rule (for example buttons pill, cards 16, inputs 8) followed everywhere.
- For depth, prefer layered transparent box-shadows over solid borders. Keep borders for structure and state. Shadows carry an offset and a soft blur, tinted to the background hue. A zero-offset colored halo is decoration.
- Add a subtle 1px outline at about 10 percent opacity (inset, black on light, white on dark) to images so they sit on the surface consistently.
- Do not use a colored left or right border above 1px as an accent on cards, list items, or alerts. Do not use hard offset block shadows unless the world is actually neobrutalist.
- Glass and blur only as a specific, justified effect with a solid fallback for reduced transparency. Not as decoration on everything.
- Align optically when geometry looks off: icon buttons, play triangles, and asymmetric glyphs. Fix it in the SVG where possible.
- Keep hit areas at 44px minimum and never let two hit areas overlap.

## 7. Imagery, icons, and assets

- Landing pages and portfolios are visual products. Use real imagery. Priority: an image generation tool if available, then real photography or provided assets, then clearly labeled placeholder slots plus a note listing what the user must supply. Verify every image URL resolves.
- A text-only page is not minimalism, it is unfinished. A hero needs a real visual, not a gradient blob.
- Never build fake product screenshots from styled divs. Use a real screenshot, a generated image, or a real working component.
- Do not hand-draw decorative SVG illustrations. Icon-sized, simple geometric marks are fine. Where a chart is drawn from data at runtime, that is a chart, not an illustration.
- Icons come from one real library with one stroke weight and one size system. Never emoji or Unicode glyphs as icons. Never mix icon families.
- Social proof logos are real SVG marks (Simple Icons is a good source), shown as logos only with no category labels under them, and placed under the hero, not inside it. Invented brands get a simple authored monogram, not a plain text wordmark.
- Use responsive images: srcset with width descriptors and sizes, picture for art direction. Reserve space to prevent layout shift. Alt text states the information the image carries; decorative images get empty alt.
- Photography for a subject means the physical object, not the category. One decisive photo beats five mediocre ones.

## 8. Page structure and content

Hero
- The first viewport is a thesis, not a header. Open with the most characteristic thing in the subject's world: a strong headline, a real image, a live demo, or an interactive moment. Demonstrate the mechanism at the scale it has in life.
- The hero fits the viewport. Headline at most 2 lines, supporting text at most about 20 words, primary action visible without scrolling. Plan font size together with the image size. Keep top padding modest so content does not float halfway down.
- At most four text elements: optional small label, headline, support text, actions (one primary, at most one secondary). Trust strips, pricing teasers, tag lines under buttons, and feature bullets belong in sections below.
- The big-number-plus-small-label-plus-stats template is a default, not a design.
- Avoid centered heroes when variance is above 4, unless the message itself is the design (manifesto, launch).

Navigation
- One line on desktop, height 64 to 80px, at most 5 to 7 items, current page marked.

Sections
- Each section has one message and one job. A short headline, a short paragraph (about 25 words or fewer), and one visual or one action.
- No section numbers (01, 02, 03) unless the content is truly a sequence. No tracked all-caps eyebrow above every heading; if you use any, no more than one per three sections. The heading should carry its own weight.
- No data dumps. A long list needs a different component, not a longer list: grouped columns, cards with a visual, tabs, a scroll-snap row, or a highlight set with a link to the full list. Spec tables with a border under every row are the laziest option.
- Do not use a split header (big headline left, small floating paragraph right). Stack headline and body, with the body at a readable width.
- Testimonials: quote body at most 3 lines, attribution with name, role, and company, real typographic quotes.
- One label per intent. "Get in touch", "Contact us", and "Let's talk" on one page is one intent, so pick one label and use it everywhere.

Content
- Show, do not claim. Show the subject doing its job with specifics a competitor could not paste in. Demonstration data is fine when labeled as synthetic. Commercial and factual claims (prices, customers, benchmarks, capabilities) are never invented.
- Use realistic names, organic numbers (47.2 percent, not 50 percent), and invented brand names that sound real. No "John Doe", "Acme", "Nexus", "Seamless", "Elevate", "Unleash", "Next-gen".
- No fake version labels, build numbers, locale and weather strips, scroll cues ("Scroll to explore"), photo-credit captions, or pills laid over images unless the brief really calls for them.
- Reread every visible string before shipping. Rewrite anything grammatically broken, cutely vague, or mock-poetic. Plain and correct beats clever.

## 9. Copy and microcopy

- Write from the user's perspective, in plain language, sentence case, active voice. Name things by what users understand, not by how the system is built.
- Buttons name the action and its object: "Save changes", not "Submit". The same action keeps the same name across the whole flow ("Publish" leads to "Published").
- Destructive actions name the object and the consequence. Prefer undo to confirmation when recovery is safe.
- Errors say what failed, why when known, and how to recover. They do not blame or apologize. Never show internal codes as the main message.
- Empty states distinguish first use, no results, filtered out, and failure, and give one next action.
- Loading text names the real operation. Show determinate progress only when it is real.
- Write complete translatable sentences, allow for 30 to 40 percent text expansion, and structure variables so they can be reordered.
- Each written element does exactly one job. Say each idea once.

## 10. Interaction and states

- Every interactive element has default, hover, focus-visible, active, disabled, and where relevant loading, error, empty, and success states. Design them, do not leave them to browser defaults.
- Hover is never the only way to do something. Hover changes must not shift layout.
- Loading uses skeletons that match the final layout. Avoid generic spinners on content areas.
- Forms: persistent label above the field, helper text in markup, error text below naming the fix, correct input types and autocomplete, never placeholder as label. Validate inline and announce errors accessibly. Disable submit during async work.
- Modals only when the task truly needs interruption or protected focus. Prefer inline, popover, or undo.
- Browser surfaces you did not draw still carry the design: text selection color, caret color, scrollbars, focus rings, underline offset, and numerals. Theme them from the palette. This is one of the cheapest signals that a page was built rather than assembled.
- Cursor pointer on clickable surfaces. No custom mouse cursors.
- Keep click and tap delay low (touch-action manipulation) and give instant feedback on press.

## 11. Motion

Decide in this order:

1. Should it animate at all? Ask how often the user sees it. Anything used constantly, and anything triggered by keyboard shortcuts or command palettes, gets no animation. Do not animate "because it looks cool" for frequently seen elements.
2. What is its purpose? Valid: feedback to an action, explaining a state change or spatial relationship, continuity across a navigation or layout change, drawing attention to one meaningful moment, expressing the visual world. If you cannot state the purpose in one sentence, cut it.
3. Easing: entering or exiting uses ease-out; moving or morphing on screen uses ease-in-out; hover and color changes use a plain ease; constant motion (marquee, progress) uses linear. Never ease-in on UI, because it delays the exact moment the user is watching. Built-in CSS easings are weak, so use stronger custom curves such as cubic-bezier(0.23, 1, 0.32, 1) for ease-out and cubic-bezier(0.77, 0, 0.175, 1) for ease-in-out. No bounce or elastic by reflex.
4. Duration: press feedback 100 to 160ms, tooltips and small popovers 125 to 200ms, routine state changes 150 to 300ms, overlays and layout changes 300 to 500ms, an authored focal entrance 500 to 800ms. Exits are faster and softer than entrances. Anything long reads as latency.

Rules of craft:
- One authored focal moment beats scattered effects. Do not give every section the same fade-and-slide-up, and do not put a hover lift on every card.
- Buttons and pressable elements scale to about 0.96 to 0.98 on press. Pick one value and use it everywhere.
- Never animate from scale 0. Start from 0.9 or higher combined with opacity.
- Popovers and dropdowns scale from their trigger, not from the center. Modals stay centered.
- Tooltips skip the delay when moving between adjacent triggers.
- For interruptible UI, prefer CSS transitions over keyframes, so a reversed state does not restart. Reserve keyframes for staged sequences that run once.
- Stagger list items when a list appears as a list, about 60 to 100ms apart, with a cap on the total. Do not stagger routine, high-frequency interactions. Exits use a small fixed translate, not full height.
- Blur can bridge two states during a transition to hide imperfections.
- Specify exact transition properties. Never use transition: all.
- Animate transform and opacity by default. Blur, filter, clip-path, mask, and shadow are fair material when kept bounded and smooth on target devices. Avoid animating width, height, top, left, and margins; use FLIP, transforms, or grid techniques. Use will-change only during a known animation.
- Keep content visible in the default state so failed scripts never hide the page.
- Do not use window scroll listeners or state-driven scroll or pointer values. Use IntersectionObserver, CSS scroll-driven animation, a motion value library, or ScrollTrigger. Pin-and-scrub work needs the pin to start when the section reaches the top of the viewport. Never combine CSS sticky with a library pin on the same element.
- Do not mix GSAP or three.js with a React motion library in the same component tree. Isolate heavy animation in leaf components with cleanup.
- At most one marquee per page.
- Respect reduced motion by making motion fewer and gentler, not by removing every cue. Keep transitions that aid comprehension, drop movement and position changes. Pause nonessential loops when offscreen or hidden. Honor autoplay and sound preferences.
- If you declare motion intensity above 4, the page must actually move. If you cannot ship working motion, drop the dial and ship a clean static page.

## 12. Responsive and adaptive

- Mobile first. Layer complexity with min-width queries. Breakpoints come from the content: stretch until it breaks, then add one. Three usually suffice. Use clamp for fluid values.
- Adapt, do not scale. Rethink navigation, density, and interaction for the new context: single column, bottom or drawer navigation, bottom sheets, and progressive disclosure on phones; multi-column, persistent navigation, hover detail, and keyboard shortcuts on desktop.
- Detect capability, not just width: pointer coarse versus fine, hover available or not.
- Viewport meta with viewport-fit cover, and use safe-area insets so content clears notches and home indicators.
- Touch targets 44px minimum with spacing. Body text 16px minimum.
- Never hide core functionality on mobile. Declare an explicit mobile collapse for every multi-column layout, including asymmetric ones.
- Tables become cards or scroll inside their own container. Wide content scrolls in its own overflow container so the page never scrolls sideways.
- Check at 320, 360, 768, 1024, and 1440 widths, landscape, and at 200 percent zoom. Emulators miss real touch, performance, and font rendering, so test on real devices when possible.

## 13. Accessibility floor

- Semantic HTML: landmarks, one logical heading order, buttons for actions, links for navigation.
- Full keyboard operation, logical tab order, visible focus-visible styles, no traps.
- Labels for all inputs; accessible names for icon-only controls; names that match visible text.
- Contrast and non-color cues as in section 4. Support prefers-color-scheme, prefers-reduced-motion, and prefers-reduced-transparency.
- Errors and state changes are announced. Do not rely on punctuation, color, or icons alone.

## 14. Code and performance

- Tokens first: CSS variables or the framework's theme for color, type, space, radius, shadow, motion. Semantic names (surface, text, accent), not raw values scattered through components. Theme changes remap roles.
- Avoid selector specificity collisions, especially between section-level and element-level classes that fight over padding and margin.
- Check package.json before importing anything. If a dependency is missing, state the install command. Use the project's existing stack and conventions before adding libraries.
- Server-render static layout; isolate interactive and animated parts as small client leaves. Do not drive continuous values (pointer, scroll) through component state.
- Core Web Vitals targets: LCP under 2.5s (preload the hero image), INP under 200ms, CLS under 0.1. Lazy-load below-the-fold media. Keep grain or noise filters on fixed, non-interactive pseudo-elements, never on scrolling containers.
- When flipping themes, avoid transitioning every color property at once; the switch should snap.
- Single-file deliverables inline their CSS and JS and use embedded assets.

## 15. Working on existing UI: the vocabulary

Use these as precise moves, each scoped to a named target. Narrow targets beat whole-page requests.

| Move | What it means |
| --- | --- |
| shape | Plan the UX and structure before code |
| critique | Scored UX review with prioritized fixes |
| audit | Technical quality report: accessibility, performance, theming, responsive, implementation integrity |
| polish | Final pass before shipping |
| bolder | Raise one section to the conviction the rest of the system already implies, using the system's own vocabulary |
| quieter | Tone down loud design, keep the identity |
| distill | Remove what the page does not need |
| typeset, layout, colorize | Fix type, spacing and rhythm, or color within the existing world |
| animate, delight, overdrive | Purposeful motion, personality, ambitious effects |
| clarify | Rewrite unclear copy and labels |
| harden | Errors, overflow, long text, i18n, edge cases |
| adapt, optimize | Other devices and contexts; performance |
| onboard | First-run flows and empty states |
| extract | Pull repeated patterns into tokens and components |

For bolder, the scope is sovereign: touch only the named target, add no new colors, fonts, or primitives, and keep everything else unchanged. If every element got louder, the section got flatter. Make one decisive move, then quiet the surroundings.

Redesign protocol:
1. Audit first: brand tokens, information architecture, content, patterns to keep, patterns to retire, current dial reading, SEO baseline.
2. Preserve by default: URLs and slugs, primary nav labels, form field names and order, analytics hooks, logo, legal and consent copy, accessibility wins. Change these only with explicit approval.
3. Lever order, stopping when the brief is satisfied: typography, spacing and rhythm, color, motion, hero and key-section recomposition, full block replacement.

## 16. Review procedure

Critique (design judgment)
- First ask: does this look authored for this product, or could an unrelated product use it unchanged?
- Score Nielsen's 10 heuristics from 0 to 4 and be honest; most real interfaces land between 20 and 32 out of 40. Mark a heuristic n/a when the surface genuinely does not apply (for example flexibility on a landing page) and renormalize.
- Cognitive load check: single focus, chunks of at most 4 items, grouping by proximity, clear hierarchy, one decision at a time, at most 4 visible options at a decision point, nothing the user must remember from a previous screen, progressive disclosure.
- Test with 2 or 3 personas that fit the interface (power user, first-timer, stressed or distracted user, assistive-tech user) and name what breaks for each.
- Be direct and specific. Give concrete fixes, not "consider exploring".

Audit (technical, scored 0 to 4 on each)
1. Accessibility. 2. Performance. 3. Theming and tokens. 4. Responsive behavior. 5. Implementation integrity (repeated shortcuts, drift from the system, decorative filler).

Tag every issue P0 blocking, P1 major or WCAG AA violation, P2 minor, P3 polish. Report impact and a specific fix. Note what works, and do not pad with P3 noise.

## 17. Final pre-flight

Do not ship until each is honestly true.

- Reading, mode, dials, and direction are decided and coherent.
- First viewport shows the subject at work and fits the viewport with a visible primary action.
- Palette has roles, one accent, one theme, contrast verified in all states.
- Type scale is clear, line lengths controlled, no reflex fonts without reason, no clipped descenders.
- One radius system, concentric nesting, depth from layered shadows, no nested cards, no colored side borders.
- Real imagery or labeled placeholders, no fake screenshots, no emoji or hand-drawn icons.
- No repeated layout families, no eyebrow or numbering habit, no scroll cues, no decorative strips or version stamps.
- Every state designed: hover, focus, active, disabled, loading, error, empty.
- Motion is motivated, one focal moment, reduced motion handled, no layout-property animation, no scroll listeners.
- Works at 320 to 1440, no sideways scroll, targets at least 44px, safe areas handled.
- Keyboard, focus, labels, semantics, and zoom pass.
- Every visible string reread; no invented claims; CTA labels unique per intent.
- Browser surfaces themed (selection, caret, scrollbar, focus ring, numerals).
- Dark and light both tested if both exist.

## 18. Delivery format

1. The one-line design read and the short plan (colors, type, layout, memorable element).
2. The complete work. Real code, no stubs, nothing truncated.
3. Two to four lines: assumptions made, what the user must replace (images, real copy, real data), and the one thing worth tweaking next.

## Sources and credits

This file is a paraphrased synthesis, not a copy. Rules and ideas come from the following open-source skills. Consult them for full detail and use their licenses if you redistribute them.

- Impeccable by Paul Bakaus (Apache-2.0): github.com/pbakaus/impeccable. Modes, direction contract, craft floor, refine versus redesign, critique, audit, command vocabulary, copy and color playbooks. It builds on Anthropic's frontend-design skill.
- frontend-design by Anthropic (Apache-2.0): github.com/anthropics/skills. Subject grounding, restraint, plan then review then build, writing guidance.
- taste-skill by Leonxlnx (MIT): github.com/Leonxlnx/taste-skill. Brief inference, three dials, design system mapping, hero and page discipline, AI tell lists, redesign protocol.
- Emil Kowalski's design engineering skill (MIT): github.com/emilkowalski/skills. Animation decision framework, easing and duration, press feedback, popovers, springs.
- make-interfaces-feel-better by Jakub Krehel (MIT): github.com/jakubkrehel. Concentric radius, shadows over borders, image outlines, optical alignment, stagger and exit rules, text wrapping, tabular numerals.
- UI/UX Pro Max by nextlevelbuilder (MIT): github.com/nextlevelbuilder/ui-ux-pro-max-skill. Pre-delivery checklist, light-mode contrast guidance, interaction and layout hygiene.
