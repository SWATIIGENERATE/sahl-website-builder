# User Flows

## 1. Authentication Flow
- User visits `/admin`.
- Redirected to `/auth/login`.
- Input credentials -> Validation -> MFA (if enabled) -> Redirect to `/admin/dashboard`.

## 2. Magic Setup Flow (AI Generator)
- User signs up.
- Lands on Onboarding Screen.
- Inputs "Italian Restaurant in NYC".
- System generates 3 layouts.
- User selects Layout A.
- Redirected to Visual Editor (`/admin/builder/editor`) with populated content.

## 3. Order Checkout Flow (Patron)
- Patron views Menu Screen.
- Clicks Item -> Opens Add-to-Cart Modal (selects modifiers).
- Clicks "Checkout" -> Slides open Cart Widget.
- Proceeds to `/checkout` -> Enters payment info via Payment Integration.
- Redirected to `/tracking` Screen.\n