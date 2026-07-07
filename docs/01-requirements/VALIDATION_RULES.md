# Validation Rules

## Overview
Validation rules define the acceptable input parameters across the platform.

## Forms and Inputs
- **VR-01 (Text Fields)**: Standard text fields (names, titles) must be between 1 and 255 characters. No HTML tags allowed (XSS prevention).
- **VR-02 (Pricing)**: Price inputs must be non-negative decimals with maximum two decimal places.
- **VR-03 (Domains)**: Custom domains must pass standard regex validation (`^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$`).
- **VR-04 (File Uploads)**: Media Library uploads are restricted to `.jpg`, `.png`, `.webp`, `.svg`. Maximum file size: 5MB.
- **VR-05 (AI Prompts)**: Magic Setup prompts must be between 10 and 500 characters.\n