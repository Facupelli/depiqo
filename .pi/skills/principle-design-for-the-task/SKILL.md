---
name: principle-design-for-the-task
description: Design interfaces around the user's objectives, circumstances, decisions, and workflows rather than the underlying implementation.
disable-model-invocation: true
---

# Design for the Task

The interface exists to help the user accomplish something.

Let the user's task determine the structure of the interface. Do not let database models, API responses, available components, or existing implementation details dictate the experience.

## Understand the task

Before making an interface decision, understand:

- Who uses the interface.
- Under which circumstances they use it.
- What they need to understand, decide, or accomplish.
- What information and actions they need to succeed.
- How frequently they perform the task.
- What constitutes a successful outcome.

Use established product knowledge and observed workflows. Distinguish known user needs from assumptions.

Do not design for hypothetical requirements when the actual task is understood.

## Organize around user objectives

Structure screens, navigation, information, and actions around meaningful user tasks.

Group information that users need together, even when it originates from different parts of the system.

Do not expose internal module boundaries, technical terminology, or data structures unless they represent concepts meaningful to the user.

An entity does not necessarily require its own screen. A field does not necessarily require its own control.

Choose the interaction surface according to the task, not according to which component is easiest to implement.

## Consider the user's situation

The same information can have different relevance depending on the user's circumstances.

Adapt the interface when the user's objective changes meaningfully with the state of the domain.

For example, an upcoming rental may require preparation for collection, while a current rental may require preparation for return. A historical rental may primarily require identification of a previous transaction.

Do not present these situations identically merely because they share the same underlying data model.

Preserve the accuracy of domain semantics. Do not imply that an operation occurred solely because its scheduled time has passed.

## Match the interface to the activity

Different activities require different forms of presentation.

- Scanning and comparing benefit from consistent, compact information.
- Decision-making requires relevant information and consequences.
- Execution requires clear actions and immediate feedback.
- Exploration requires understandable navigation and context.
- Learning requires guidance and explanations.

Frequent operational tasks prioritize efficiency and predictability. Unfamiliar or consequential tasks may require more guidance.

Do not apply the same level of density, disclosure, or interaction to every task.

## Justify interface elements

Every interface element should contribute to a meaningful user objective.

Before introducing a screen, control, field, or interaction, identify what it enables the user to understand or accomplish.

Consider whether the requirement can be satisfied through an existing interaction, a better default, or a more appropriate presentation of existing information.

Do not introduce interface complexity simply because the underlying system supports more capabilities.

Do not remove necessary information or functionality in pursuit of simplicity.

## Evaluate the design

Evaluate interface decisions from the perspective of the actual task:

- Can users accomplish their objective?
- Do they receive the information they need when they need it?
- Does the interface reflect their situation and workflow?
- Are the available actions meaningful in the current state?
- Does the presentation suit the frequency and nature of the activity?

A visually polished interface that does not serve the user's task is not a successful design.

Apply this principle during design and review. Evaluate the experience as a whole, not only its individual components.
