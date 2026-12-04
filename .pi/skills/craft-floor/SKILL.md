---
name: craft-floor
description: Establish a minimum standard of interface craftsmanship, visual coherence, accessibility, and implementation quality. Prevent generic AI-generated design patterns.
disable-model-invocation: true
---

# Craft Floor

Adapted from Impeccable:
https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md

Apply this guidance after the design direction is established.

The craft floor defines minimum quality, not the design direction itself. Passing these checks does not guarantee a good product experience.

## Minimum quality requirements

Build these qualities into the interface and assess them together in the rendered result. Project styling and individual taste do not excuse failures here.

- **Accessibility:** Meet applicable contrast requirements. For WCAG AA text contrast, use at least 4.5:1 for ordinary text, including placeholders, and 3:1 for qualifying large text, subject to the standard's exceptions. Check meaningful non-text controls and indicators separately. Verify contrast on actual surfaces, including muted text on tinted backgrounds. Keep keyboard focus visible and controls usable without a mouse.
- **Legibility and structure:** Make the hierarchy clear. Group related elements, separate independent groups, and keep headings with what they introduce. Avoid unintended overflow, overlap, and inaccessible truncation with realistic content and supported layouts.
- **Functional quality:** Make controls work and represent applicable interactive and asynchronous states accurately. Ensure agreed capabilities are present and discoverable.
- **Copy and data:** Use accurate, task-relevant language, explicit actions, and actionable errors where possible. Identify illustrative data honestly.

## Opinionated defaults: refuse shortcuts that add no value

Treat the following patterns as design defects unless there is a specific reason they improve this interface. An exception needs a clear job and a reason a simpler treatment would do it less well. Familiarity with a trend, presence in a template, or the desire to fill space is not enough.

### Page structure

- Repetitive icon-heading-description card grids.
- Nested cards.
- Formulaic oversized metric tiles.
- Decorative section numbering.
- Unnecessary modal interruptions.

Reject eyebrow headings that merely decorate or restate the heading. A short label can earn its place when it introduces distinct context, such as a section category that readers need to orient themselves.

### Visual treatment

- Gradient text.
- Decorative glass and blur.
- Colored side stripes on rounded containers.
- Hard offset shadows outside an intentional neobrutalist design.
- Decorative charts and progress indicators.
- Monospace used to simulate technical sophistication.
- Generic display typography.
- Emoji or Unicode characters substituting for proper icons.
- Geometric clipping that poorly approximates organic imagery.
- Theme selection based solely on product category.

Loaded extremist or supremacist symbols are prohibited as decoration.

### Additional visual defaults

- Use one clear depth cue where possible. Avoid simultaneous prominent borders and shadows; prefer a soft directional shadow to a decorative glow when elevation matters.
- Use the project's shape and size scale. Avoid giving everything pill geometry; use a pill where it makes the role of a small control or compact item clearer.
- Keep prose comfortably scannable; around 65–75 characters per line is a useful starting point for continuous reading, not a limit for tables or narrow screens. Challenge oversized display type and overly tight tracking when they waste space or hurt legibility rather than enforcing universal numeric caps.
- Prefer transitions that explain a change to repeated entrance effects. Do not delay work for decoration.
- Preserve useful browser affordances. Style selection, carets, scrollbars, focus, underlines, and numbers intentionally where the existing treatment causes a real problem; they do not all require customization.
- Avoid artificial sketch-style SVG illustrations, decorative noise, and ornamental grids or stripes without contextual justification.

## Correct the underlying problem

Do not mechanically replace a discouraged pattern with another component.

Determine why the element was introduced and whether its purpose is valid.

For example, replacing an unnecessary card with an unnecessary bordered section does not improve the information architecture.

Before adding visual treatment, determine what it communicates:

- A relationship between elements.
- A meaningful boundary.
- An available interaction.
- A change in state.
- A difference in importance.

If the treatment communicates nothing meaningful and does not contribute to the intended visual identity, reconsider it.

Do not confuse craftsmanship with decorative complexity.

## Maintain visual coherence

Evaluate new interface elements in relation to their surroundings.

Inspect existing components and design tokens before introducing new variants.

Prefer improving shared components when the problem is genuinely shared. Avoid creating local styling exceptions that gradually fragment the application.

Do not introduce broad visual changes outside the agreed scope merely to satisfy a craftsmanship recommendation.

Use the established design system for token and component choices. A justified project convention can depart from an opinionated default, but if it causes a minimum-quality failure, identify the conflict and address it at the appropriate owner instead of hiding it with a local styling exception.

## Verify against real interfaces

Follow `principle-prove-it-works` and use the project's established verification workflow.

Inspect the affected interface with realistic data and relevant viewport sizes.

Use `break-ui` when content variability or layout assumptions require additional investigation.

Use `mobile-native` when mobile interaction behavior is relevant.

Distinguish visual findings confirmed through runtime inspection from problems inferred through source inspection.

If runtime verification is unavailable, use existing screenshots or visual regression fixtures when their relevance and freshness can be established. Report the verification limitation.

## Application

Apply the craft floor during interface implementation and review.

Use the foundational design principles to evaluate whether the design serves the user's task.

Use `operate` for practical guidance on functional product interfaces.

The craft floor is a minimum standard, not a template for how every interface should look.
