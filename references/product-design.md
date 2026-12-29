# Product design

Review the product the way a senior product designer would: does it solve
the user's problem, can people finish their task without help, and does it
feel like one product? Find the mistakes, rank them, and suggest the
smallest fix. This applies on any stack and in any project, with or without
a design file. For a full audit of every screen, delivered as an interactive
report with a proposed redesign, use design-audit.md.

## Find what exists first

Look for a design before you judge one. Then pick the mode that matches.

- **A design exists:** design files or links (Figma or similar), mockups,
  screenshots in the repo or the issue, a design system or token file, a
  style guide. Review the design itself, then check the build against it.
- **No design, but the product is built:** review what users actually get.
  Run the app and look at the screens when you can. Otherwise read the UI
  code: routes and screens, shared components, theme and style files, copy
  and translation files. Write down the design system the code implies
  (colours, type sizes, spacing, components) before judging consistency.
- **Nothing built yet:** the design goes into the plan storyboard: users,
  their main tasks, the screens, the flow between them, and each screen's
  states. Ask before you invent a brand or a visual style.
- **No screen at all** (an API, CLI, library or SDK): the interface is the
  product. Review names, defaults, error messages, help text, docs and
  examples as its design.

Say which mode you used and what you looked at. A finding you saw on a
screen is stronger than one inferred from code, and the report says which.

## What to review

### Problem and flow

- The main task is obvious from the first screen, and takes the fewest
  steps that keep it safe.
- Every flow has an exit: back, cancel, undo. No dead ends, and no screen
  that only makes sense if you arrived from one place.
- Sign-up, onboarding and permission asks come when the user needs them,
  not up front. Each permission ask says why before the system prompt.
- Navigation matches how users think about the domain, not how the code or
  the database is laid out.

### Every state, not just the happy one

Each screen and component handles all of these. Missing states are the most
common design gap, because mockups only show the full, happy screen.

- **Empty:** says what goes here and how to add the first one.
- **Loading:** a skeleton or spinner in place, without layout jumps. Long
  waits show progress.
- **Error:** says what happened and what to do next, in the user's words.
  Never a stack trace, an error code alone, or a blank screen.
- **Partial and edge content:** one item, a thousand items, very long names,
  missing images, zero and negative numbers.
- **Offline and slow network**, where the product runs on phones.
- **Success:** the user can tell the action worked.

### Forms and input

- Labels stay visible; a placeholder is not a label.
- Validate where the user is, with the message next to the field, and keep
  what they typed after an error.
- The right keyboard and autofill for each field (email, phone, number,
  one-time code). Don't ask for what you already know.
- Required and optional fields are clear. Defaults are safe.
- Submit buttons show progress and can't be pressed twice (idempotency.md).

### Feedback and risky actions

- Every action gets a visible response within about 100 ms, even if the
  result takes longer.
- Destructive or costly actions (delete, pay, send to everyone) say exactly
  what will happen, and either ask to confirm or offer undo. Undo is better
  where it's possible.
- Primary and destructive buttons look different, and the primary action is
  not the destructive one.

### Hierarchy and layout

- One clear primary action per screen. The most important content is the
  most prominent.
- Related things sit together; spacing follows a scale, not one-off values.
- Text is readable: body text at least 16 px on the web (about 14–16 on
  mobile), comfortable line length and line height.

### Consistency and the design system

- The same thing looks and behaves the same everywhere: buttons, dates,
  currency, icons, wording.
- Colours, type, spacing and radii come from tokens or a theme, not
  hardcoded values scattered through screens. One-off values are findings.
- A new screen reuses existing components before adding a near-copy.

### Accessibility

Treat these as bugs, not polish: they block real users.

- Text contrast at least 4.5:1 (3:1 for large text and UI parts), in every
  theme.
- Touch targets at least 44×44 pt (iOS) or 48×48 dp (Android and the web).
- Every control has an accessible name; images have alt text or are marked
  decorative.
- Everything works by keyboard, with a visible focus ring and a sensible
  order. Screen readers announce state changes.
- Colour is never the only signal (errors, status, charts).
- Respect reduced motion and the user's text size; layouts don't break at
  200% text.

### Copy

- Words the user uses, not internal names. The same name for the same thing
  everywhere.
- Buttons say what they do ("Save changes", not "OK").
- Errors say what to do next. Short sentences.

### Responsive, language and themes

- Layouts work from a small phone to a wide desktop, in portrait and
  landscape where the platform allows both.
- Right-to-left languages mirror the layout and directional icons, not
  logos or media controls. Text expansion (German, Arabic) doesn't clip.
- Dark mode, if offered, is designed, not inverted: contrast holds and
  nothing disappears.

### Trust

- Prices, fees and what happens next are clear before the user commits.
- No dark patterns: no pre-ticked consent, hidden cancel, fake urgency or
  confirm-shaming.
- Ask only for the personal data the task needs, and say why.

## Report

Use the same shape as the audit (audit.md): number every finding `P1,
P2…`, one table sorted by severity, with:

| Field | What goes in it |
| --- | --- |
| Where | Screen or flow, plus the file and line or the design frame |
| What and why | The problem and who it hurts, in one or two sentences |
| Severity | Critical, High, Medium or Low (below) |
| Evidence | Seen (ran it, or saw the screen or design) or From code |
| Fix | The smallest fix, and whether it changes what users see or do |

**Severity:**

- **Critical:** users can't finish a core task, lose data or money, or are
  shut out (an accessibility blocker on a core flow).
- **High:** many users get stuck, make costly mistakes or need help.
- **Medium:** friction or confusion with a workaround; inconsistency users
  notice.
- **Low:** polish.

Where the build doesn't match the design, say which one is wrong. Sometimes
the build found a problem the design missed.

## Fixing

- Fix only the findings the user approves, by number.
- Smallest change first: a missing state, a label, a contrast token, a
  confirm step. No redesigns, new visual styles or rebrands unless asked.
- Use the existing components and tokens. If a fix needs a new token or
  component, say so and ask.
- Changes to flows, copy the business owns, pricing display or anything
  legal are the user's decision. Propose them; don't apply them.
- Check the fix on screen when you can, in every theme and language the
  product ships. Say what you couldn't check.
