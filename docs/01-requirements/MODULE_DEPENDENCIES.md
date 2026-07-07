# Module Dependencies

## Module Dependency Diagram (Markdown)
```mermaid
graph TD
    %% Presentation
    WB[Website Builder] --> TE[Template Engine]
    WB --> ThE[Theme Engine]
    WR[Website Renderer] --> CMS[Restaurant CMS]
    WR --> ThE
    WR --> TE

    %% Content & Ops
    CMS --> POS[POS Integration]
    CMS --> ML[Media Library]
    
    %% AI
    AIW[AI Website Generator] --> WB
    AIC[AI Content Generator] --> CMS

    %% Widgets
    CW[Checkout Widget] --> CartW[Cart Widget]
    CW --> PI[Payment Integration]
    CartW --> MW[Menu Widget]
    MW --> CMS

    %% Infra
    Auth[Authentication] --> MT[Multi Tenant]
    AP[Admin Portal] --> Auth
```

## Dependency Rules
- **Strict Unidirectional Flow**: The Website Renderer consumes the CMS; it never writes to it.
- **Infrastructure Core**: Almost all modules depend on Multi Tenant and Authentication implicitly.\n