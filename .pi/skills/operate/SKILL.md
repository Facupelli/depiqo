---
name: operate
description: Design and implement functional product interfaces that prioritize operational efficiency, clarity, consistency, appropriate density, and familiar interactions.
disable-model-invocation: true
---

# Operate

Adapted from Impeccable's Operate mode:
https://github.com/pbakaus/impeccable/blob/main/skill/reference/operate.md

Apply this guidance to interfaces where users need to accomplish tasks: dashboards, management screens, tables, forms, settings, and transactional workflows.

The interface should support the user's work rather than compete for their attention.

## Product design direction

Prefer purposeful familiarity over novelty.

An operational interface does not need to demonstrate originality through every component. Users benefit from recognizable controls and established interaction patterns.

Avoid making an interface visually expressive at the expense of operational clarity.

Preserve the application's visual identity while improving the quality of its execution.

## Typography

Use the project's type scale. When defining one for an operational surface, start with a versatile text face and modest steps between roles. Prefer stable, scalable sizes for working text and controls rather than shrinking them as the viewport narrows. Tabular data can use wider and denser arrangements than prose.

Use typographic emphasis to distinguish headings, labels, values, and supporting information.

Keep comparable data visually consistent. Consider tabular numerals when users need to compare numerical values.

Avoid oversized headings that consume valuable working space.

## Color

Default to restrained color usage.

Standardize the visual treatment of interaction states, selections, warnings, errors, and successful outcomes.

Use the project's visual language to distinguish primary actions and interactive states from semantic information such as warnings or success. Keep supporting regions visually quiet. For example, a subtle surface change can separate a toolbar from a working area without competing with the task. In a status-heavy view, give exceptions that need action more emphasis than routine states.

## Layout

Adapt the structure of the interface across viewport sizes rather than scaling its typography.

Prefer arrangements that support the user's activity.

- Tables for comparing structured records.
- Lists for scanning related items.
- Forms for entering and modifying information.
- Detail views for understanding individual records.
- Dashboards for monitoring meaningful operational information.

Do not convert every collection into a card grid.

Use available screen space intentionally. Avoid both excessive whitespace and unnecessary crowding.

Preserve access to important information and actions across supported layouts.

## Components

Reuse established component vocabulary and interaction patterns.

Account for applicable default, hover, focus, active, disabled, pending, and error states.

Match feedback to the scope of the operation. An initial table load can use a skeleton to preserve its layout, but a row action generally needs feedback on that row, not a loading state for the whole table. Preserve compatible content during background refresh.

Ensure overlays are not clipped by their containing elements. Use established overlay primitives that handle positioning, focus, and dismissal correctly.

Do not reinvent standard controls for visual distinction alone.

When adding an action, determine whether an existing component or interaction pattern already supports it.

## Interaction surfaces

Choose the surface based on the context the user needs, the cost of interrupting their work, the consequences of the action, and whether the task needs its own navigation. Use familiar project patterns when they suit the task.

- Use inline interactions when the operation stays understandable in place and the surrounding information is useful. Reveal secondary controls as needed without hiding prerequisites or common actions.
- Use a dialog when a bounded task needs focus or separation from the current workflow and the user can complete it without consulting the obscured view. A small but consequential action can warrant confirmation; a form's size alone does not decide its surface.
- Use a dedicated page or a broader working surface when the task needs substantial space, several steps, or independent navigation.

Avoid hiding frequently needed information behind tooltips, popovers, or secondary actions.

## Motion

Do not introduce decorative animations. Clear and immediate state changes are sufficient for most operational interactions.

When motion helps users understand feedback or a change in context, use the project's established transitions where they fit. Keep them brief, respect reduced-motion preferences, and do not delay access to controls or content for visual choreography.

## Product anti-patterns

Avoid:

- Overdecorated controls without a functional purpose.
- Inconsistent buttons, inputs, and iconography.
- Decorative display typography in functional controls.
- Unfamiliar alternatives to conventional interactions.
- Highly saturated colors on inactive elements.
- Modal dialogs chosen automatically, without a reason to interrupt the task.
- Excessive visual emphasis on ordinary information.
- Decorative containers that add no meaningful structure.

Evaluate these patterns in context. Correct the underlying design problem rather than mechanically replacing individual elements.

## Appropriate product conventions

Functional interfaces benefit from conventions that may appear ordinary on more expressive websites.

Use familiar navigation, system typography, compact tables, dense information panels, and consistent component patterns when they serve the task.

Do not treat familiarity as a design deficiency.

Information density is appropriate when it improves scanning, comparison, or operational efficiency.

## Application

Use the application's established design system and shared UI primitives. Inspect existing implementations before introducing a variant, token, or interaction pattern; fit the design to the project rather than importing a new visual identity.

Apply this guidance during design, implementation, and review.

Use the foundational design principles to resolve questions about user objectives, cognitive complexity, hierarchy, and interaction behavior.

Evaluate implementation quality using `craft-floor`.

Use `break-ui` and `mobile-native` when their specialized concerns are relevant.

Follow `principle-prove-it-works` and the project's established verification workflow.
