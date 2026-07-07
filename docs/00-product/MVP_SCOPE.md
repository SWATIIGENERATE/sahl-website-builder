# MVP Scope

## Purpose
To define the absolute minimum set of features required to launch the first version of the platform and deliver immediate business value.

## Business Context
To secure market share and begin generating ARR, we must release a functional product quickly. The MVP focuses on the highest-value, highest-risk features while deferring complex enterprise capabilities.

## Goals
- Ensure a fast time-to-market.
- Focus engineering efforts on core infrastructure (Builder, CMS, Renderer).
- Prevent scope creep during initial development sprints.

## Detailed Explanation
The MVP will target independent restaurant owners ("Busy Bob"), focusing on rapid onboarding via AI and seamless one-way menu synchronization from the existing POS.

## MVP Inclusions
| Module | MVP Features |
|--------|--------------|
| **Website Builder** | 3 static templates, basic color/font overrides via Theme Engine, logo upload. |
| **Restaurant CMS** | One-way sync from POS (Menu, Prices), basic text/image editing. |
| **Website Renderer** | Server-Side Rendering (SSR) to a proprietary subdomain (e.g., `brand.rxp.com`). |
| **AI Generators** | Auto-generate "Home" and "About Us" copy based on cuisine. |
| **SEO / Analytics** | Basic Google Analytics integration, static meta tags. |

## Future Roadmap
- Post-MVP (V1.1) will introduce custom domain mapping, the Widget SDK, and advanced multi-location CMS features.

## Assumptions
- Early adopters will accept subdomain hosting (`brand.rxp.com`) for the initial beta period.
- 3 high-quality templates are sufficient to cover 80% of independent restaurant use cases.

## Risks
- The MVP may lack the advanced features required to migrate larger franchise customers immediately.
- The AI copy generation may require significant manual tuning by the user if the prompt engineering is weak.\n