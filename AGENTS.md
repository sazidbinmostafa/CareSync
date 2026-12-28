
# CareSync Client - OpenCode Instructions

## Project Overview
CareSync is a healthcare specialist discovery and appointment booking platform.

## Technology Stack
- Next.js App Router
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Motion
- Lucide React
- Better Auth

## Architecture
- Use the App Router.
- Keep route pages inside app.
- Reusable UI components belong in components.
- Feature-specific components and logic belong in features.
- Shared API and authentication logic belongs in lib.
- Shared TypeScript types belong in types.

## Coding Rules
- Use TypeScript. Do not introduce JavaScript files.
- Use functional React components.
- Prefer Server Components unless client-side interaction is required.
- Use shadcn/ui for UI primitives.
- Use Lucide React for icons.
- Use Motion for purposeful animations.
- Use next/image instead of native img elements.
- Keep components reusable and maintainable.
- Do not duplicate API request logic.
- Keep API communication separate from UI components.
- Follow the existing project structure.
- Do not install dependencies without approval.

## Authentication
- Use Better Auth for authentication.
- Support patient, operator, and admin roles.
- Never allow public registration as admin.
- Protect dashboard routes according to user roles.
- Never trust client-side role checks as backend authorization.

## Product Rules
- Patients can discover doctors, book appointments, and pay.
- Operators manage doctor profiles and schedules.
- Admins manage users, doctors, departments, and appointments.
- Patients can access invoices after verified successful payments.
- Do not implement prescriptions or a prescriptions feature.

## Workflow
- Inspect existing code before making changes.
- Explain the implementation plan before major changes.
- Avoid unnecessary refactoring.
- Run available lint and type-check commands after changes.
- Never expose environment variables or secrets.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
