---
name: shape
description: Resolve non-trivial product interface decisions by understanding user tasks, evaluating alternative interaction structures, and establishing a design direction before implementation.
disable-model-invocation: true
---

# Shape

Determine what interface should be built and how it should work before implementation.

Shape is concerned with the user's experience: workflows, information architecture, interaction structure, hierarchy, and meaningful application states.

Keep software architecture decisions separate. Use the workflow's architecture guidance, such as `architect` when available.

## 1. Establish the context

Understand the requested feature or interface change.

Reuse established requirements, investigation findings, and product knowledge.

Inspect the relevant existing interface, application design guidelines, shared components, and established interaction patterns.

Determine:

- Who uses the interface and under which circumstances.
- What they need to understand, decide, or accomplish.
- What information and actions they need.
- What constitutes a successful outcome.
- Which requirements, constraints, and existing behaviors must be preserved.

Do not repeat questions that have already been answered.

Resolve material ambiguities before proceeding. Ask only questions whose answers could meaningfully change the design.

Do not ask the user to make implementation or visual styling decisions that can be resolved through established conventions.

## 2. Apply design principles

Read the complete relevant principle skills before making design decisions.

- `principle-design-for-the-task`: user objectives, workflow structure, and contextual relevance.
- `principle-reduce-cognitive-complexity`: decisions, navigation, disclosure, and memory demands.
- `principle-communicate-through-hierarchy`: information priorities, grouping, density, and action hierarchy.
- `principle-make-interactions-predictable`: consistency, application states, feedback, error prevention, and recovery.

Use these principles to evaluate concrete design decisions rather than merely listing them.

## 3. Resolve the design direction

Determine the appropriate amount of design exploration.

### Extend an existing interface

Inherit its established visual identity, structure, and interaction conventions.

Determine how the requested capability fits into the existing experience.

Avoid redesigning the surrounding interface unless its current structure prevents a coherent solution.

### Design a new or substantially changed interface

Consider at least two materially different approaches when the interaction structure remains open.

Explore differences in:

- Screen and navigation boundaries.
- Information organization and hierarchy.
- Interaction flows and available actions.
- Presentation of domain states.
- Information density and progressive disclosure.

Do not treat cosmetic variations as distinct design alternatives.

Compare alternatives using the relevant design principles, user tasks, domain constraints, and established application conventions.

Recommend the approach that best serves the user's objective with the least unnecessary complexity.

Explain the meaningful trade-offs and why the alternatives were not selected.

Do not invent a new visual identity unless explicitly requested.

## 4. Resolve interaction behavior

Define the behavior necessary to implement the selected direction coherently.

Consider applicable:

- Entry points and navigation.
- Primary and secondary information.
- Available actions and their consequences.
- Permissions and domain constraints.
- Loading, empty, error, success, and pending states.
- Realistic content and data ranges.
- Responsive behavior and input methods.
- Recovery paths and preservation of working context.

Communicate domain states accurately. Do not imply facts that the system cannot establish.

Flag API contract, state ownership, authorization, or domain behavior decisions for architectural review when the interface depends on them.

If architectural constraints invalidate a design decision, reconsider the design rather than forcing the implementation to match it.

## 5. Establish the design brief

Produce the smallest useful design brief covering:

- User task and intended outcome.
- Selected interface structure and interaction flow.
- Information and action hierarchy.
- Relevant states and responsive behavior.
- Design rationale and meaningful trade-offs.
- Scope, constraints, and unresolved decisions.

Describe design intent rather than CSS values or implementation details.

Use sketches or wireframes when spatial relationships are difficult to communicate through text. Do not require visual artifacts for straightforward decisions.

Keep the brief proportional to the complexity of the work.

Identify assumptions explicitly.

## 6. Return the decision

Shape does not implement the interface.

When invoked independently, present the design brief for confirmation and stop.

When invoked within an implementation workflow, return the design decisions to that workflow. Continue only as its authorization and confirmation requirements allow.

Do not proceed past unresolved product or design decisions that materially affect the outcome.

The agreed design brief provides the basis for implementation and subsequent review.

Reconsider the direction if implementation or runtime evidence invalidates its assumptions.
