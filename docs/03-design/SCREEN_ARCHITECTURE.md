# Screen Architecture

## Overview
The Screen Architecture defines the visual and structural hierarchy of all interfaces within the Restaurant Experience Platform (RXP).

## Screen Hierarchy
1. **Public Layer**
   - Authentication (Login, Register, Forgot Password)
   - Customer Website (Home, Menu, Checkout, Order Tracking)
2. **Management Layer (Admin Portal)**
   - Dashboard (Analytics, Overview)
   - Content Management (CMS, Media Library, Blog)
   - Operations (Multi Branch, Restaurant Settings, Domains, Publishing)
3. **Creation Layer (Studio)**
   - Website Builder (Visual Editor, Theme Configurator)
   - AI Assistant (Prompt Interface, Generation Preview)
   - Widget Playground (Widget Configurator, Preview)
4. **Account Layer**
   - Customer Portal (Order History, Saved Payments, Profile)

## Screen Dependency Diagram (Markdown)
```mermaid
graph TD
    Auth[Auth Screen] --> Admin[Admin Dashboard]
    Auth --> Cust[Customer Portal]
    Admin --> CMS[CMS Menu Screen]
    Admin --> Builder[Website Builder Screen]
    Builder --> Media[Media Library Modal]
    Builder --> AI[AI Assistant Drawer]
    CMS --> Settings[Restaurant Settings]
    Cust --> Tracking[Order Tracking Screen]
```\n