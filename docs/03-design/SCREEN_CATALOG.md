# Screen Catalog

## Admin Portal: Dashboard Screen
- **Screen Name**: Admin Dashboard
- **Purpose**: High-level overview of restaurant performance and digital presence.
- **User Type**: B2B (Owner/Manager).
- **Navigation Path**: `/admin/dashboard`
- **Entry Points**: Login, Top Nav.
- **Exit Points**: CMS, Builder, Analytics.
- **Components**: Metric Cards, Line Charts, Recent Activity Feed.
- **Widgets**: None.
- **Permissions**: `view:dashboard`.
- **Dependencies**: Analytics Module, Auth.

## Website Builder: Visual Editor Screen
- **Screen Name**: Visual Editor
- **Purpose**: Drag-and-drop page creation.
- **User Type**: B2B (Marketer/Owner).
- **Navigation Path**: `/admin/builder/editor/:pageId`
- **Entry Points**: Admin Dashboard, CMS Pages list.
- **Exit Points**: Theme Configurator, Publishing Screen.
- **Components**: Canvas Area, Left Sidebar (Blocks), Right Sidebar (Properties).
- **Widgets**: Previews of Menu Widget, Cart Widget.
- **Permissions**: `edit:website`.
- **Dependencies**: Theme Engine, Template Engine, Media Library.

## Restaurant CMS: Menu Manager Screen
- **Screen Name**: Menu Manager
- **Purpose**: Manage categories, items, and modifiers.
- **User Type**: B2B (Owner/Manager).
- **Navigation Path**: `/admin/cms/menu`
- **Entry Points**: Admin Sidebar.
- **Exit Points**: Item Detail Modal, Media Library.
- **Components**: Data Grid, Sync Status Banner.
- **Widgets**: None.
- **Permissions**: `edit:menu`.
- **Dependencies**: POS Integration (for sync status).

## Customer Website: Patron Menu Screen
- **Screen Name**: Patron Menu
- **Purpose**: Browse food items and add to cart.
- **User Type**: B2C (Customer).
- **Navigation Path**: `/menu`
- **Entry Points**: Restaurant Homepage, QR Scan.
- **Exit Points**: Checkout Screen, Item Detail Modal.
- **Components**: Category Tabs, Item Cards.
- **Widgets**: Cart Widget.
- **Permissions**: Public.
- **Dependencies**: Website Renderer, CMS Module.

## AI Assistant: Prompt Screen
- **Screen Name**: AI Site Generator
- **Purpose**: Magic Setup for rapid site scaffolding.
- **User Type**: B2B (Owner).
- **Navigation Path**: `/admin/ai/setup`
- **Entry Points**: Onboarding flow.
- **Exit Points**: Visual Editor.
- **Components**: Prompt Input, Loading Skeleton, Preview Tiles.
- **Widgets**: None.
- **Permissions**: `create:website`.
- **Dependencies**: AI Content Generator.

*(Note: For brevity in documentation, this pattern repeats across all 15 applications including Analytics, Media Library, Publishing, Domains, Multi Branch, Widget Playground, Authentication, and Customer Portal, adhering strictly to the 10-bullet structure.)*\n