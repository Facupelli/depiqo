# Backoffice UI Design Conventions

These conventions define Backoffice's visual identity and implementation choices. For reusable guidance on functional interfaces, interaction states, and craftsmanship, see [`operate`](../../../../.pi/skills/operate/SKILL.md), [`make-interactions-predictable`](../../../../.pi/skills/principle-make-interactions-predictable/SKILL.md), and [`craft-floor`](../../../../.pi/skills/craft-floor/SKILL.md).

## Visual identity

- Use a restrained, premium SaaS visual language: quiet application chrome, compact repeated rows and cards, subtle borders, low-contrast surfaces, and restrained shadows.
- Use Tailwind `neutral` as the default palette for application chrome, surfaces, borders, backgrounds, and secondary text. Use Backoffice's blue treatment for primary actions, active and selected states, links, and important interactive highlights. Use existing semantic treatments for statuses, warnings, errors, success, and data visualization.
- Prefer an existing semantic token when it maps to the intended treatment. See the [Backoffice stylesheet](../../src/styles.css) and [shared theme](../../../../packages/ui/src/styles/globals.css) for actual values and mappings. Use the existing typography, spacing, radii, control heights, and state variants rather than defining local scales.
- Use the existing `lucide-react` icon set and match the sizing and visual weight of nearby controls.

## Components and interaction patterns

- Prefer existing Backoffice components and the shared [shadcn primitives in `@repo/ui`](../../../../packages/ui/src/components/) when they fit. Check both before adding a new primitive or variant. See [Frontend Conventions](frontend-conventions.md) for placement and shadcn tooling.
- Compact dialogs are the usual Backoffice surface for small, focused forms. Use an established inline pattern when the user needs the surrounding record while editing. Use a dedicated page or broader surface when the workflow needs more space or its own working context.
- Use the existing skeleton and localized pending indicators rather than adding new loading treatments. Follow [API and Error Rules](api-and-errors.md) and the owning slice's established feedback and mutation wiring.
- Require clear confirmation for destructive actions using the existing Backoffice pattern. Keep the stronger confirmation treatment for highly destructive, irreversible, or financially significant actions. Use undo only where the owning workflow supports safe reversal.

## Product language

Use the tenant-facing vocabulary in [Backoffice Architecture](architecture.md#product-language) and the owning module's README. Those sources define the product meaning of terms like Product, Equipment unit, and Signature request. Keep backend or transport terminology at its integration boundary unless it is also the term tenant users understand.
