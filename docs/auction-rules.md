# Reservyn Auction Rules

All monetary values in Reservyn are denominated in **INR (Indian Rupees)** as whole-rupee integers in the core engine to avoid floating-point rounding bugs.

## 1. Bid Increments

Minimum bid increments scale dynamically with the current price (`getBidIncrement(currentPrice)`):

| Current Price (INR) | Minimum Increment (INR) |
| ------------------- | ----------------------- |
| Rs. 0 - 999         | Rs. 100                 |
| Rs. 1,000 - 4,999   | Rs. 250                 |
| Rs. 5,000 - 19,999  | Rs. 500                 |
| Rs. 20,000 - 99,999 | Rs. 1,000               |
| Rs. 1,00,000+       | Rs. 5,000               |

## 2. Bid Validation

`validateBid(currentPrice, bidAmount, reservePrice)` checks:

- `bidAmount` must be a positive finite integer.
- `bidAmount` must be at least `currentPrice + getBidIncrement(currentPrice)` when bidding on an active lot with an existing bid (or at least `currentPrice` for an opening bid if handled at lot level; the pure validator enforces `bidAmount >= currentPrice + getBidIncrement(currentPrice)`).
- Returns whether the bid is valid, the minimum required next bid, a clear error reason if invalid, and whether the bid meets or exceeds the `reservePrice` (if one is set).

## 3. Proxy Bidding

Reservyn uses second-price-style proxy bidding (`applyProxyBid(currentPrice, currentMaxBid, newMaxBid)`):

- A bidder submits the **maximum** amount they are willing to pay (`newMaxBid`).
- If there is no existing max bid (`currentMaxBid === 0` or `null`), the visible `currentPrice` remains at the opening/current level (or advances by one increment if applicable), and the new bidder holds the lead.
- If `newMaxBid > currentMaxBid`:
  - The new bidder becomes the leader.
  - The new visible `currentPrice` becomes `Math.min(newMaxBid, currentMaxBid + getBidIncrement(currentMaxBid))`.
- If `newMaxBid <= currentMaxBid`:
  - The existing leader stays in front (ties go to the earlier bidder).
  - The visible `currentPrice` rises to `Math.min(currentMaxBid, newMaxBid + getBidIncrement(newMaxBid))` (or `currentMaxBid` on an exact tie).

## 4. Anti-Sniping Protection

To prevent last-second sniping (`shouldExtendAuction(endTime, bidTime)`):

- Default anti-sniping window: **120 seconds (2 minutes)** before `endTime`.
- Default extension duration: **120 seconds (2 minutes)** added to `endTime` when a valid bid is placed inside the window.

## 5. Auction Closing

`closeAuction(highestBid, reservePrice)`:

- If `highestBid` is `null` or `<= 0`: closes as `UNSOLD_NO_BIDS`.
- If `reservePrice` is set (`> 0`) and `highestBid < reservePrice`: closes as `UNSOLD_RESERVE_NOT_MET`.
- Otherwise: closes as `SOLD` at `highestBid`.
