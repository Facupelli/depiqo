# Feature

1. Understand the requested behavior.
   Identify requirements, constraints and success criteria.

2. Investigate the affected subsystem.
   Use `how` to understand the current implementation, its boundaries, dependencies and invariants.
   For interface changes, identify existing interaction patterns, shared components and applicable design conventions.

3. Design the change.
   Use `architect` for non-trivial architectural changes.
   Use `shape` for non-trivial interface design decisions.
   Apply relevant engineering and interface design principles.
   Use `operate` when designing functional product interfaces.
   Establish the chosen design before writing implementation code.

4. Implement the change.
   Work in small, independently verifiable units.
   Separate behavior-preserving refactoring from changes to behavior when necessary.
   For interface changes, apply `craft-floor` and use `mobile-native` when mobile interaction behavior is affected.

5. Review the implementation.
   Check the diff against the chosen design, requirements and existing invariants.
   Look for unnecessary complexity and regressions.
   For interface changes, review against the design intent and applicable design and craftsmanship guidance.

6. Verify the result.
   Execute relevant checks and tests.
   Verify the requested behavior on the appropriate surface.
   For interface changes, verify applicable craftsmanship criteria against the rendered interface.
   Use `break-ui` when content variability or layout assumptions introduce meaningful risks.
   Do not treat incomplete verification as success.
