# Reservyn Roadmap

## Phase 1 - Timed Auctions (Foundation)

Goal: Clean open-source foundation, core bidding engine, PostgreSQL schema, demo seed data, and a working UI vertical slice.

- [x] Repository governance, docs, issue templates, AGPL-3.0 license
- [x] Next.js + TypeScript strict + Tailwind + Vitest + Docker Compose setup
- [x] Core auction engine (`getBidIncrement`, `validateBid`, `applyProxyBid`, `shouldExtendAuction`, `closeAuction`)
- [x] Prisma schema (`User`, `Auction`, `Bid`, `Watchlist`, `Order`, `Rating`, `Dispute`, `Category`, `Report`, `AuditLog`)
- [x] Seed data across 8 Indian consumer categories
- [x] Vertical slice pages (Home, Auctions, Auction Detail, Sell, Watchlist, Admin)
- [ ] Database-backed bid placement API route with transactional locking
- [ ] Automated auction closing worker

## Phase 2 - Live Rooms, Payments & Shipping

Goal: Realtime bidding experience and end-to-end post-auction fulfillment for India.

- [ ] Redis Pub/Sub + WebSocket live auction rooms
- [ ] Razorpay / UPI escrow-style payment holding adapter
- [ ] Shiprocket / Delhivery tracking integration adapter
- [ ] Email and WhatsApp/SMS outbid & closing notifications
- [ ] Dispute resolution workflow in Admin panel

## Phase 3 - Authentication & Private Sales

Goal: Production-grade trust, seller verification, and market intelligence.

- [ ] Auth.js / OTP login with role-based permissions
- [ ] Seller KYC verification workflow
- [ ] Private / invite-only auction rooms for high-value surplus and collectibles
- [ ] Sold-price history charts and category price benchmarks
- [ ] Multi-language support (Hindi and regional Indian languages)
