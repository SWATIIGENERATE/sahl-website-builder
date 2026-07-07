# Information Architecture

## Overview
The Information Architecture (IA) dictates how data is organized, grouped, and accessed by various user types within the platform.

## Global Taxonomies
1. **Tenant Isolation**: Every resource (Menu, Page, Image, Order) belongs strictly to a Tenant ID.
2. **Branching**: Resources can be Global (apply to all branches) or Local (branch-specific overrides).

## Sitemaps
### B2B Admin Sitemap
Organized by functional domain (Content vs. Design vs. Ops).
- Content -> CMS, Media, Blog.
- Design -> Builder, AI Generator, Themes.
- Ops -> Settings, Domains, Publishing.

### B2C Patron Sitemap
Organized for conversion speed.
- Entry -> Menu exploration -> Cart -> Checkout -> Tracking.\n