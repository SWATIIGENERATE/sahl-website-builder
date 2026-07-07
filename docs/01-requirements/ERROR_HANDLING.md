# Error Handling

## Overview
Standardized error handling ensures a consistent user experience during system failures.

## Frontend Error States
- **Validation Errors**: Displayed inline below the respective input field in red text.
- **Network/Timeout Errors**: Displayed as a transient "Toast" notification (e.g., "Unable to save changes. Please check your connection.").
- **Critical System Failures**: Display a full-screen "Oops! Something went wrong" Fallback UI with a correlation ID for support.

## Backend Error Codes
- **400 Bad Request**: Used for failed validation rules (VR-01 to VR-05).
- **401 Unauthorized**: Missing or invalid JWT. Forces a redirect to the login screen.
- **403 Forbidden**: Valid JWT, but insufficient permissions (see PERMISSIONS.md).
- **404 Not Found**: Resource does not exist (e.g., invalid Tenant ID).
- **429 Too Many Requests**: Triggered when AI generation limits are exceeded.
- **500 Internal Server Error**: Catch-all for unhandled exceptions.\n