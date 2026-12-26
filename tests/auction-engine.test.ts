import { describe, expect, it } from "vitest";
import {
  applyProxyBid,
  closeAuction,
  getBidIncrement,
  shouldExtendAuction,
  validateBid,
} from "../src/lib/auction/engine";

describe("getBidIncrement", () => {
  it("returns tiered increments based on current INR price", () => {
    expect(getBidIncrement(0)).toBe(100);
    expect(getBidIncrement(999)).toBe(100);
    expect(getBidIncrement(1000)).toBe(250);
    expect(getBidIncrement(4999)).toBe(250);
    expect(getBidIncrement(5000)).toBe(500);
    expect(getBidIncrement(19999)).toBe(500);
    expect(getBidIncrement(20000)).toBe(1000);
    expect(getBidIncrement(99999)).toBe(1000);
    expect(getBidIncrement(100000)).toBe(5000);
  });

  it("throws on negative or non-finite prices", () => {
    expect(() => getBidIncrement(-1)).toThrow();
    expect(() => getBidIncrement(Number.NaN)).toThrow();
  });
});

describe("validateBid", () => {
  it("rejects bids below currentPrice + increment", () => {
    const res = validateBid(25000, 25500, 30000);
    expect(res.valid).toBe(false);
    expect(res.minimumRequiredBid).toBe(26000);
    expect(res.increment).toBe(1000);
  });

  it("accepts valid bids and reports reserve status", () => {
    const belowReserve = validateBid(25000, 26000, 30000);
    expect(belowReserve.valid).toBe(true);
    expect(belowReserve.reserveMet).toBe(false);

    const meetsReserve = validateBid(25000, 30000, 30000);
    expect(meetsReserve.valid).toBe(true);
    expect(meetsReserve.reserveMet).toBe(true);
  });

  it("rejects non-integer or zero bids", () => {
    expect(validateBid(1000, 0).valid).toBe(false);
    expect(validateBid(1000, 1250.5).valid).toBe(false);
  });
});

describe("applyProxyBid", () => {
  it("lets a higher new max bid take the lead at one increment over old max", () => {
    const res = applyProxyBid(20000, 22000, 26000);
    expect(res.leader).toBe("new");
    expect(res.newCurrentPrice).toBe(23000);
    expect(res.newMaxBid).toBe(26000);
  });

  it("caps the winning price at the new max bid when margin is smaller than one increment", () => {
    const res = applyProxyBid(20000, 22000, 22500);
    expect(res.leader).toBe("new");
    expect(res.newCurrentPrice).toBe(22500);
    expect(res.newMaxBid).toBe(22500);
  });

  it("keeps the existing leader on ties and advances price", () => {
    const res = applyProxyBid(20000, 25000, 25000);
    expect(res.leader).toBe("existing");
    expect(res.newCurrentPrice).toBe(25000);
    expect(res.newMaxBid).toBe(25000);
  });

  it("keeps existing leader when challenger max is lower", () => {
    const res = applyProxyBid(20000, 28000, 24000);
    expect(res.leader).toBe("existing");
    expect(res.newCurrentPrice).toBe(25000);
    expect(res.newMaxBid).toBe(28000);
  });
});

describe("shouldExtendAuction", () => {
  it("extends endTime by 120 seconds when bid arrives within final 2 minutes", () => {
    const endTime = new Date("2026-12-26T12:00:00Z");
    const bidTime = new Date("2026-12-26T11:58:45Z");
    const res = shouldExtendAuction(endTime, bidTime);
    expect(res.shouldExtend).toBe(true);
    expect(res.extensionSeconds).toBe(120);
    expect(res.newEndTime.toISOString()).toBe("2026-12-26T12:02:00.000Z");
  });

  it("does not extend when bid arrives outside the anti-sniping window", () => {
    const endTime = new Date("2026-12-26T12:00:00Z");
    const bidTime = new Date("2026-12-26T11:50:00Z");
    const res = shouldExtendAuction(endTime, bidTime);
    expect(res.shouldExtend).toBe(false);
    expect(res.newEndTime.toISOString()).toBe("2026-12-26T12:00:00.000Z");
  });
});

describe("closeAuction", () => {
  it("closes as UNSOLD_NO_BIDS when there are no bids", () => {
    expect(closeAuction(null, 10000)).toEqual({
      status: "UNSOLD_NO_BIDS",
      winningAmount: null,
      reserveMet: false,
    });
  });

  it("closes as UNSOLD_RESERVE_NOT_MET when highest bid is below reserve", () => {
    expect(closeAuction(24000, 25000)).toEqual({
      status: "UNSOLD_RESERVE_NOT_MET",
      winningAmount: null,
      reserveMet: false,
    });
  });

  it("closes as SOLD when highest bid meets or exceeds reserve or no reserve exists", () => {
    expect(closeAuction(25000, 25000)).toEqual({
      status: "SOLD",
      winningAmount: 25000,
      reserveMet: true,
    });
    expect(closeAuction(18000, null)).toEqual({
      status: "SOLD",
      winningAmount: 18000,
      reserveMet: true,
    });
  });
});
