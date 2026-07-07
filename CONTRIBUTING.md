# Contributing Guidelines

## Goals
Streamline the onboarding and development process for all contributors to the Restaurant Experience Platform.

## Best Practices
- Create a new branch for every feature or bugfix.
- Write clear, descriptive commit messages.

## Naming Conventions
- Branches: `feature/[ticket-id]-description` or `bugfix/[ticket-id]-description`
- Commits: Conventional Commits (e.g., `feat: add new button component`)

## Folder Standards
- Ensure all code is placed in the appropriate `apps/` or `packages/` directory following the monorepo structure.

## Responsibilities
- Contributors must ensure local tests and linters pass before opening a PR.
- Reviewers must check for architectural alignment.

## Do's and Don'ts
- **Do**: Use Husky hooks for pre-commit linting (lint-staged).
- **Don't**: Push directly to the `main` branch.

## Examples
1. `git checkout -b feature/REST-123-login-page`
2. Make changes.
3. `git commit -m "feat(auth): implement login page"`
4. `git push origin feature/REST-123-login-page`\n