# CloudShop E-Commerce - Parallel Sprint Prompts

Diese Prompts ermöglichen es dir, mehrere Sprints parallel in separaten Chats zu bearbeiten und so schnell ein perfektes Design zu erstellen.

---

## 🎯 SPRINT 2: Enhanced Product Cards

**Ziel:** Erweitere die ProductTile-Komponente mit Wishlist, Ratings und Quick-View Funktionalität.

### Prompt:

```
CloudShop E-Commerce Frontend - Sprint 2: Enhanced Product Cards

KONTEXT:
- React + TypeScript + Carbon Design System
- Bestehende ProductTile: frontend/src/components/ProductTile.tsx
- Bestehende SCSS: frontend/src/components/ProductTile.scss
- Cart Context bereits implementiert: frontend/src/contexts/CartContext.tsx

AUFGABE:
Erweitere die ProductTile-Komponente mit folgenden Features:

1. WISHLIST BUTTON (Herz-Icon)
   - Position: Oben rechts auf dem Produktbild
   - States: Leer (outline) / Gefüllt (solid)
   - Animation: Pop-Effekt beim Klick
   - Erstelle WishlistContext analog zu CartContext
   - localStorage Persistenz

2. STAR RATING SYSTEM
   - 5 Sterne unter dem Produktnamen
   - Durchschnittsbewertung anzeigen (z.B. 4.5/5)
   - Anzahl der Bewertungen (z.B. "(127)")
   - Gelbe Sterne mit Hover-Effekt

3. QUICK VIEW MODAL
   - Button: Auge-Icon neben "Add to Cart"
   - Modal mit größerem Produktbild
   - Produktdetails, Beschreibung
   - Quantity Selector
   - "Add to Cart" direkt aus Modal
   - Schließen mit X oder Overlay-Click

4. SALE BADGE
   - Wenn Produkt reduziert: Roter Badge "SALE -20%"
   - Position: Oben links auf Produktbild
   - Durchgestrichener Originalpreis

5. STOCK STATUS
   - Grüner Punkt + "In Stock" wenn verfügbar
   - Roter Punkt + "Out of Stock" wenn nicht verfügbar
   - Gelber Punkt + "Only 3 left" bei niedrigem Bestand

DESIGN REQUIREMENTS:
- Folge dem bestehenden Design-System (siehe MODERN_ECOMMERCE_DESIGN_PLAN.md)
- Verwende Carbon Icons: @carbon/icons-react
- Smooth Animationen (0.2s ease)
- Mobile-responsive
- Accessibility (ARIA labels)

DATEIEN ZU ERSTELLEN/ÄNDERN:
- frontend/src/contexts/WishlistContext.tsx (NEU)
- frontend/src/components/ProductTile.tsx (ERWEITERN)
- frontend/src/components/ProductTile.scss (ERWEITERN)
- frontend/src/components/QuickViewModal.tsx (NEU)
- frontend/src/components/QuickViewModal.scss (NEU)
- frontend/src/types/index.ts (Rating, Stock hinzufügen)

Implementiere alle Features vollständig und teste sie.
```

---

## 🔍 SPRINT 3: Advanced Filtering & Navigation

**Ziel:** Implementiere ein professionelles Filter-System mit Sidebar, Sortierung und Breadcrumbs.

### Prompt:

