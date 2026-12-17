# Testing Strategy

## Goals
Ensure high reliability and catch regressions early through automated testing.

## Best Practices
- Implement the Testing Pyramid: mostly unit tests, some integration tests, few E2E tests.
- Use Vitest for unit testing and Playwright for E2E.

## Naming Conventions
- Unit tests: `[filename].test.ts` or `.test.tsx`
- E2E tests: `[filename].spec.ts`

## Folder Standards
- Unit tests: Colocated with the source files.
- E2E tests: Separate `tests/e2e/` directory.

## Responsibilities
- Developers write unit and integration tests for their features.
- QA/SDETs maintain E2E suites.

## Do's and Don'ts
- **Do**: Mock external dependencies in unit tests.
- **Don't**: Write flaky tests that depend on network timing.

## Examples
Run `npm run test` to execute Vitest suites.\n