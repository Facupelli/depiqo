---
name: mobile-native
description: Build and improve mobile web interfaces with reliable touch interactions, appropriate viewport behavior, accessible controls, input ergonomics, and predictable scrolling.
disable-model-invocation: true
---

# Mobile Native

Build web interfaces that behave predictably on mobile devices.

Responsive layout alone does not establish mobile usability. Consider the input method, browser behavior, available viewport, and interaction constraints.

## Principles

- Prefer semantic HTML and native CSS capabilities over custom JavaScript.
- Detect input capabilities through media queries rather than device detection or viewport width.
- Support touch, mouse, and keyboard interactions together.
- Preserve browser zoom, accessibility, and useful native behavior.
- Apply corrections where their underlying reason applies, not globally out of habit.
- Inspect existing shared components and application styles before introducing new rules.

## Hover and touch

Touch browsers can retain hover styles after a tap.

Restrict mouse-specific hover behavior to devices with appropriate input capabilities.

```css
@media (hover: hover) and (pointer: fine) {
  .button:hover {
    background: var(--hover-background);
  }
}
```

Check whether the project's styling system already gates hover before introducing additional media queries. For example, Tailwind v4 gates its `hover:` variant behind `(hover: hover)`.

Do not hide essential actions or information behind hover interactions. Provide an equivalent accessible interaction for touch and keyboard users.

## Press feedback

Interactive controls must provide immediate, recognizable feedback.

```css
.button:active {
  background: var(--pressed-background);
}
```

Preserve the browser's tap highlight unless the component provides sufficient alternative feedback.

When replacing the browser highlight:

```css
.button {
  -webkit-tap-highlight-color: transparent;
}
```

Keep visual press feedback separate from action execution. Preserve semantic click and keyboard activation. Do not execute business operations on pointer-down merely to make controls feel responsive.

Where double-tap gesture handling interferes with ordinary control activation, consider:

```css
button {
  touch-action: manipulation;
}
```

Preserve pinch zoom and normal scrolling.

## Viewport height

The visible mobile viewport changes as browser controls appear and disappear.

Choose viewport units according to the required behavior.

```css
.app-shell {
  min-height: 100dvh;
}

.hero {
  min-height: 100svh;
}
```

- `dvh`: follows changes in the available viewport.
- `svh`: uses the smaller, stable viewport.
- `lvh`: uses the larger viewport.

Use dynamic units for interfaces that must follow available screen space. Use stable units when changing dimensions during scrolling would be disruptive.

Avoid fixed-height layouts when content needs room to grow.

Do not assume that viewport units alone solve software keyboard behavior.

## Form inputs

Small input text can trigger automatic page zoom in iOS Safari.

Use at least 16px computed font size for editable mobile inputs.

```css
input,
textarea,
select {
  font-size: 16px;
}
```

Apply this through existing input primitives where appropriate. Do not override every input globally without examining the existing design.

Never prevent user zoom to work around automatic input zoom.

Configure inputs according to the information they accept.

| Information | Relevant attributes |
| --- | --- |
| Email | `type="email"`, `autocomplete="email"` |
| Telephone | `type="tel"`, `autocomplete="tel"` |
| Numeric code | `inputmode="numeric"` |
| Decimal amount | `inputmode="decimal"` |
| Existing password | `autocomplete="current-password"` |
| New password | `autocomplete="new-password"` |
| Search | `enterkeyhint="search"` |

Use appropriate autocomplete, capitalization, and correction behavior.

Do not use numeric input types for identifiers that merely contain digits, such as verification codes or document numbers.

Keep focused inputs, validation feedback, and relevant actions accessible when the software keyboard is open.

## Touch targets

Provide sufficient interactive area and separation between neighboring controls.

Small visual icons can have larger interactive containers.

Aim for touch targets of approximately 44px where practical, particularly for frequently used mobile actions.

Do not depend on precise pointer movement to complete an ordinary workflow.

Keep accessible names on icon-only controls.

## Scrolling and overscroll

Nested scrolling surfaces can unintentionally scroll their parent when reaching a boundary.

Where scroll chaining interferes with the interaction:

```css
.sheet-content {
  overflow-y: auto;
  overscroll-behavior: contain;
}
```

Preserve normal page scrolling and pull-to-refresh unless they conflict with the intended interaction.

Avoid global overscroll suppression for isolated component problems.

Prefer CSS scroll behavior over JavaScript listeners that cancel touch events.

## Safe areas

Edge-to-edge layouts must account for display cutouts and system interface areas.

When the application intentionally renders into these areas, configure its viewport metadata:

```html
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, viewport-fit=cover"
/>
```

Apply safe-area spacing at the appropriate layout boundary.

```css
.bottom-bar {
  padding-bottom: calc(
    1rem + env(safe-area-inset-bottom, 0px)
  );
}
```

Consider fixed headers, bottom actions, sheets, and notifications.

Account for horizontal insets where relevant, especially in landscape.

Do not introduce duplicate safe-area spacing at multiple layout levels.

## Text selection

Accidental text selection can interfere with long presses on interactive controls.

Where appropriate:

```css
button,
.drag-handle {
  -webkit-user-select: none;
  user-select: none;
}
```

Keep meaningful content selectable.

Users must remain able to copy meaningful values such as record identifiers, addresses, prices, and error messages.

Do not disable selection or native context menus across the entire application.

## Gesture ownership

Native browser scrolling and custom gestures can compete for the same movement.

Use `touch-action` to define which gestures remain under browser control.

```css
.horizontal-gesture {
  touch-action: pan-y pinch-zoom;
}
```

Here the component handles horizontal movement while the browser retains vertical scrolling and pinch zoom.

Prefer native scrolling for ordinary horizontal collections. Use CSS scroll snapping when appropriate.

Do not introduce custom gesture handling when native behavior satisfies the requirement.

Avoid `touch-action: none` on surfaces that users need to scroll past.

Provide accessible alternatives to gesture-only actions.

## Browser appearance

When browser chrome colors are configurable, match the actual application surface rather than applying an unrelated brand color.

```html
<meta name="theme-color" content="#ffffff" />
```

If the application supports multiple themes, ensure the metadata follows the active theme.

Keep browser metadata consistent with the application's existing ownership of theme and viewport configuration.

Do not introduce PWA-specific behavior unless the application requires it.

## Verification

Follow `principle-prove-it-works` for verification requirements and use the project's established browser verification workflow.

Inspect the affected interface at relevant viewport sizes and input capabilities.

Verify desktop and keyboard behavior when modifying shared components.

Use computed styles and observable interactions when screenshots alone are insufficient.

Distinguish between:

- Behavior established through source inspection.
- Behavior observed through browser emulation.
- Behavior confirmed on physical mobile hardware.

Browser emulation is useful for responsive layouts, input capability queries, and supported touch simulations. It does not fully reproduce mobile browser chrome, automatic input zoom, software keyboards, safe areas, overscroll behavior, or physical touch interactions.

When hardware is unavailable, provide focused manual verification steps for platform-specific behavior.

Do not claim hardware-specific correctness without corresponding evidence.

## Scope

Apply only the guidance relevant to the requested interface.

Correct systemic problems at their existing shared owner. Keep local problems local.

Do not introduce animations, device detection hooks, gesture libraries, or new dependencies without a justified requirement.

When invoked for an audit, report findings before modifying the implementation unless corrections were explicitly authorized.

Report observed problems, their causes, applied corrections, verification evidence, and remaining physical-device checks.
