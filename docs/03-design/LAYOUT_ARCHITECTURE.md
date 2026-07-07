# Layout Architecture

## Layout Hierarchy
1. Root Application Shell
2. Global Layouts (Admin vs Customer vs Auth)
3. Page Layouts (Dashboard, Canvas, Grid)
4. Reusable Section Layouts

## Global Layouts
- **AuthLayout**: Centered card, branded background, no navigation.
- **AdminLayout**: Fixed left sidebar, fixed top header, scrollable main content area.
- **BuilderLayout**: Edge-to-edge canvas, collapsible left/right toolbars, fixed top action bar.
- **CustomerLayout**: Fluid width or containerized main content, sticky Top Navigation, Footer.

## Reusable Layouts
- **DataGrid Layout**: Standardized layout for CMS list views (Search bar top left, Action buttons top right, paginated table).
- **Split View Layout**: 50/50 split used for settings and onboarding screens (Text on left, Form on right).

## Reusable Modals
- **Confirm Action Modal**: Standardized Delete/Publish confirmation.
- **Item Detail Modal**: Used in CMS for editing a single entity, and in Customer Web for selecting modifiers.

## Reusable Drawers (Slide-outs)
- **Cart Drawer**: Slides from right on Customer Website.
- **Notifications Drawer**: Slides from right on Admin Top Nav.

## Reusable Side Panels
- **Properties Panel**: Used in the Website Builder and Theme Configurator.
- **AI Assistant Panel**: Slides alongside the Builder to provide context-aware chat prompts.

## Reusable Dialogs
- **Session Timeout Dialog**: Prompts user for re-authentication.
- **Branch Selector Dialog**: Appears globally when a user switches context between restaurant locations.\n