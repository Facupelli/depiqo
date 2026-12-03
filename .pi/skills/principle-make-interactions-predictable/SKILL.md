---
name: principle-make-interactions-predictable
description: Make interfaces understandable and reliable through consistent interaction patterns, accurate system feedback, error prevention, and clear recovery paths.
disable-model-invocation: true
---

# Make Interactions Predictable

Users should be able to anticipate what an interaction will do, understand what happened, and determine what to do next.

Predictability builds trust and allows users to focus on their task rather than on operating the interface.

## Prefer familiarity over novelty

Reuse established interaction patterns when they satisfy the user's needs.

Follow the application's conventions for navigation, controls, terminology, forms, and feedback.

Similar operations should behave similarly across related interfaces.

Do not introduce a new interaction pattern without a meaningful improvement to usability.

Question existing conventions when they create problems, but avoid introducing isolated inconsistencies.

## Make interactions understandable

Communicate what elements are interactive and what their actions accomplish.

Use terminology that matches the user's understanding of the domain.

Use concise, specific labels that tell users what will happen. Use the same terms for the same concept and action across the product. Use distinct verbs when the operations have different meanings or consequences.

Do not require users to understand implementation details to operate the interface.

Make important consequences apparent before the user commits to an action.

Avoid controls whose appearance or behavior creates misleading expectations.

## Communicate system state

Keep users informed about the relevant state of the system.

Represent applicable states clearly, including:

- Loading and pending operations.
- Successful and failed operations.
- Empty results and missing information.
- Unavailable actions and unmet prerequisites.
- Stale, partial, or outdated information.

Distinguish between an operation being requested, accepted, and completed when those differences matter.

Do not communicate success before the system confirms the relevant outcome.

Distinguish initial loading, an operation in progress, and background refresh. Use a skeleton for an initial structured load when preserving the expected layout helps. Use localized pending feedback for short operations. Keep valid content visible during refresh unless it would misrepresent the current selection or context.

Do not present missing or failed data as a valid empty result. Explain why a result is empty when known and offer the most useful available next action when applicable.

Preserve meaningful domain distinctions. The interface must not imply an operation occurred when the system only knows that it was scheduled.

## Provide meaningful feedback

Acknowledge user interactions promptly.

Communicate feedback near the affected operation when practical.

Match the prominence and persistence of feedback to its importance. Give clear completion feedback proportional to the importance of the operation.

Routine successful operations should not require unnecessary acknowledgment.

Errors, incomplete operations, and consequential outcomes must remain understandable and discoverable.

Prevent accidental duplicate submissions while an operation is pending.

Do not use decorative effects as a substitute for meaningful feedback.

## Prevent avoidable errors

Design interactions that make valid operations easy and invalid operations difficult.

Expose relevant constraints before the user attempts an operation.

Offer valid choices according to the current domain state and available information.

Use appropriate defaults and provide contextual guidance when necessary.

Explain unavailable actions when their absence or disabled state would otherwise be confusing.

Match confirmation friction to the consequence and reversibility of the action. Explain meaningful consequences before commitment. Use explicit confirmation for destructive operations unless a reliable undo or another safeguard addresses the risk without an interruption. Use stronger confirmation when an accidental action would be highly destructive, irreversible, or financially significant.

Do not introduce confirmation dialogs for every ordinary operation.

Interface-level error prevention complements domain enforcement. It does not replace backend validation or authorization.

## Preserve user control

Allow users to navigate, cancel, reconsider, or leave an operation when appropriate.

Preserve entered information and relevant working context when users encounter recoverable problems.

Avoid unexpected navigation, focus changes, and loss of selections.

Do not perform consequential operations implicitly unless the behavior is clearly established and appropriate.

Support reversal or recovery when the domain permits it. Offer undo only when the operation can be reversed safely and correctly; do not promise reversal for effects the system cannot undo.

Respect native browser behavior and established accessibility conventions.

## Make recovery actionable

When an operation fails, communicate:

- What happened.
- What it means for the user's task.
- What the user can do next.

Use understandable language rather than internal error codes or implementation terminology.

Preserve valid input and completed work whenever possible.

Offer an appropriate recovery action without requiring users to reconstruct the entire operation.

Distinguish between problems the user can correct and problems that require the system or another party to resolve.

Do not suggest retrying an operation blindly when its previous outcome is uncertain.

## Maintain predictability across states

Consider the complete interaction lifecycle, not only its successful path.

Preserve understandable behavior across changes in permissions, availability, application state, and network conditions.

Avoid unnecessary changes to control positions, labels, and available actions during ordinary interactions.

When the interface must change, make the reason understandable.

Ensure that visual presentation, available actions, and actual system behavior remain consistent.

## Evaluate the result

When reviewing an interaction, determine whether users can:

- Understand what an action will do before performing it.
- Recognize whether the system received their interaction.
- Understand the current state and outcome.
- Avoid foreseeable mistakes.
- Recover from problems without unnecessary effort.
- Apply knowledge gained from similar interactions.

Evaluate the complete interaction, including relevant failure and recovery paths.

A predictable interface behaves consistently with the user's reasonable expectations and communicates clearly when those expectations cannot be fulfilled.

Apply this principle during design and review.
