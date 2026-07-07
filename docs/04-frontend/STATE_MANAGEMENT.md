# State Management

## Goals
Provide predictable and performant state handling for complex frontend applications.

## Best Practices
- **Server State**: Use TanStack Query for data fetching, caching, and synchronization.
- **Client Global State**: Use Redux Toolkit (RTK) for cross-cutting concerns (e.g., auth, theme).
- **Local State**: Use React `useState`/`useReducer`.

## Naming Conventions
- RTK Slices: `[feature]Slice.ts`
- Queries: `use[Entity]Query`

## Folder Standards
- `src/store/`: Redux configuration and slices.
- `src/hooks/queries/`: TanStack Query hooks.

## Responsibilities
- Keep state as close to where it's used as possible.

## Do's and Don'ts
- **Do**: Normalize complex nested data in Redux if needed.
- **Don't**: Store form state in Redux; use React Hook Form.

## Examples
```ts
const { data, isLoading } = useRestaurantQuery(id);
```\n