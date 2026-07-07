# Project Structure

## Goals
Define a clear, standardized monorepo structure using modern tools.

## Responsibilities
- Ensure uniform directory layouts across all apps and services.
- Facilitate easy navigation and onboarding for new developers.

## Folder Standards
- `apps/`: Customer-facing and internal applications (e.g., `cms`, `admin`).
- `packages/`: Reusable code (e.g., `ui`, `utils`).
- `docs/`: Centralized documentation.

## Naming Conventions
- Directories: `kebab-case`
- Files: `kebab-case` or `PascalCase` for React components.

## Best Practices
- Keep applications thin; move reusable logic to `packages/`.
- Every folder must have a `README.md`.

## Do's and Don'ts
- **Do**: Place shared UI components in `packages/ui`.
- **Don't**: Duplicate business logic across multiple `apps/`.\n