```
CloudShop E-Commerce Frontend - Sprint 3: Advanced Filtering & Navigation

KONTEXT:
- React + TypeScript + Carbon Design System
- Bestehende RecommendationsPage: frontend/src/pages/RecommendationsPage.tsx
- Aktuelle Filter: Nur Kategorie-Tags
- ModernHeader mit sekundärer Navigation bereits vorhanden

AUFGABE:
Implementiere ein vollständiges Filter- und Navigations-System:

1. FILTER SIDEBAR (Links)
   - Collapsible Sections:
     * Kategorien (Checkboxen)
     * Preisspanne (Range Slider)
     * Bewertung (Sterne-Filter)
     * Marken (Checkboxen mit Suche)
     * Verfügbarkeit (In Stock / On Sale)
   - "Clear All Filters" Button
   - Anzahl der aktiven Filter anzeigen
   - Mobile: Drawer von links

2. SORT DROPDOWN
   - Position: Oben rechts über Produkten
   - Optionen:
     * Relevanz (Standard)
     * Preis: Niedrig → Hoch
     * Preis: Hoch → Niedrig
     * Bewertung
     * Neueste zuerst
     * Bestseller

3. ACTIVE FILTERS DISPLAY
   - Chips unter der Sortierung
   - Zeige alle aktiven Filter als Tags
   - X zum Entfernen einzelner Filter
   - "Clear all" Link

4. BREADCRUMBS
   - Position: Über dem Seitentitel
   - Format: Home > Electronics > Laptops
   - Klickbar für Navigation
   - Carbon Breadcrumb Component

5. PAGINATION
   - Position: Unten nach Produkten
   - Zeige: "Showing 1-12 of 48 products"
   - Prev/Next Buttons
   - Seitenzahlen (1, 2, 3, ..., 10)
   - Items per page Selector (12, 24, 48)

6. VIEW TOGGLE
   - Grid View (Standard, 4 Spalten)
   - List View (1 Spalte, horizontal)
   - Icons: Grid / List

DESIGN REQUIREMENTS:
- Sticky Sidebar beim Scrollen
- Smooth Transitions
- Loading States während Filterung
- URL Query Parameters für Filter (z.B. ?category=electronics&price=0-100)
- Responsive: Sidebar wird zu Drawer auf Mobile

DATEIEN ZU ERSTELLEN/ÄNDERN:
- frontend/src/components/FilterSidebar/FilterSidebar.tsx (NEU)
- frontend/src/components/FilterSidebar/FilterSidebar.scss (NEU)
- frontend/src/components/SortDropdown.tsx (NEU)
- frontend/src/components/ActiveFilters.tsx (NEU)
- frontend/src/components/Pagination.tsx (NEU)
- frontend/src/pages/RecommendationsPage.tsx (ERWEITERN)
- frontend/src/hooks/useFilters.ts (NEU - Custom Hook)

Implementiere alle Features mit URL-Synchronisation.
```

---

## 🛒 SPRINT 4: Checkout Flow & Order Management

**Ziel:** Implementiere einen vollständigen Checkout-Prozess mit Bestellverwaltung.

### Prompt:

```
CloudShop E-Commerce Frontend - Sprint 4: Checkout Flow & Order Management

KONTEXT:
- React + TypeScript + Carbon Design System
- CartContext bereits implementiert: frontend/src/contexts/CartContext.tsx
- CartDrawer vorhanden: frontend/src/components/Cart/CartDrawer.tsx
- Backend API läuft auf localhost:3000

AUFGABE:
Implementiere einen vollständigen Checkout-Flow:

1. CHECKOUT PAGE (Multi-Step)
   - Step 1: Shipping Address
     * Formular: Name, Straße, PLZ, Stadt, Land
     * "Save as default" Checkbox
     * Adressbuch (gespeicherte Adressen)
   
   - Step 2: Payment Method
     * Kreditkarte (Stripe-ähnliches UI)
     * PayPal Button
     * Rechnung (für B2B)
     * Sichere Eingabe (Card Number, CVV, Expiry)
   
   - Step 3: Review & Confirm
     * Zusammenfassung aller Daten
     * Produktliste mit Bildern
     * Subtotal, Versand, Steuern, Total
     * "Place Order" Button
   
   - Progress Indicator oben (1 → 2 → 3)
   - "Back" und "Continue" Buttons
   - Validierung bei jedem Step

2. ORDER CONFIRMATION PAGE
   - Erfolgs-Animation (Checkmark)
   - Bestellnummer
   - Geschätzte Lieferzeit
   - Zusammenfassung
   - "Track Order" Button
   - "Continue Shopping" Button
   - Email-Bestätigung Hinweis

3. ORDER HISTORY PAGE
   - Liste aller Bestellungen
   - Sortierung: Neueste zuerst
   - Filter: Status (All, Pending, Shipped, Delivered)
   - Jede Bestellung zeigt:
     * Order ID
     * Datum
     * Status Badge (farbcodiert)
     * Gesamtbetrag
     * Anzahl Items
     * "View Details" Button

4. ORDER DETAILS PAGE
   - Vollständige Bestellinformationen
   - Tracking-Informationen
   - Timeline (Bestellt → Verpackt → Versandt → Zugestellt)
   - Produktliste mit Bildern
   - Lieferadresse
   - Zahlungsmethode
   - "Download Invoice" Button
   - "Reorder" Button

5. CART ENHANCEMENTS
   - Promo Code Eingabe
   - Geschenkverpackung Option
   - Versandkosten-Rechner
   - "Save for Later" Feature
   - Estimated Delivery Date

BACKEND INTEGRATION:
- POST /api/orders - Bestellung erstellen
- GET /api/orders - Bestellungen abrufen
- GET /api/orders/:id - Bestelldetails
- POST /api/orders/:id/cancel - Bestellung stornieren

DESIGN REQUIREMENTS:
- Carbon Form Components
- Validierung mit Fehlermeldungen
- Loading States
- Success/Error Notifications
- Mobile-optimiert
- Accessibility

DATEIEN ZU ERSTELLEN:
- frontend/src/pages/CheckoutPage.tsx (NEU)
- frontend/src/pages/CheckoutPage.scss (NEU)
- frontend/src/pages/OrderConfirmationPage.tsx (NEU)
- frontend/src/pages/OrderHistoryPage.tsx (NEU)
- frontend/src/pages/OrderDetailsPage.tsx (NEU)
- frontend/src/components/Checkout/ShippingForm.tsx (NEU)
- frontend/src/components/Checkout/PaymentForm.tsx (NEU)
- frontend/src/components/Checkout/OrderSummary.tsx (NEU)
- frontend/src/components/Checkout/ProgressIndicator.tsx (NEU)
- frontend/src/contexts/OrderContext.tsx (NEU)
- frontend/src/services/orderApi.ts (NEU)

Implementiere den kompletten Flow mit Backend-Integration.
```

