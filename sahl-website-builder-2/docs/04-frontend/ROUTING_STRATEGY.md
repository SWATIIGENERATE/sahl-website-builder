# Routing Strategy

## Goals
Enable robust, type-safe, and code-split navigation within React applications.

## Best Practices
- Use React Router for declarative routing.
- Lazy load route components to reduce initial bundle size.

## Naming Conventions
- Route paths: `kebab-case` (e.g., `/user-profile`)
- Route components: `[PageName]Route.tsx`

## Folder Standards
- `src/routes/`: Route definitions and configuration.
- `src/pages/`: Top-level route components.

## Responsibilities
- Router handles authentication guards and layout wrapping.

## Do's and Don'ts
- **Do**: Use nested routes for shared layouts.
- **Don't**: Hardcode URLs; use a centralized path constant file.

## Examples
```ts
export const PATHS = {
  HOME: '/',
  RESTAURANT_DETAILS: '/restaurant/:id'
};
```\n