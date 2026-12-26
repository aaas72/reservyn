# Reservyn Architecture

## Overview

Reservyn is a Next.js App Router application backed by PostgreSQL (via Prisma) with a modular domain layer under `src/lib/`. The architecture is intentionally designed so that contributors can work on isolated modules (auction math, payments, shipping, notifications, UI) without coupling.

## High-Level Layers

```
src/
  app/                 Next.js App Router pages and layouts
  components/          Reusable, accessible UI components
  lib/
    auction/           Pure bidding rules, proxy logic, anti-sniping, WebSocket/Redis interfaces
    db/                Prisma client singleton and demo fallback helpers
    auth/              Session & role-based access interfaces (Phase 3 ready)
    payments/          Escrow-style payment gateway interfaces (Phase 2 ready)
    shipping/          Courier & tracking interfaces (Phase 2 ready)
    notifications/     Outbid, closing, and order alert interfaces
prisma/
  schema.prisma        PostgreSQL data model
  seed.ts              Synthetic demo data for Indian consumer auctions
```

## Database Design

PostgreSQL is the source of truth for:

- **Users & Roles**: `BUYER`, `SELLER`, `ADMIN`
- **Catalog & Auctions**: `Category`, `Auction` (start price, reserve price, current price, bid count, status, end time)
- **Bidding**: `Bid` (bidder, amount, maxProxyAmount, isProxyAutoBid)
- **Engagement**: `Watchlist`
- **Post-Auction**: `Order` (escrow-style status, shipping status), `Rating`, `Dispute`
- **Trust & Safety**: `Report`, `AuditLog`

## Realtime & Redis Readiness

For the initial local demo, Reservyn runs cleanly with **zero Redis dependency** so contributors can start coding in minutes.

In `src/lib/auction/realtime.ts`, we define a transport-agnostic `AuctionRealtimeBus` interface (`publishBidUpdate`, `subscribeAuction`). Phase 2 will plug in a Redis Pub/Sub + WebSocket gateway behind this interface without changing the UI or core auction engine.

## Payment & Shipping Boundaries

`src/lib/payments` and `src/lib/shipping` define clean TypeScript interfaces (`PaymentEscrowAdapter`, `ShippingProviderAdapter`) with mock/stub implementations for local testing. No real payment keys or live escrow claims are active in Phase 1.
