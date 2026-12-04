---
name: architect
description: Design types, interfaces, and module boundaries before implementing non-trivial changes.
---

# Architect

Build on the existing investigation findings.
Read additional source files only when necessary.

Before implementation, sketch two alternative designs using types, signatures, and module boundaries.

Choose the design that:

- Gives each piece of state a single owner.
- Provides one clear way to perform each operation.
- Requires callers to know the least.
- Expresses domain concepts accurately.

Record the chosen design and why it was preferred.

Revisit the design instead of adding patches when workarounds accumulate during implementation.
