# Platform Integration & Renderer Flow

This document outlines the architecture and data flow for the `@restaurant/website-renderer` application, which dynamically generates a React-based web experience entirely from a structured JSON schema.

## Package Dependency Flow

The rendering application acts as the integration point for several modular packages:

1. **`@restaurant/types`**: Defines the strict `Website`, `Page`, `Section`, and `Block` Zod schemas and TypeScript interfaces.
2. **`@restaurant/ui`**: Provides the structural layout (e.g., `Container`, `Grid`) and content components (e.g., `Hero`, `RichText`, `Gallery`).
3. **`@restaurant/renderer`**: The engine responsible for schema validation, context provision (`RendererProvider`), and dynamic component resolution (`RenderingPipeline`).
4. **`@restaurant/theme` & `@restaurant/design-system`**: Injected via the `ApplicationShell` to provide global styling and design tokens.

```mermaid
graph TD;
    RendererApp[apps/website-renderer] --> Types[@restaurant/types];
    RendererApp --> RendererEngine[@restaurant/renderer];
    RendererApp --> UI[@restaurant/ui];
    UI --> Theme[@restaurant/theme];
    RendererEngine --> Types;
```

## Application Startup Flow

1. **Initialization (`main.tsx`)**: Mounts the React application to the DOM.
2. **Bootstrapping (`App.tsx`)**:
   - The application is wrapped in `<ApplicationShell>`, establishing global CSS context, error boundaries, and design tokens.
   - A `SectionRegistry` instance is created and populated with UI components via `createRegistry()`.
   - A `PluginRegistry` is instantiated.
3. **Context Injection**:
   - The `RendererProvider` is injected with the `website` JSON payload, the populated `SectionRegistry`, and the `PluginRegistry`.
4. **Execution**:
   - The `<RenderingPipeline pageId="page-1" />` is called, initiating the rendering phase for a specific page.

## Rendering Flow (How JSON Reaches the Screen)

1. **Pre-flight & Validation**:
   - Inside `RenderingPipeline`, the JSON payload is first passed through `ensureCompatibility` to handle version mismatches.
   - External plugins can mutate the payload via `pluginRegistry.executeBeforeRender`.
   - The payload is strictly validated against `WebsiteSchema` using `validateRenderPayload`.
2. **Page Resolution**:
   - The pipeline locates the page matching the requested `pageId`. If not found, a 404 is rendered.
3. **Section Iteration**:
   - The pipeline maps over `page.sections` and passes each object to `<SectionResolver section={section} />`.
4. **Dynamic Rendering**:
   - `SectionResolver` consults the `SectionRegistry` using `section.layout` (e.g., `'hero'`, `'grid'`).
   - If a match is found, the specific React component (e.g., `Hero`) is instantiated and passed the raw `section` data as props.
   - If not found, an `<UnknownComponentFallback>` is rendered to fail gracefully without crashing the UI.

## How New Sections Are Registered

To add a new reusable component to the platform:

1. **Create the Component**: Build the component in `packages/ui/src/sections/MySection/MySection.tsx`.
2. **Define Metadata**: Export `MySectionMetadata` containing its icon, name, and default configuration.
3. **Export**: Ensure it is exported from `packages/ui/src/sections/index.ts`.
4. **Update Schema**: Add the new section type alias (e.g., `'mySection'`) to the `layout` enum within `packages/types/src/schema/section.ts` so the validation engine accepts it.
5. **Register**: Inside `apps/website-renderer/src/registry.ts`, map the string key to the React component:
   ```typescript
   registry.register('mySection', MySection as any);
   ```

Following these steps guarantees the component is dynamically accessible to the builder engine, CMS, and rendering pipeline without requiring hardcoded imports per page.
