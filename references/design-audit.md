# Design audit

A full product design audit of the whole application, delivered as an
interactive HTML report that shows the proposed solutions, not only
describes them. Work as a senior product designer with long experience in
UX research, visual and interaction design, design systems, accessibility
and UX writing.

Use it when the user asks for a complete design audit, a redesign proposal
or a visual design report. For a quick review of a screen, a change or a
product, use product-design.md instead: its checks apply here too.

This pass only reads the application and writes the report. Fixes come
later, and only the ones the user approves.

## 1. Find the skills and tools you have

- List the design-related skills, tools and plugins in your environment, and
  read the instructions of the relevant ones.
- Use what fits: UI/UX, frontend design, accessibility, typography, design
  systems, UX writing, visual analysis. Combine them when needed.
- Say which ones you picked and why. Don't rely on generic design advice.

## 2. Understand the product

Read the whole codebase before judging it. Know:

- What the product is for, and its business goals.
- Who uses it and what they need.
- The core features, the architecture and the navigation structure.
- The design system that exists, written down or implied by the code.
- The user journeys and interaction patterns.
- The languages and platforms it supports.

Don't assume a feature works a certain way without reading its code.

## 3. UI audit

Review every screen, component and visual element.

- **Colours:** primary, secondary, accent and semantic colours; background
  and surface hierarchy; contrast; light and dark consistency; visual
  identity; colours that are unnecessary or inconsistent.
- **Typography:** families, sizes, weights, line heights, letter spacing,
  heading hierarchy, readability, each script the product ships (Arabic and
  Latin, for example), right-to-left and left-to-right.
- **Layout and spacing:** padding, margins, alignment, balance, whitespace,
  grids, responsive layouts, information density, component position.
- **Shapes and radius:** buttons, cards, containers, text fields, dialogs,
  bottom sheets, icon backgrounds, navigation, chips and badges. List the
  inconsistent radius values and propose one radius system.
- **Components:** buttons and their states, inputs, search bars, cards,
  lists and tables, navigation bars, app bars, dialogs, bottom sheets,
  dropdowns, tabs, notifications, loading indicators, skeletons, and the
  empty, error and success states.
- **Icons and assets:** icon style, stroke width and size; illustrations,
  images and brand assets; shadows and elevation; gradients; decoration.

## 4. UX audit

Review the whole experience: first use, onboarding, sign-in, navigation,
feature discoverability, information architecture, user flows, steps per
task, cognitive load, feedback, error prevention and recovery, permission
requests, search and filtering, offline use where it applies, accessibility,
trust and overall usability.

Name the unnecessary steps, the confusing interactions and what can be made
simpler.

## 5. Content audit

Work as a UX writer. Review every text a user can see: titles,
descriptions, button labels, placeholders, error and success messages, empty
states, permission requests, notifications, onboarding, confirmation
dialogs, tooltips, feature descriptions and translations.

It should be clear, concise, human, consistent and tell people what to do.
Avoid robotic, generic or complicated wording. For each text with a problem
give:

- the current text
- the proposed text, in every language the product ships
- the reason

## 6. Screen by screen

Inspect every screen on its own, including secondary screens, settings,
dialogs and edge cases. For each one:

- name and source file
- what it is for
- the current design
- UI, UX, content and accessibility problems
- recommended improvements
- the proposed layout
- priority and expected impact

## 7. Proposed design system

Propose one design system that fits this product, not a set of isolated
visual fixes. Include:

- colour tokens and semantic colours, for light and dark themes
- type scale, spacing scale, radius tokens, elevation and shadow tokens
- icon guidelines
- component variants and interaction states
- animation guidelines
- responsive breakpoints
- accessibility standards
- right-to-left and left-to-right guidelines

## 8. Interaction and motion

Review and propose improvements for screen transitions, micro-interactions,
button feedback, loading animations, gestures, expandable components, state
transitions, and haptics where they fit. Every animation needs a job:
decoration alone is not one.

## 9. Accessibility

Check against WCAG 2.2 AA and the platform's own guidelines: contrast, touch
target sizes, text scaling, screen reader support, semantic labels, focus
order, keyboard navigation where it applies, reduced motion, error
identification, and right-to-left use.

Keep verified issues apart from the ones that need testing on a running
app, and say which is which.

## 10. The report

The main deliverable is an interactive storyboard report in HTML, CSS and
vanilla JavaScript. It works offline, from the file, with no backend and no
outside dependency:

```text
design-audit/
├── index.html
├── styles.css
├── script.js
└── assets/
```

It is separate from the project storyboard (storyboard.md). Leave it
uncommitted until the user says otherwise.

### Sections

1. Executive summary
2. Product overview
3. Overall design score
4. UI audit
5. UX audit
6. Content audit
7. Screen-by-screen analysis
8. Current and proposed designs
9. Interactive application storyboard
10. User journey diagrams
11. Proposed design system
12. Component library
13. Accessibility report
14. Prioritized roadmap
15. Final recommendations

### Show it, don't only write it

Build realistic, high-fidelity mockups in HTML and CSS:

- device frames with the application's real layouts
- before-and-after comparisons
- screens the reader can move between, and clickable journeys
- previews of components, colours, type, spacing and radius
- light and dark, right-to-left and left-to-right
- loading, empty, error and success states

When there are no screenshots, rebuild the current screens accurately from
the code and label them as reconstructed. Proposed screens should look like
a real product ready to ship, not like wireframes. Use made-up data in every
mockup: no secrets and no customer data.

### The report's own design

It has to be good design itself: sidebar navigation, responsive layout,
clean type, consistent spacing, accessible contrast, filters, collapsible
findings, clear hierarchy and side-by-side comparisons. Avoid the generated
look: heavy gradients, glass effects without a reason, everything rounded,
decoration without a purpose.

## 11. Scores

Score each out of 100, with the evidence and the reasoning behind it: visual
design, user experience, consistency, typography, colour, navigation,
content, accessibility, responsiveness, interaction design, localization,
and the product overall.

## 12. Roadmap

Sort every recommendation into one priority:

| Priority | What goes in it |
| --- | --- |
| P0 | Critical usability or accessibility issues |
| P1 | High-impact improvements |
| P2 | Consistency and experience improvements |
| P3 | Optional visual enhancements |

In this audit `P0` to `P3` are priorities, not finding numbers as in
audit.md and product-design.md. Number the recommendations 1, 2, 3… across
the whole roadmap, so the user can approve by number or by priority.

For each recommendation give:

- the problem and the evidence
- the screens and source files it affects
- the proposed solution
- the expected effect on users
- the estimated effort
- acceptance criteria

## 13. Strict rules

- Don't modify the application during the audit.
- Don't change business logic, APIs, databases or architecture.
- Don't remove functionality that exists.
- Don't follow design trends blindly.
- Don't invent features or make claims you can't support.
- Don't redesign a component only because it would look nicer.
- Keep the product's identity while raising its quality.
- Base every recommendation on usability, consistency, accessibility or
  measurable product value.
- Keep what exists clearly apart from what you propose.
- Ask for approval before implementing anything.

## Done means

The user can open the report and explore the current application, understand
its problems, interact with the proposed redesign, read the whole design
system, and decide what to implement. If the report only recommends and
doesn't show, it isn't finished.
