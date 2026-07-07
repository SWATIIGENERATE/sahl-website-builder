# Rendering Engine Architecture

## Overview
The `@restaurant/renderer` package acts as the bridge between the headless JSON structure defined in `@restaurant/types` and the live React views. It is framework-agnostic (pure React) and can be embedded within Next.js, Vite, or the CMS Builder.

## Key Components

### 1. Rendering Pipeline
The core orchestration layer. It handles:
- Version migrations (`VersionCompatibility.ts`)
- Schema Validation (`ValidationFlow.ts`)
- Plugin Lifecycle (`PluginRegistry.ts`)
- Page resolution and iterative Section rendering.

### 2. Registries
To support hundreds of components without massive bundles, the engine relies on dependency injection via registries.
- **Section Registry**: Maps JSON `layout` strings to actual React components.
- **Block/Dynamic Component Registry**: Maps atomic block `type` strings to UI elements.
- **Plugin Registry**: Allows third-party logic to inject `onBeforeRender` mutations.

### 3. Stability & Fallbacks
- **Error Boundary**: Surrounds every dynamic resolution. If one section fails (e.g., bad data), it crashes isolated, preserving the rest of the page.
- **Unknown Component Fallback**: If a JSON payload requests `type: "new-slider"` but the frontend hasn't deployed it yet, it gracefully falls back without breaking the site.
- **Lazy Loading**: `LazyLoadingStrategy.ts` allows asynchronous chunk splitting for heavy sections.
