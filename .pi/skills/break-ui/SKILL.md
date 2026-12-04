---
name: break-ui
description: Stress-test an existing interface with realistic worst-case data and supported rendering conditions. Identify broken layouts, unreadable content, inaccessible controls, and incorrect presentation.
disable-model-invocation: true
---

# Break UI

Adapted from Emil Kowalski's break-ui skill.

Evaluate interface resilience against realistic data and rendering conditions.

This skill does not redesign the interface, introduce new functionality, or review visual taste.

Follow `principle-prove-it-works` for verification requirements and use the project's established verification workflow.

Respect the application's existing design conventions and user workflows.

## 1. Map the surface

Inspect the requested component or screen.

Identify every rendered dynamic value, including:

- Text and identifiers.
- Numbers, amounts, and counts.
- Dates and durations.
- Images and optional information.
- Statuses and available actions.
- Collection sizes.

Record each field's source, type, constraints, and optionality.

Inspect the relevant API contracts, validation schemas, and persistence constraints. Identify discrepancies between frontend and backend limits.

If no constraint is found, report it without assuming that the value is unlimited.

## 2. Construct stress cases

Read `CATALOG.md` from this skill's directory.

Select the applicable cases and adapt them to the actual domain.

Use plausible values or values supported by the data constraints. Avoid arbitrary extremes that cannot occur in practice.

Combine different edge cases in a representative stress dataset.

Exercise collection boundaries separately when applicable:

- Empty collection.
- Single item.
- Full page.
- Additional page.
- Large unpaginated collection.

Include relevant loading, error, partial-data, and permission states.

## 3. Supply the data

Introduce stress data at an appropriate existing data boundary.

Prefer existing local data, supported fixtures, or isolated component previews.

Use a development-only fixture switch when it materially improves repeatability or makes comparison easier.

Do not modify the layout or styling to manufacture a failure.

Do not introduce stress-test behavior into production code paths.

Preserve domain invariants when creating persisted verification data. Use isolated presentation fixtures when only rendering behavior needs verification.

## 4. Exercise the interface

Use the project's browser and evidence collection procedures to exercise the rendered interface. If runtime verification is unavailable, report which cases were not exercised rather than treating source inspection as runtime evidence.

Compare ordinary data with stress data.

Exercise the actual container dimensions and the narrow and wide layouts supported by the interface.

Check increased text size, touch interaction, and other supported rendering conditions when relevant.

Look for:

- Overflow, clipping, unintended scrolling, and overlapping content.
- Distorted images, icons, badges, and controls.
- Inaccessible or displaced actions.
- Missing information and ambiguous truncation.
- Incorrect number, currency, date, and plural formatting.
- Broken fallbacks and incomplete application states.
- Rendering problems with large collections.

Determine the cause of each observed problem before proposing a correction.

Choose text wrapping, truncation, or clamping according to the information's purpose. Preserve access to complete values when they are necessary for identification or decisions.

Do not sacrifice the readability of amounts, dates, or important identifiers merely to preserve a layout.

Distinguish runtime observations from findings inferred through source inspection.

## 5. Report findings

Report defects in order of their impact on the user.

For each finding, include:

- Affected field or component.
- Data and conditions that expose the problem.
- Observable failure.
- Cause and relevant source location.
- Proposed correction.

Identify decisions that require product or design judgment.

Report which stress cases already work correctly and which could not be verified.

When invoked as a standalone audit, stop before applying fixes unless implementation was explicitly requested.

When invoked within an authorized implementation workflow, correct unambiguous defects within the agreed scope. Escalate decisions that would change product behavior or design intent.

## 6. Fix and verify

Apply authorized corrections using existing component patterns and design conventions.

Repeat the affected stress scenarios and confirm that ordinary data still renders correctly.

Keep regression fixtures only when they provide lasting value. Remove temporary verification scaffolding and follow the project's cleanup procedures for sessions and test data.

Report the final verification evidence and remaining limitations.
