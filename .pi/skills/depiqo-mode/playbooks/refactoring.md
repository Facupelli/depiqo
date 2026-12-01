# Refactoring

Improve the structure of existing code without changing its observable behavior.

If the task requires new behavior, use the Feature playbook. If a refactoring reveals a bug or missing capability, keep it separate from the structural change.

1. **Understand the existing behavior.** Identify the affected code, callers, responsibilities, invariants, and behavior that must remain unchanged. Use `how` when the subsystem requires investigation.

2. **Establish a behavioral baseline.** Identify existing tests or observable behavior that can demonstrate equivalence before and after the change. Capture additional evidence when existing coverage is insufficient. Compilation and lint alone do not establish behavioral equivalence.

3. **Define the target structure.** Explain what makes the current implementation difficult to understand or maintain and how the proposed structure improves it. Use `architect` for non-trivial changes to interfaces, responsibilities, or module boundaries. Apply relevant engineering principles before implementation.

4. **Implement the refactoring.** Prefer deletion and simplification over additional abstraction. Work in small, independently verifiable steps. Migrate affected callers and remove obsolete internal APIs. Avoid unrelated cleanup and speculative improvements.

5. **Review the changes.** Inspect the diff against the original behavior and intended structure. Confirm that responsibilities remain clear, obsolete paths are removed, and the resulting code is easier to understand.

6. **Verify behavioral equivalence.** Follow `principle-prove-it-works` and `docs/verification.md`. Use `verify-depiqo` when runtime verification is necessary. Select checks proportional to the affected behavior. Do not declare equivalence without supporting evidence.

Report the structural improvement, preserved behavior, verification evidence, reduction in complexity, and any remaining limitations.
