# Application Shell Documentation

## Overview
The Application Shell is a shared, robust wrapper designed to provide a consistent foundational layout and provider context across all enterprise applications in the Restaurant Experience Platform (Website Builder, CMS, Admin, Customer Website, Website Renderer, Widget Playground). It is fully decoupled from business logic and strictly handles layout, themes, global feedback, and error boundaries.

## Location
`packages/ui/src/application-shell/`

## Components Available

### Core Providers & Boundaries
- **`ApplicationShell`**: The root wrapper. It orchestrates `BrowserRouter`, `ErrorBoundary`, `LoadingBoundary`, and `ProviderComposition`.
- **`ProviderComposition`**: A utility to flatten deeply nested providers into a clean component tree.
- **`ThemeIntegration` (`ThemeProvider`)**: Manages light/dark mode states and handles data-attributes for Bootstrap/SCSS design system integrations.
- **`GlobalToastSystem` (`ToastProvider`)**: Centralized imperative toast messaging system. Accessible via `useToast()`.
- **`ModalHost` (`ModalProvider`)**: Centralized imperative modal rendering. Accessible via `useModal()`.
- **`DrawerHost` (`DrawerProvider`)**: Centralized imperative drawer/offcanvas rendering. Accessible via `useDrawer()`.
- **`ErrorBoundary`**: Class-based React error boundary with fallback UI support.
- **`LoadingBoundary`**: Functional component leveraging React `Suspense` for lazy-loaded code-splitting boundaries.

### Layout Components
- **`SidebarLayout`**: Responsive two-column layout with a fixed or collapsible sidebar and scrollable main content.
- **`HeaderLayout`**: Shared top navigation layout with slots for branding, navigation links, and user actions.
- **`FooterLayout`**: Standardized footer boundary.
- **`BreadcrumbSystem`**: Dynamic URL-based breadcrumb generation integrating seamlessly with `react-router-dom`.
- **`PageContainer`**: High-level wrapper handling page padding, fluidity, and standardized max-widths.
- **`ContentContainer`**: Max-width limited text container suitable for forms, articles, and settings views.

## Architecture Guidelines
- **Strict Separation**: The shell assumes NO knowledge of authentication state, GraphQL/REST APIs, or business models.
- **Dependency Injection**: All features inside the shell are exposed via `children` props or Context APIs.
- **Framework Constraints**: Utilizes `react-router-dom` for routing, `react-bootstrap` for foundational layout math, and strict TypeScript.
