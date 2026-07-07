# SCSS Architecture

## Goals
Maintain modular, scalable, and conflict-free styling.

## Best Practices
- Use SCSS modules or BEM methodology for scoping.
- Define global variables for colors, spacing, and typography.

## Naming Conventions
- Variables: `$color-primary`, `$spacing-md`
- Classes: `.btn-primary`

## Folder Standards
- `packages/theme/src/styles/`: Global variables and mixins.
- Component-level: `Button.module.scss`.

## Responsibilities
- Theme package dictates the design tokens.
- Apps consume tokens to build consistent UIs.

## Do's and Don'ts
- **Do**: Use relative units (rem, em) for accessibility.
- **Don't**: Use deep nesting in SCSS (keep it under 3 levels).

## Examples
```scss
.button {
  background-color: $color-primary;
}
```\n