export const DEFAULT_MIN_AUCTION_DURATION_MS = 60 * 60 * 1000;

export interface LotScheduleInput {
  startsAt: Date;
  endsAt: Date;
  now?: Date;
  minDurationMs?: number;
}

export interface LotScheduleValidationResult {
  valid: boolean;
  durationMs: number;
  reason?: string;
}

/**
 * Validates an auction lot schedule:
 * - both timestamps must be valid Date instances
 * - `startsAt` must not be in the past relative to `now`
 * - `startsAt` must be strictly before `endsAt`
 * - total duration must meet `minDurationMs` (defaults to 1 hour)
 */
export function validateLotSchedule(
  input: LotScheduleInput,
): LotScheduleValidationResult {
  const startMs = input.startsAt.getTime();
  const endMs = input.endsAt.getTime();
  const nowMs = (input.now ?? new Date()).getTime();
  const minDurationMs = input.minDurationMs ?? DEFAULT_MIN_AUCTION_DURATION_MS;

  if (Number.isNaN(startMs)) {
    return {
      valid: false,
      durationMs: 0,
      reason: "Start time must be a valid date.",
    };
  }

  if (Number.isNaN(endMs)) {
    return {
      valid: false,
      durationMs: 0,
      reason: "End time must be a valid date.",
    };
  }

  const durationMs = endMs - startMs;

  if (startMs < nowMs) {
    return {
      valid: false,
      durationMs: Math.max(0, durationMs),
      reason: "Start time cannot be in the past.",
    };
  }

  if (durationMs <= 0) {
    return {
      valid: false,
      durationMs: 0,
      reason: "Start time must be before end time.",
    };
  }

  if (durationMs < minDurationMs) {
    const minutes = Math.ceil(minDurationMs / 60000);
    return {
      valid: false,
      durationMs,
      reason: `Auction duration must be at least ${minutes} minutes.`,
    };
  }

  return { valid: true, durationMs };
}
