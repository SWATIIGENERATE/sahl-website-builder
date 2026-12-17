# Permissions

## Overview
Granular permissions mapped to the roles defined in `USER_ROLES.md`.

## Permission Matrix (Partial)
| Permission Key | Description | Owner | Manager | Editor | Patron |
|----------------|-------------|-------|---------|--------|--------|
| `website:publish` | Deploy site to edge CDN | Yes | No | Yes | No |
| `cms:edit` | Modify menus and content | Yes | Yes | Yes | No |
| `settings:billing` | View/edit subscription | Yes | No | No | No |
| `pos:sync` | Trigger manual POS sync | Yes | Yes | No | No |
| `order:create` | Submit a new order | No | No | No | Yes |\n