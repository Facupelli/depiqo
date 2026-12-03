---
name: principle-reduce-cognitive-complexity
description: Reduce unnecessary mental effort, decisions, interactions, and navigation while preserving the information and capabilities required by the user's task.
disable-model-invocation: true
---

# Reduce Cognitive Complexity

An interface should make a task easier to accomplish, not introduce another problem for the user to solve.

Simplicity is measured by the effort required to accomplish a task, not by the number of elements on the screen.

## Distinguish necessary from unnecessary complexity

Understand the source of the complexity before attempting to remove it.

- Intrinsic complexity comes from the task and its domain. Organize it and help the user manage it.
- Extraneous complexity comes from the interface. Eliminate it wherever possible.
- Learning effort helps users develop an understanding that improves future interactions. Support it through consistent patterns and meaningful feedback.

Do not hide domain complexity that users need to understand to make correct decisions.

## Reduce unnecessary decisions

Do not ask users to make decisions that the system can resolve correctly from existing information.

Provide meaningful defaults based on established behavior and the user's current context.

Avoid requiring configuration before ordinary use.

Before introducing a new control or option, consider whether an existing interaction or a better default satisfies the requirement.

Preserve explicit user control when decisions have meaningful consequences or cannot be inferred reliably.

## Prefer recognition over recall

Present relevant information where the user needs to make a decision.

Do not require users to remember identifiers, values, constraints, or selections from previous screens.

For example, when assigning equipment to a rental, present its relevant availability alongside the equipment selection rather than requiring the user to consult a separate calendar and remember the result.

Avoid repeating metrics, metadata, or actions without a distinct purpose. Repeat information when doing so removes a meaningful memory burden or makes a needed comparison possible. Do not confuse useful contextual information with unnecessary duplication.

## Reveal complexity when it becomes relevant

Keep information and actions required for the current task directly accessible.

Defer secondary information and infrequently needed controls until they become relevant.

Use progressive disclosure to manage complexity, not merely to reduce the number of visible elements.

Do not hide frequently used actions, important constraints, or information required for comparison behind additional interactions.

Avoid arbitrary limits on visible options or information groups. The appropriate amount depends on the task.

## Preserve the user's working context

Keep related decisions and operations together.

Avoid unnecessary navigation, dialogs, context switches, and repeated data entry.

Prefer completing a localized operation within its existing context when practical.

Introduce a separate interaction surface when the task requires focused attention, substantial space, or an independent workflow.

Preserve relevant selections, filters, and entered information when users move between related operations.

## Remove incidental complexity

Question existing interface elements as well as proposed additions.

Identify information, controls, containers, and interactions that do not contribute to the user's task.

Consolidate overlapping controls and redundant presentations when they serve the same purpose.

Remove unnecessary visual decoration and structural nesting.

Use established interaction patterns rather than introducing new concepts that users must learn.

Consider the complete workflow. A simpler individual screen does not necessarily produce a simpler overall experience.

## Preserve capability and meaning

Do not sacrifice necessary functionality, accessibility, discoverability, or information accuracy in pursuit of simplicity.

A dense table can be easier to use than a collection of spacious cards when users need to compare many records.

An additional piece of information can reduce cognitive complexity when it prevents uncertainty or eliminates a separate interaction.

Do not equate visual minimalism with usability.

## Evaluate the result

When reviewing an interface decision, determine whether users must:

- Make unnecessary decisions.
- Remember information that the system already knows.
- Navigate elsewhere to obtain relevant context.
- Perform avoidable or repetitive interactions.
- Interpret unclear terminology or competing information.
- Learn a new interaction pattern without a meaningful benefit.

Compare the complete task before and after the proposed change.

A successful simplification reduces the effort required to understand, decide, or act while preserving the necessary capabilities and domain constraints.

Apply this principle during design and review.
