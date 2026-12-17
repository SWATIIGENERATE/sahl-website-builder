# Module Responsibilities

## Purpose
Clearly delineate boundaries between modules to prevent overlapping logic and ensure clean architecture.

## Primary Assignments
- **Content Authorship**: Exclusively owned by **Restaurant CMS**.
- **Layout Definition**: Exclusively owned by **Website Builder** and **Template Engine**.
- **Financial Data**: Exclusively owned by **Payment Integration** and **Checkout Widget**.
- **Tenant Isolation**: Exclusively owned by **Multi Tenant**.

## Strict Boundaries
- **AI Modules**: Act as clients to the CMS and Builder. They suggest and scaffold, but do not directly mutate database state without going through the standard API layers.
- **Widgets**: Must be entirely decoupled. A failure in the Reservation Widget must not crash the Menu Widget.\n