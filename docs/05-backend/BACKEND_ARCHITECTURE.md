# Backend Architecture

## Goals
Design a scalable, secure, and maintainable backend using NestJS and PostgreSQL.

## Best Practices
- Follow Domain-Driven Design (DDD) principles.
- Implement layered architecture: Controllers -> Services -> Repositories.

## Naming Conventions
- Modules: `[Entity]Module`
- Services: `[Entity]Service`

## Folder Standards
- `src/modules/`: Feature modules.
- `src/common/`: Shared guards, interceptors, and filters.

## Responsibilities
- Controllers: Handle HTTP requests and validation.
- Services: Business logic.
- Prisma: Data access layer.

## Do's and Don'ts
- **Do**: Use DTOs for request validation (Zod/class-validator).
- **Don't**: Write business logic in controllers.

## Examples
Create isolated modules for each domain (e.g., `UsersModule`, `OrdersModule`).\n