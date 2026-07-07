# Component Guidelines

## Goals
Ensure UI consistency and reusability across all applications.

## Best Practices
- Keep components small and focused (Single Responsibility Principle).
- Use React Bootstrap as the foundational CSS framework.

## Naming Conventions
- Component File: `Button.tsx`
- Prop Interface: `ButtonProps`

## Folder Standards
- Place component and its test file together (e.g., `Button.tsx`, `Button.test.tsx`).

## Responsibilities
- `packages/ui`: Dumb/presentational components.
- `apps/*/src/features`: Smart/container components.

## Do's and Don'ts
- **Do**: Write unit tests for all shared components.
- **Don't**: Mutate props within components.

## Examples
See `packages/ui/src/Button` for a standard implementation.\n