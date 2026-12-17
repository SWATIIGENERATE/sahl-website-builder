# Out of Scope

## Purpose
To explicitly state what the Restaurant Experience Platform will *not* do, ensuring a clear architectural boundary.

## Business Context
As an extension of an existing, mature Restaurant Operating System, it is critical not to duplicate operational logic. The RXP is strictly a presentation, marketing, and content layer.

## Goals
- Avoid duplicating logic that belongs in the POS, KDS, or Order Management systems.
- Maintain a single source of truth for transactional data.

## Detailed Explanation
Any feature that involves financial transactions, inventory lifecycle, or kitchen routing is strictly out of scope for the RXP. The platform will interface with these systems but will not manage their state.

## Explicitly Excluded Domains
| Domain | Correct System of Record | Reason for Exclusion |
|--------|--------------------------|----------------------|
| **Payment Processing** | Existing POS / Payment Gateway | RXP will embed checkout flows but will not store PCI data or process cards natively. |
| **Order Routing (KDS)**| Kitchen Operations System | RXP captures the order via QR/Web; routing to the kitchen is handled by the backend. |
| **Inventory Mgmt** | Back-of-House System | RXP reads "Out of Stock" status but does not manage stock counts or recipe deduction. |
| **Reservation Logic** | Existing Table Management | RXP will embed reservation widgets but will not calculate table availability. |

## Future Roadmap
- If the broader company acquires a CRM or Loyalty product, RXP will integrate via the Widget SDK rather than building bespoke loyalty engines.

## Assumptions
- Existing operational APIs are capable of exposing the necessary data (e.g., stock status) to the RXP in real-time.

## Risks
- If the boundary is poorly enforced, engineers might accidentally build operational logic into the CMS, creating data silos.\n