/**
 * Integration-ready escrow-style payment holding module (Phase 2).
 * Do not add real payment keys or claim live escrow in Phase 1.
 */

export type EscrowHoldStatus = "INITIATED" | "HELD" | "RELEASED" | "REFUNDED";

export interface EscrowHoldRecord {
  holdId: string;
  orderId: string;
  amountInr: number;
  status: EscrowHoldStatus;
  provider: "stub";
}

export interface PaymentEscrowAdapter {
  createEscrowHold(orderId: string, amountInr: number): Promise<EscrowHoldRecord>;
  releaseEscrow(holdId: string): Promise<EscrowHoldRecord>;
  refundEscrow(holdId: string): Promise<EscrowHoldRecord>;
}

export const stubEscrowAdapter: PaymentEscrowAdapter = {
  async createEscrowHold(orderId, amountInr) {
    return {
      holdId: `stub_hold_${orderId}`,
      orderId,
      amountInr,
      status: "INITIATED",
      provider: "stub",
    };
  },
  async releaseEscrow(holdId) {
    return {
      holdId,
      orderId: holdId.replace("stub_hold_", ""),
      amountInr: 0,
      status: "RELEASED",
      provider: "stub",
    };
  },
  async refundEscrow(holdId) {
    return {
      holdId,
      orderId: holdId.replace("stub_hold_", ""),
      amountInr: 0,
      status: "REFUNDED",
      provider: "stub",
    };
  },
};

const ALLOWED_ESCROW_TRANSITIONS: Record<EscrowHoldStatus, readonly EscrowHoldStatus[]> = {
  INITIATED: ["HELD", "REFUNDED"],
  HELD: ["RELEASED", "REFUNDED"],
  RELEASED: [],
  REFUNDED: [],
};

export function canTransitionEscrow(
  from: EscrowHoldStatus,
  to: EscrowHoldStatus,
): boolean {
  return ALLOWED_ESCROW_TRANSITIONS[from].includes(to);
}

export function assertEscrowTransition(
  from: EscrowHoldStatus,
  to: EscrowHoldStatus,
): void {
  if (!canTransitionEscrow(from, to)) {
    throw new Error(`Invalid escrow transition from ${from} to ${to}.`);
  }
}
