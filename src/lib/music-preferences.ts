/** The visitor's own choices for the background nasheed, kept in their browser. */
export type MusicPreferences = { muted: boolean; paused: boolean };

const STORAGE_KEY = "wedding-music-preferences";

export const defaultMusicPreferences: MusicPreferences = { muted: false, paused: false };

export function parseMusicPreferences(raw: string | null): MusicPreferences {
  if (!raw) return defaultMusicPreferences;
  try {
    const value: unknown = JSON.parse(raw);
    if (value == null || typeof value !== "object") return defaultMusicPreferences;
    const record = value as Record<string, unknown>;
    return { muted: record["muted"] === true, paused: record["paused"] === true };
  } catch {
    return defaultMusicPreferences;
  }
}

export function loadMusicPreferences(): MusicPreferences {
  try {
    return parseMusicPreferences(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return defaultMusicPreferences;
  }
}

export function saveMusicPreferences(preferences: MusicPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Private browsing can refuse storage; the choice then lasts for this visit only.
  }
}

/** The nasheed may begin by itself only while the visitor has not paused it. */
export function mayStartAutomatically(preferences: MusicPreferences): boolean {
  return !preferences.paused;
}
