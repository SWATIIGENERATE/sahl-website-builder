# Website Rendering Contract

## Overview
This document defines the strict, framework-agnostic JSON schema that acts as the single source of truth for the Restaurant Experience Platform. The schema explicitly defines the structure of a restaurant website, separating the content (blocks/sections) from presentation (theme) and functionality (widgets).

## Schema Validation
The JSON structure is validated using **Zod** schemas defined in `packages/types/src/schema/`. 

This schema powers:
1. **Website Builder**: Loads the JSON into a mutable state (e.g., Redux) allowing users to drag and drop sections/blocks.
2. **Website Renderer**: Consumes the JSON to dynamically hydrate the live customer-facing React components (Next.js/Vite).
3. **AI Generator**: LLMs emit JSON strictly matching this schema, instantly scaffolding full sites.
4. **Publishing**: The complete JSON document is saved and served via edge CDNs.

## Component Hierarchy
The JSON document defines a clear hierarchy:
- `Website` (Root Document)
  - `Restaurant` (Business Data)
  - `Theme` (Global Design Tokens)
  - `Navigation` (Header/Footer menus)
  - `Pages` (Routable views)
    - `Sections` (Layout containers)
      - `Blocks` (Atomic UI elements: Text, Image, MenuItem)
  - `Widgets` (Floating/Global elements like Cart, Reservations)

## Extensibility & Versioning
- The root `Website` object includes a `version` field (e.g., `"1.0.0"`).
- Future additions to the schema (e.g., new block types) will require backward-compatible version bumping and migration scripts.
