# API Standards

## Goals
Provide consistent, predictable, and RESTful interfaces for clients.

## Best Practices
- Version APIs (e.g., `/v1/resources`).
- Standardize error responses (e.g., JSON structure with status, code, and message).

## Naming Conventions
- Endpoints: Plural nouns, `kebab-case` (e.g., `/api/v1/menu-items`).
- Query parameters: `snake_case` or `camelCase` (standardize on one).

## Folder Standards
- `src/common/dto/`: Shared Data Transfer Objects.

## Responsibilities
- APIs must be self-documenting.

## Do's and Don'ts
- **Do**: Use correct HTTP verbs (GET, POST, PUT, PATCH, DELETE).
- **Don't**: Return sensitive data like passwords in payloads.

## Examples
`GET /api/v1/restaurants/123` returns `200 OK` with restaurant JSON.\n