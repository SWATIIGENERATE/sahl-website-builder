# Theme Architecture

## Goals
Support multi-tenant white-labeling and dynamic theming (e.g., dark/light mode).

## Best Practices
- Abstract all design tokens into centralized configurations.
- Use CSS custom properties (variables) injected at runtime for tenant-specific themes.

## Naming Conventions
- CSS Variables: `--theme-primary`, `--theme-background`

## Folder Standards
- `packages/theme/`: Holds all token definitions and generation scripts.

## Responsibilities
- Theme engine manages token injection and mode switching.

## Do's and Don'ts
- **Do**: Fallback to default tokens if tenant tokens are missing.
- **Don't**: Hardcode hex colors in component styles.

## Examples
```css
:root {
  --theme-primary: #007bff;
}
```\n