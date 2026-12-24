# Project memory

## Product intent & audience

- **LostLink – Intelligent Lost & Found Platform**: connects people who lost belongings with people who found them.
- Built by a third-year BTech student using AI-assisted development; wants to **understand code and architecture** — explain purposes of files/components, don't just dump code.
- Core modules: Home, Report Lost Item, Report Found Item, Browse Items, Search & Filter, Item Details, Claim Item.
- Intended flow: Home → Browse → Item Details → Claim.
- Implementation is underway in stages; **stage 1 (setup, Home, Navbar, Browse) approved and built**. Report forms come next — don't jump ahead of the staged plan.

## Brand personality & voice

- Premium, modern, professional; helpful/educational tone.

## Visual design & UX direction

- Palette: navy blue primary (headers, buttons, hero), white cards on very light background, soft lavender accents (badges, highlights) — defined as color ramps in `tailwind.config.js`.
- Typography: Plus Jakarta Sans; rounded-2xl cards, subtle shadows, hover lift on cards, fade-up animation.
- Navbar: sticky, logo, highlighted "Report Item" button, mobile hamburger menu.
- ItemCard: photo, colored Lost/Found badge, description, location, date, "View details" arrow. StatusBadge pattern for Lost / Found / Claimed.
- FilterPanel uses toggleable chips for both status and category; SearchBar has a clear (X) button; Browse has a results counter, "Clear filters", and a friendly empty state.
- Responsive desktop + mobile; Lucide React icons throughout.

## Decisions, constraints & rationale

- Stack: React + Vite, JavaScript, Tailwind CSS, Lucide React, **React Router** (routes `/`, `/browse`; `browse?type=found` pre-filters via query param).
- Architecture approved and in place: `pages/`, `components/` (Navbar, Footer, ItemCard, SearchBar, FilterPanel, StatusBadge), `context/ItemsContext.jsx`, `data/sampleItems.js`.
- **No database yet** — items live in ItemsContext seeded with `data/sampleItems.js` (10 items with real photos); Context exposes `items`, `addItem`, `claimItem`, `getItemById` so a real DB later touches only the Context, never pages.
- Home hero uses the user's exact copy: "Lost Something? Let's Find It." / "LostLink helps reunite lost belongings with their rightful owners."; How It Works has 3 steps (Report It → Browse & Match → Claim & Reunite); "Recently Reported" shows 4 newest items.
- Search matches name, description, and location.
- Removed starter `App.css`; disabled a prop-types lint rule (plain JS). Known benign lint warning on Context exports.
- Keep existing structure intact when adding future stages; test and fix errors each stage.
- Claim flow v1: claimant describes item, status flips to "Claimed"; matching-question verification could come later.

## Open questions & assumptions

- Item Details and Claim page routes not yet created — will slot into App.jsx next stages.
- Photo input assumed to be photo URL for now; actual upload unsolved.
- Contact info is a plain form field; no auth/user accounts yet.
- Future: claim verification, persistence layer (Supabase deferred), image upload.