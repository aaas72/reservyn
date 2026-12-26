import { describe, expect, it } from "vitest";
import {
  assertEscrowTransition,
  canTransitionEscrow,
  stubEscrowAdapter,
  type EscrowHoldStatus,
} from "../src/lib/payments/escrow";

describe("escrow state transitions", () => {
  it("allows valid hold, release, and refund transitions", () => {
    const valid: [EscrowHoldStatus, EscrowHoldStatus][] = [
      ["INITIATED", "HELD"],
      ["INITIATED", "REFUNDED"],
      ["HELD", "RELEASED"],
      ["HELD", "REFUNDED"],
    ];

    for (const [from, to] of valid) {
      expect(canTransitionEscrow(from, to)).toBe(true);
      expect(() => assertEscrowTransition(from, to)).not.toThrow();
    }
  });

  it("rejects invalid and terminal state transitions", () => {
    const invalid: [EscrowHoldStatus, EscrowHoldStatus][] = [
      ["INITIATED", "INITIATED"],
      ["INITIATED", "RELEASED"],
      ["HELD", "INITIATED"],
      ["HELD", "HELD"],
      ["RELEASED", "INITIATED"],
      ["RELEASED", "HELD"],
      ["RELEASED", "RELEASED"],
      ["RELEASED", "REFUNDED"],
      ["REFUNDED", "INITIATED"],
      ["REFUNDED", "HELD"],
      ["REFUNDED", "RELEASED"],
      ["REFUNDED", "REFUNDED"],
    ];

    for (const [from, to] of invalid) {
      expect(canTransitionEscrow(from, to)).toBe(false);
      expect(() => assertEscrowTransition(from, to)).toThrow(
        `Invalid escrow transition from ${from} to ${to}.`,
      );
    }
  });

  it("returns expected statuses from stubEscrowAdapter", async () => {
    const hold = await stubEscrowAdapter.createEscrowHold("ord_101", 2500);
    expect(hold).toEqual({
      holdId: "stub_hold_ord_101",
      orderId: "ord_101",
      amountInr: 2500,
      status: "INITIATED",
      provider: "stub",
    });

    const released = await stubEscrowAdapter.releaseEscrow(hold.holdId);
    expect(released.status).toBe("RELEASED");
    expect(released.orderId).toBe("ord_101");

    const refunded = await stubEscrowAdapter.refundEscrow(hold.holdId);
    expect(refunded.status).toBe("REFUNDED");
    expect(refunded.orderId).toBe("ord_101");
  });
});