---

## ✨ SPRINT 5: Polish, Footer & Performance

**Ziel:** Finalisiere das Design mit Footer, Newsletter, Performance-Optimierung und Accessibility.

### Prompt:

```
CloudShop E-Commerce Frontend - Sprint 5: Polish, Footer & Performance

KONTEXT:
- React + TypeScript + Carbon Design System
- Alle vorherigen Sprints sind implementiert
- App läuft auf localhost:3001

AUFGABE:
Finalisiere die App mit professionellem Polish:

1. FOOTER COMPONENT
   - 4 Spalten:
     * Company (About, Careers, Press, Blog)
     * Customer Service (Contact, FAQ, Shipping, Returns)
     * Legal (Privacy, Terms, Cookies, Imprint)
     * Follow Us (Social Media Icons)
   
   - Newsletter Signup:
     * Email Input + Subscribe Button
     * "Get 10% off your first order"
     * Success/Error Messages
   
   - Payment Icons (Visa, Mastercard, PayPal, etc.)
   - Copyright Notice
   - Language/Currency Selector
   - Sticky Footer (immer am unteren Rand)

2. NEWSLETTER MODAL
   - Popup nach 30 Sekunden oder beim Exit Intent
   - Großes Bild + Angebot
   - Email Input
   - "No thanks" Link
   - Cookie speichern (nicht erneut zeigen)

3. LOADING STATES
   - Skeleton Screens für Produktlisten
   - Spinner für Buttons
   - Progress Bar für Checkout
   - Shimmer-Effekt für Bilder

4. ERROR HANDLING
   - 404 Page (Not Found)
   - 500 Page (Server Error)
   - Network Error Boundary
   - Retry Buttons
   - Friendly Error Messages

5. PERFORMANCE OPTIMIERUNG
   - React.lazy() für Code Splitting
   - Image Lazy Loading (bereits vorhanden)
   - Memoization (useMemo, useCallback)
   - Virtual Scrolling für lange Listen
   - Service Worker für Offline Support
   - Lighthouse Score > 90

6. ACCESSIBILITY (A11Y)
   - ARIA Labels überall
   - Keyboard Navigation
   - Focus States
   - Screen Reader Support
   - Color Contrast Check (WCAG AA)
   - Skip to Content Link

7. ANIMATIONS & MICRO-INTERACTIONS
   - Page Transitions (Fade In)
   - Hover Effects (Scale, Shadow)
   - Button Ripple Effect
   - Toast Notifications (Success, Error, Info)
   - Confetti bei Bestellung
   - Smooth Scroll

8. SEO OPTIMIZATION
   - Meta Tags (Title, Description)
   - Open Graph Tags
   - Structured Data (JSON-LD)
   - Sitemap
   - Robots.txt

9. COOKIE CONSENT BANNER
   - GDPR-konform
   - "Accept All" / "Reject All" / "Customize"
   - Cookie Settings Modal
   - Speichern der Präferenzen

10. HELP & SUPPORT
    - Floating Chat Button (unten rechts)
    - FAQ Accordion
    - Contact Form
    - Live Chat Integration (z.B. Intercom)

DESIGN REQUIREMENTS:
- Konsistentes Design-System
- Smooth Animations (60fps)
- Mobile-first
- Dark Mode Support (Optional)
- Print Styles für Rechnungen

DATEIEN ZU ERSTELLEN/ÄNDERN:
- frontend/src/components/Footer/Footer.tsx (NEU)
- frontend/src/components/Footer/Footer.scss (NEU)
- frontend/src/components/NewsletterModal.tsx (NEU)
- frontend/src/components/CookieConsent.tsx (NEU)
- frontend/src/components/ErrorBoundary.tsx (NEU)
- frontend/src/pages/NotFoundPage.tsx (NEU)
- frontend/src/pages/ErrorPage.tsx (NEU)
- frontend/src/components/SkeletonLoader.tsx (NEU)
- frontend/src/components/Toast.tsx (NEU)
- frontend/src/hooks/useToast.ts (NEU)
- frontend/src/App.tsx (OPTIMIEREN)
- frontend/public/manifest.json (PWA)
- frontend/public/robots.txt (NEU)

TESTING:
- Lighthouse Audit durchführen
- Accessibility Audit (axe DevTools)
- Cross-Browser Testing
- Mobile Testing (iOS/Android)
- Performance Profiling

Implementiere alle Features und optimiere die App für Production.
```

