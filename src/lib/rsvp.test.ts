import { describe, expect, it } from "vitest";
import { rsvpSchema } from "./rsvp";

const valid = { guestName: "Test Guest", guestCount: 2, attendance: "yes", message: "Warm wishes" };

describe("Wedding RSVP rules", () => {
  it("accepts attending responses and trims names", () => {
    expect(rsvpSchema.parse({ ...valid, guestName: "  Test Guest  " }).guestName).toBe("Test Guest");
  });
  it("accepts regret responses", () => {
    expect(rsvpSchema.parse({ ...valid, attendance: "no" }).attendance).toBe("no");
  });
  it("requires a full guest name", () => {
    expect(rsvpSchema.safeParse({ ...valid, guestName: " " }).success).toBe(false);
  });
  it("limits party sizes to one through ten whole guests", () => {
    for (const guestCount of [0, 11, 1.5]) {
      expect(rsvpSchema.safeParse({ ...valid, guestCount }).success).toBe(false);
    }
    expect(rsvpSchema.safeParse({ ...valid, guestCount: 10 }).success).toBe(true);
  });
  it("limits messages to 1000 characters", () => {
    expect(rsvpSchema.safeParse({ ...valid, message: "a".repeat(1001) }).success).toBe(false);
  });
});