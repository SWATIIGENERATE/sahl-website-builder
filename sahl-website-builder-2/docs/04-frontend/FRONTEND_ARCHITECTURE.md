# Frontend Architecture

## Goals
Create a performant, scalable, and typed frontend ecosystem using React, Vite, and TypeScript.

## Folder Standards
- `src/components/`: Reusable UI components.
- `src/features/`: Domain-specific modules.
- `src/pages/`: Route-level components.

## Naming Conventions
- Components: `PascalCase.tsx`
- Hooks: `camelCase` starting with `use` (e.g., `useAuth.ts`)
- Utils: `kebab-case.ts`

## Responsibilities
- **Apps**: Compose features into pages.
- **Packages**: Provide isolated, tested components.

## Best Practices
- Use Redux Toolkit for global state and TanStack Query for server state.
- Strict TypeScript configurations.

## Do's and Don'ts
- **Do**: Type all component props using interfaces or types.
- **Don't**: Use `any` in TypeScript.

## Examples
```tsx
export const Button = ({ label }: { label: string }) => <button>{label}</button>;
```\n