# Project memory

## Product intent & audience

- Landing page for a tourist/ticket management website named **Jelajahku**.
- Indonesian-language UI content (user communicates in Indonesian).
- Built from a user-provided reference; goal is a premium, production-worthy booking experience.

## Brand personality & voice

- Travel-friendly, modern, premium feel inspired by reference design.
- Copy is in Indonesian; tone is inviting and trustworthy.

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind CSS, Lucide React icons, `@/` path alias.
- No extra UI/icon packages beyond template defaults unless explicitly requested.
- Sections: hero with tropical destination illustration, destination search + visit date, category filter, destination cards (rating, price, save feature), service advantages, 3-step booking flow, testimonials, newsletter, full footer.
- Responsive: desktop, tablet, mobile with interactive mobile navigation.
- Visuals: CSS-based premium illustrations used for hero and destination cards (external stock photo service unavailable); no external photography currently.
- Prefer clean imports; remove unused Lucide icons.

## Decisions, constraints & rationale

- External stock photos not used due to service unavailability; CSS illustrations chosen instead.
- Only template-supported tools used (JSX + Tailwind + Lucide + React hooks).
- Build and code checks passed after cleanup.

## Open questions & assumptions

- Reference details not stored here; specific design reference not available beyond inferred style.
- Whether to integrate real stock photography once services are available is undecided.
- Booking flow is presentational only; backend/payment integration not in scope yet.