/**
 * Core Reservyn auction rules engine.
 * All monetary amounts are whole-rupee INR integers to avoid floating-point drift.
 */

export const ANTI_SNIPE_WINDOW_SECONDS = 120;
export const ANTI_SNIPE_EXTENSION_SECONDS = 120;

export interface BidValidationResult {
  valid: boolean;
  minimumRequiredBid: number;
  increment: number;
  reserveMet: boolean;
  reason?: string;
}

export interface ProxyBidResult {
  /** Whether the incoming bidder now holds the highest bid. */
  accepted: boolean;
  /** Winner of the proxy comparison ("new" or "existing"). */
  leader: "new" | "existing";
  /** Updated visible current price after proxy resolution. */
  newCurrentPrice: number;
  /** Updated hidden maximum proxy bid held by the leader. */
  newMaxBid: number;
}

export interface AntiSnipingResult {
  shouldExtend: boolean;
  newEndTime: Date;
  extensionSeconds: number;
}

export type AuctionOutcomeStatus = "SOLD" | "UNSOLD_NO_BIDS" | "UNSOLD_RESERVE_NOT_MET";

export interface AuctionCloseResult {
  status: AuctionOutcomeStatus;
  winningAmount: number | null;
  reserveMet: boolean;
}

/**
 * Returns the minimum bid increment in INR for a given current price.
 */
export function getBidIncrement(currentPrice: number): number {
  if (!Number.isFinite(currentPrice) || currentPrice < 0) {
    throw new Error("currentPrice must be a non-negative finite number");
  }
  if (currentPrice < 1000) return 100;
  if (currentPrice < 5000) return 250;
  if (currentPrice < 20000) return 500;
  if (currentPrice < 100000) return 1000;
  return 5000;
}

/**
 * Validates whether a proposed bid satisfies increment rules and checks reserve status.
 */
export function validateBid(
  currentPrice: number,
  bidAmount: number,
  reservePrice?: number | null
): BidValidationResult {
  if (!Number.isFinite(currentPrice) || currentPrice < 0) {
    return {
      valid: false,
      minimumRequiredBid: 0,
      increment: 0,
      reserveMet: false,
      reason: "Invalid current auction price.",
    };
  }

  const increment = getBidIncrement(currentPrice);
  const minimumRequiredBid = currentPrice + increment;
  const hasReserve = typeof reservePrice === "number" && reservePrice > 0;

  if (!Number.isInteger(bidAmount) || bidAmount <= 0) {
    return {
      valid: false,
      minimumRequiredBid,
      increment,
      reserveMet: hasReserve ? currentPrice >= reservePrice : true,
      reason: "Bid amount must be a positive whole rupee amount.",
    };
  }

  if (bidAmount < minimumRequiredBid) {
    return {
      valid: false,
      minimumRequiredBid,
      increment,
      reserveMet: hasReserve ? currentPrice >= reservePrice : true,
      reason: `Bid must be at least Rs. ${minimumRequiredBid.toLocaleString("en-IN")}.`,
    };
  }

  return {
    valid: true,
    minimumRequiredBid,
    increment,
    reserveMet: hasReserve ? bidAmount >= reservePrice : true,
  };
}

/**
 * Resolves a proxy bid against the current leading maximum bid.
 * Ties favor the existing leader who placed their max earlier.
 */
export function applyProxyBid(
  currentPrice: number,
  currentMaxBid: number,
  newMaxBid: number
): ProxyBidResult {
  if (
    !Number.isInteger(currentPrice) ||
    currentPrice < 0 ||
    !Number.isInteger(currentMaxBid) ||
    currentMaxBid < 0 ||
    !Number.isInteger(newMaxBid) ||
    newMaxBid <= 0
  ) {
    throw new Error("All bid amounts must be valid non-negative integers.");
  }

  // First proxy bid on the lot
  if (currentMaxBid === 0) {
    const nextPrice = currentPrice === 0 ? Math.min(newMaxBid, getBidIncrement(0)) : currentPrice;
    return {
      accepted: true,
      leader: "new",
      newCurrentPrice: nextPrice,
      newMaxBid,
    };
  }

  // Incoming bidder outbids existing max proxy
  if (newMaxBid > currentMaxBid) {
    const stepOverExisting = currentMaxBid + getBidIncrement(currentMaxBid);
    const nextPrice = Math.min(newMaxBid, stepOverExisting);
    return {
      accepted: true,
      leader: "new",
      newCurrentPrice: Math.max(currentPrice, nextPrice),
      newMaxBid,
    };
  }

  // Existing leader retains lead; price advances to meet/beat challenger
  if (newMaxBid === currentMaxBid) {
    return {
      accepted: true,
      leader: "existing",
      newCurrentPrice: currentMaxBid,
      newMaxBid: currentMaxBid,
    };
  }

  const counterPrice = Math.min(currentMaxBid, newMaxBid + getBidIncrement(newMaxBid));
  return {
    accepted: true,
    leader: "existing",
    newCurrentPrice: Math.max(currentPrice, counterPrice),
    newMaxBid: currentMaxBid,
  };
}

/**
 * Determines whether a bid placed near the end of an auction triggers anti-sniping extension.
 */
export function shouldExtendAuction(
  endTime: Date,
  bidTime: Date,
  windowSeconds: number = ANTI_SNIPE_WINDOW_SECONDS,
  extensionSeconds: number = ANTI_SNIPE_EXTENSION_SECONDS
): AntiSnipingResult {
  const remainingMs = endTime.getTime() - bidTime.getTime();
  const windowMs = windowSeconds * 1000;

  if (remainingMs > 0 && remainingMs <= windowMs) {
    return {
      shouldExtend: true,
      newEndTime: new Date(endTime.getTime() + extensionSeconds * 1000),
      extensionSeconds,
    };
  }

  return {
    shouldExtend: false,
    newEndTime: new Date(endTime.getTime()),
    extensionSeconds: 0,
  };
}

/**
 * Computes the final auction outcome when an auction closes.
 */
export function closeAuction(
  highestBid: number | null | undefined,
  reservePrice?: number | null
): AuctionCloseResult {
  if (typeof highestBid !== "number" || !Number.isFinite(highestBid) || highestBid <= 0) {
    return {
      status: "UNSOLD_NO_BIDS",
      winningAmount: null,
      reserveMet: false,
    };
  }

  const hasReserve = typeof reservePrice === "number" && reservePrice > 0;
  if (hasReserve && highestBid < reservePrice) {
    return {
      status: "UNSOLD_RESERVE_NOT_MET",
      winningAmount: null,
      reserveMet: false,
    };
  }

  return {
    status: "SOLD",
    winningAmount: highestBid,
    reserveMet: true,
  };
}

/**
 * Formats an integer INR amount for UI display.
 */
export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}
