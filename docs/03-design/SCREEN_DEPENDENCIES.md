# Screen Dependencies

## Context State Dependencies
Screens within the RXP heavily rely on shared state contexts to function correctly.

## Matrix of Dependencies
- **Visual Editor Screen** requires **Theme State** and **Tenant Context**. It will not render without a resolved Tenant ID.
- **Patron Menu Screen** requires **Branch Context** (Location). If the restaurant has multiple branches, a location picker modal must precede the menu rendering.
- **Checkout Screen** requires **Cart State**. If the cart is empty, the Checkout screen redirects back to the Menu screen.
- **Analytics Dashboard Screen** requires **Date Range Context**.

## Blocking Dependencies
- The **Publishing Screen** is blocked if the **Domains Screen** hasn't successfully verified DNS settings.
- The **AI Prompt Screen** relies entirely on the external LLM API; if unavailable, it gracefully degrades to manual **Visual Editor** selection.\n