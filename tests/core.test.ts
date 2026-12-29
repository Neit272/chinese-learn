import { describe, expect, it } from "vitest";
import { calculateSM2, getQualityFromSwipe } from "@/lib/sm2";
import { isSeedAuthorized, isValidAudioFilename } from "@/lib/security";

describe("calculateSM2", () => {
  const baseState = {
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: new Date("2026-01-01T00:00:00Z"),
  };

  it("progresses intervals across consecutive successful reviews (1 -> 3 -> 7 -> 14)", () => {
    const r1 = calculateSM2(4, baseState);
    expect(r1.repetitions).toBe(1);
    expect(r1.interval).toBe(1);

    const r2 = calculateSM2(5, r1);
    expect(r2.repetitions).toBe(2);
    expect(r2.interval).toBe(3);

    const r3 = calculateSM2(3, r2);
    expect(r3.repetitions).toBe(3);
    expect(r3.interval).toBe(7);

    const r4 = calculateSM2(4, r3);
    expect(r4.repetitions).toBe(4);
    expect(r4.interval).toBe(14);
  });

  it("resets repetitions and interval on failed review", () => {
    const progressed = { ease: 2.5, interval: 14, repetitions: 4, nextReview: new Date() };
    const lapsed = calculateSM2(2, progressed);
    expect(lapsed.repetitions).toBe(0);
    expect(lapsed.interval).toBe(1);
    expect(lapsed.nextReview.getTime()).toBeGreaterThan(Date.now());
  });

  it("clamps out-of-range quality scores safely", () => {
    const low = calculateSM2(-5, baseState);
    expect(low.repetitions).toBe(0);
    expect(low.interval).toBe(1);

    const high = calculateSM2(99, baseState);
    expect(high.repetitions).toBe(1);
    expect(high.interval).toBe(1);
  });

  it("maps swipe directions to quality scores", () => {
    expect(getQualityFromSwipe("right")).toBe(4);
    expect(getQualityFromSwipe("left")).toBe(1);
  });
});

describe("isSeedAuthorized", () => {
  it("blocks seeding in production when SEED_SECRET is missing", () => {
    const req = new Request("http://localhost/api/seed", { method: "POST" });
    expect(isSeedAuthorized(req, { NODE_ENV: "production" })).toBe(false);
  });

  it("rejects mismatched or missing x-seed-secret headers", () => {
    const noHeader = new Request("http://localhost/api/seed", { method: "POST" });
    expect(isSeedAuthorized(noHeader, { NODE_ENV: "production", SEED_SECRET: "top-secret" })).toBe(false);

    const wrong = new Request("http://localhost/api/seed", {
      method: "POST",
      headers: { "x-seed-secret": "wrong-value" },
    });
    expect(isSeedAuthorized(wrong, { NODE_ENV: "production", SEED_SECRET: "top-secret" })).toBe(false);
  });

  it("allows matching x-seed-secret header", () => {
    const ok = new Request("http://localhost/api/seed", {
      method: "POST",
      headers: { "x-seed-secret": "top-secret" },
    });
    expect(isSeedAuthorized(ok, { NODE_ENV: "production", SEED_SECRET: "top-secret" })).toBe(true);
  });
});

describe("isValidAudioFilename", () => {
  const validHex = "0123456789abcdef01234567";

  it("accepts strictly matching 24-hex mp3 filenames", () => {
    expect(isValidAudioFilename(`${validHex}_male.mp3`)).toBe(true);
    expect(isValidAudioFilename(`${validHex}_female.mp3`)).toBe(true);
    expect(isValidAudioFilename(`${validHex}_example.mp3`)).toBe(true);
  });

  it("rejects path traversal, null bytes, uppercase hex, and bad extensions", () => {
    expect(isValidAudioFilename("../etc/passwd")).toBe(false);
    expect(isValidAudioFilename(`..%2f${validHex}_male.mp3`)).toBe(false);
    expect(isValidAudioFilename(`${validHex}_male.mp3\0.jpg`)).toBe(false);
    expect(isValidAudioFilename(`${validHex}_other.mp3`)).toBe(false);
    expect(isValidAudioFilename(`${validHex}_male.wav`)).toBe(false);
    expect(isValidAudioFilename(`subdir/${validHex}_male.mp3`)).toBe(false);
    expect(isValidAudioFilename("")).toBe(false);
  });
});
