# User Journeys

## Purpose
To map out the step-by-step experience a user takes to achieve specific goals within the platform.

## Business Context
Understanding the macro-level flows highlights friction points and ensures that all necessary features (across different modules) are integrated smoothly to deliver business value.

## Goals
- Validate the completeness of the feature set against real-world use cases.
- Provide QA engineers with the foundation for End-to-End (E2E) testing scenarios.

## Detailed Explanation
User journeys bridge the gap between abstract features and concrete user interactions, tracing the path from intent to resolution.

## Key Journeys

### Journey 1: AI-Assisted Site Generation (Busy Bob)
| Step | User Action | System Response |
|------|-------------|-----------------|
| 1 | Enters restaurant name and cuisine type. | Invokes AI Website Generator. |
| 2 | Selects "Generate Website". | AI builds 3 theme variations with placeholder copy and layout. |
| 3 | Chooses preferred theme. | Loads the Website Builder with the selected Template and Theme. |
| 4 | Clicks "Publish". | Website Renderer compiles the site; deploys to edge CDN with SSL. |

### Journey 2: Menu Update and SEO (Marketing Mary)
| Step | User Action | System Response |
|------|-------------|-----------------|
| 1 | Modifies a menu item price in the existing POS. | POS emits a webhook to the Restaurant CMS. |
| 2 | Logs into RXP CMS to add SEO metadata to the item. | AI Content Generator suggests SEO-optimized description. |
| 3 | Approves the description and clicks save. | Website Renderer invalidates the cache; live site updates instantly. |

## Future Roadmap
- Documenting the journey for a developer using the Widget SDK to publish a custom integration.

## Assumptions
- The AI generation process takes less than 30 seconds to prevent user drop-off.
- Cache invalidation across the global edge network takes less than 1 minute.

## Risks
- If the POS-to-CMS sync fails, the user journey is broken, leading to customer distrust.\n