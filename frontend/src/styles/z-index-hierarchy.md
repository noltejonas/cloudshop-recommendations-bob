# Z-Index Hierarchy

This document defines the z-index layering system for CloudShop to prevent conflicts.

## Z-Index Layers

### Base Layer (0-99)
- `0`: Default page content
- `1`: App background pattern (App.scss)

### Navigation Layer (1000-1099)
- `1000`: Main header (ModernHeader.scss)
- `1001`: User dropdown menu (ModernHeader.scss)
- `999`: Secondary navigation (ModernHeader.scss)
- `999`: User menu overlay (ModernHeader.scss)
- `998`: Mobile menu overlay (ModernHeader.scss)

### UI Components (1100-1999)
- `1500`: Cookie consent banner (CookieConsent.scss)

### Modals & Overlays (2000-2999)
- `2000`: Newsletter modal (NewsletterModal.scss)
- `2100`: Toast notifications (Toast.scss - if needed)

### Critical UI (10000+)
- `10000`: Skip-to-content link (App.scss)

## Rules

1. **Never use arbitrary z-index values** - Always reference this hierarchy
2. **Modals should be above navigation** - Use 2000+ range
3. **Sticky headers use 1000 range** - Keeps them below modals
4. **Accessibility elements are highest** - Skip links at 10000
5. **Leave gaps between layers** - Allows for future additions

## Common Issues

### Header Covering Content
- **Problem**: Header z-index too high (was 8000)
- **Solution**: Reduced to 1000 to allow modals to appear above

### Modal Behind Header
- **Problem**: Modal z-index lower than header
- **Solution**: Modals use 2000+ range, well above navigation

### Dropdown Menu Issues
- **Problem**: Dropdown appears behind other elements
- **Solution**: Dropdown at 1001, just above header at 1000

## Testing Checklist

- [ ] Header stays on top when scrolling
- [ ] User dropdown appears above header
- [ ] Newsletter modal appears above everything except skip-link
- [ ] Cookie consent appears above content but below modals
- [ ] Mobile menu overlay works correctly
- [ ] No z-index conflicts between components