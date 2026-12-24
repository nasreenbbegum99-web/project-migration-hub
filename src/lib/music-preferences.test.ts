import { describe, expect, it } from "vitest";
import { mayStartAutomatically, parseMusicPreferences } from "./music-preferences";

describe("Background nasheed preferences", () => {
  it("starts automatically for a first-time visitor, with sound on", () => {
    const preferences = parseMusicPreferences(null);
    expect(preferences).toEqual({ muted: false, paused: false });
    expect(mayStartAutomatically(preferences)).toBe(true);
  });
  it("never starts by itself after the visitor paused it", () => {
    expect(mayStartAutomatically(parseMusicPreferences('{"muted":false,"paused":true}'))).toBe(false);
  });
  it("remembers a muted choice", () => {
    expect(parseMusicPreferences('{"muted":true,"paused":false}').muted).toBe(true);
  });
  it("falls back to the defaults when the saved choice is unreadable", () => {
    expect(parseMusicPreferences("not json")).toEqual({ muted: false, paused: false });
  });
});
