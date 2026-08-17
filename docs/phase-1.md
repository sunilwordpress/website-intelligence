# Phase 1 Scope

The source specification calls for a phase-by-phase build, starting with the smallest complete website intelligence loop. This foundation keeps that boundary explicit.

## Included

- Monorepo workspace layout.
- Strict TypeScript base configuration.
- Next.js dashboard shell.
- Next.js API app with an event ingestion route.
- Demo Next.js app with SDK initialization.
- Shared Zod event schema package.
- Browser SDK package for page view, form interaction, CTA click, scroll depth, web vital, and conversion events.
- Shared UI package boundary.
- PostgreSQL Prisma schema and initial migration.
- Focused validation tests.

## Deferred

- Authentication and organization management.
- Billing and subscriptions.
- AI insight generation.
- Session replay.
- Queueing, Redis, Kafka, ClickHouse, or warehouse sync.
- Full dashboard analytics calculations.
- Production deployment configuration.

## Data Model Boundary

The initial schema stores only the records needed for the first ingestion loop: sites, visitors, sessions, pages, events, web vitals, and conversions. Higher-order analytics should be derived after real event shape and volume are validated.
