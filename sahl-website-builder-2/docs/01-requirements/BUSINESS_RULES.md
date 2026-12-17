# Business Rules

## Overview
Business Rules govern the logical boundaries and constraints of the RXP.

## Global Rules
- **BR-01**: A tenant cannot publish a website without a verified custom domain or an active RXP subdomain.
- **BR-02**: All financial transactions must be routed through the approved Payment Integration gateway; no PCI data may touch the RXP database.
- **BR-03**: Changes made in the POS must be reflected in the CMS within 60 seconds (Service Level Agreement).
- **BR-04**: A restaurant branch cannot accept digital orders if the "Accepting Orders" toggle is disabled in Restaurant Settings, regardless of operating hours.
- **BR-05**: AI Website Generation requires at minimum the Restaurant Name and Cuisine Type to proceed.\n