---

## 🧪 BONUS SPRINT: Testing & Documentation

**Ziel:** Vollständige Test-Coverage und professionelle Dokumentation.

### Prompt:

```
CloudShop E-Commerce Frontend - Bonus Sprint: Testing & Documentation

KONTEXT:
- Alle 5 Sprints sind implementiert
- React + TypeScript + Carbon Design System
- Playwright bereits installiert

AUFGABE:
Erstelle umfassende Tests und Dokumentation:

1. UNIT TESTS (Jest + React Testing Library)
   - Alle Komponenten testen
   - Context Provider testen
   - Custom Hooks testen
   - Utility Functions testen
   - Coverage > 80%

2. INTEGRATION TESTS
   - User Flows testen
   - API Integration testen
   - Form Submissions testen
   - Navigation testen

3. E2E TESTS (Playwright)
   - Complete Shopping Flow
   - Checkout Process
   - Order Management
   - Filter & Search
   - Mobile Tests

4. VISUAL REGRESSION TESTS
   - Screenshot Tests
   - Component Snapshots
   - Cross-Browser Screenshots

5. PERFORMANCE TESTS
   - Lighthouse CI
   - Bundle Size Monitoring
   - Load Time Tests

6. DOCUMENTATION
   - README.md (Setup, Development, Deployment)
   - ARCHITECTURE.md (System Design)
   - COMPONENTS.md (Component Library)
   - API.md (Backend Endpoints)
   - DEPLOYMENT.md (Production Guide)
   - CONTRIBUTING.md (Development Guidelines)
   - Storybook für Components

7. CODE QUALITY
   - ESLint Rules
   - Prettier Config
   - Husky Pre-commit Hooks
   - TypeScript Strict Mode
   - SonarQube Analysis

Implementiere alle Tests und erstelle professionelle Dokumentation.
```

---

## 📋 Verwendung der Prompts

### Parallel-Strategie:

1. **Starte 5 separate Chats** (einen pro Sprint)
2. **Kopiere den jeweiligen Prompt** in jeden Chat
3. **Arbeite parallel** an verschiedenen Features
4. **Merge die Ergebnisse** am Ende zusammen

### Reihenfolge-Empfehlung:

- **Zuerst:** Sprint 2 & 3 (unabhängig voneinander)
- **Dann:** Sprint 4 (benötigt Cart aus Sprint 1)
- **Danach:** Sprint 5 (Polish für alles)
- **Zuletzt:** Bonus Sprint (Testing)

### Tipps:

- Jeder Sprint ist **in sich abgeschlossen**
- Alle Prompts enthalten **vollständigen Kontext**
- **Design-System** ist konsistent über alle Sprints
- **Carbon Design System** wird durchgehend verwendet
- Alle Features sind **mobile-responsive**

Viel Erfolg! 🚀