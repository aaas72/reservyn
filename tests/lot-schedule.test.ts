import { describe, expect, it } from "vitest";
import {
  DEFAULT_MIN_AUCTION_DURATION_MS,
  validateLotSchedule,
} from "../src/lib/auction/schedule";

describe("validateLotSchedule", () => {
  const now = new Date("2026-12-26T10:00:00.000Z");

  it("accepts a schedule starting now with the minimum 1-hour duration", () => {
    const result = validateLotSchedule({
      startsAt: now,
      endsAt: new Date(now.getTime() + DEFAULT_MIN_AUCTION_DURATION_MS),
      now,
    });

    expect(result).toEqual({
      valid: true,
      durationMs: DEFAULT_MIN_AUCTION_DURATION_MS,
    });
  });

  it("accepts a future multi-day schedule", () => {
    const startsAt = new Date("2026-12-27T10:00:00.000Z");
    const endsAt = new Date("2026-12-30T10:00:00.000Z");
    const result = validateLotSchedule({ startsAt, endsAt, now });

    expect(result.valid).toBe(true);
    expect(result.durationMs).toBe(3 * 24 * 60 * 60 * 1000);
  });

  it("rejects a start time in the past", () => {
    const result = validateLotSchedule({
      startsAt: new Date(now.getTime() - 1000),
      endsAt: new Date(now.getTime() + DEFAULT_MIN_AUCTION_DURATION_MS),
      now,
    });

    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/past/i);
  });

  it("rejects schedules where startsAt is equal to or after endsAt", () => {
    const start = new Date("2026-12-27T10:00:00.000Z");
    expect(validateLotSchedule({ startsAt: start, endsAt: start, now }).valid).toBe(
      false,
    );
    expect(
      validateLotSchedule({
        startsAt: start,
        endsAt: new Date(start.getTime() - 60_000),
        now,
      }).valid,
    ).toBe(false);
  });

  it("rejects schedules shorter than the minimum duration", () => {
    const startsAt = new Date("2026-12-27T10:00:00.000Z");
    const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000);
    const result = validateLotSchedule({ startsAt, endsAt, now });

    expect(result.valid).toBe(false);
    expect(result.durationMs).toBe(30 * 60 * 1000);
    expect(result.reason).toMatch(/60 minutes/);
  });

  it("supports a custom minDurationMs", () => {
    const startsAt = new Date("2026-12-27T10:00:00.000Z");
    const endsAt = new Date(startsAt.getTime() + 15 * 60 * 1000);
    const result = validateLotSchedule({
      startsAt,
      endsAt,
      now,
      minDurationMs: 15 * 60 * 1000,
    });

    expect(result).toEqual({ valid: true, durationMs: 15 * 60 * 1000 });
  });

  it("rejects invalid Date values", () => {
    expect(
      validateLotSchedule({
        startsAt: new Date("invalid"),
        endsAt: new Date("2026-12-27T10:00:00.000Z"),
        now,
      }).valid,
    ).toBe(false);
    expect(
      validateLotSchedule({
        startsAt: new Date("2026-12-27T10:00:00.000Z"),
        endsAt: new Date("invalid"),
        now,
      }).valid,
    ).toBe(false);
  });
});
