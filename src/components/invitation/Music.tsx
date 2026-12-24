import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { wedding } from "@/config/wedding";
import { loadMusicPreferences, mayStartAutomatically, saveMusicPreferences } from "@/lib/music-preferences";

type MusicState = {
  available: boolean;
  playing: boolean;
  muted: boolean;
  /** Call from a tap or click so browsers allow playback. Does nothing after the guest paused the music. */
  start: () => void;
  /** Play or pause, as chosen by the guest. */
  toggle: () => void;
  /** Sound on or off, as chosen by the guest. */
  toggleMute: () => void;
};

const MusicContext = createContext<MusicState>({
  available: false,
  playing: false,
  muted: false,
  start: () => {},
  toggle: () => {},
  toggleMute: () => {},
});

const FADE_MS = 2500;
const FADE_STEP_MS = 50;

export function MusicProvider({ children }: { children: ReactNode }) {
  const src: string | null = wedding.music.src;
  const targetVolume: number = wedding.music.volume;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // True once the guest pauses with the music control, so taps elsewhere never restart it.
  const pausedByGuestRef = useRef(false);
  const mutedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const stopFade = useCallback(() => {
    if (fadeRef.current) clearInterval(fadeRef.current);
    fadeRef.current = null;
  }, []);

  const remember = useCallback(() => {
    saveMusicPreferences({ muted: mutedRef.current, paused: pausedByGuestRef.current });
  }, []);

  useEffect(() => {
    if (!src) return;
    // Bring back the guest's earlier choice before any sound can start.
    const preferences = loadMusicPreferences();
    pausedByGuestRef.current = !mayStartAutomatically(preferences);
    mutedRef.current = preferences.muted;
    setMuted(preferences.muted);

    const audio = new Audio();
    audio.src = src;
    audio.loop = true;
    audio.muted = preferences.muted;
    // Buffer ahead so the first tap is answered with sound straight away.
    audio.preload = "auto";
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    // A failed download leaves the control showing "paused"; the next tap or the control tries again.
    const onError = () => {
      stopFade();
      setPlaying(false);
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);
    audioRef.current = audio;
    return () => {
      stopFade();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      audio.pause();
      audioRef.current = null;
    };
  }, [src, stopFade]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // After a failed download, load the file again; otherwise never interrupt music that is already going.
    if (audio.error) audio.load();
    else if (!audio.paused) return;
    stopFade();
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        // Fade by elapsed time so a busy page cannot stretch the fade-in.
        const startedAt = performance.now();
        fadeRef.current = setInterval(() => {
          const progress = Math.min(1, (performance.now() - startedAt) / FADE_MS);
          audio.volume = targetVolume * progress;
          if (progress >= 1) stopFade();
        }, FADE_STEP_MS);
      })
      .catch(() => {
        // Playback was blocked or the file did not load; the next tap or the music control starts it.
        audio.volume = targetVolume;
        setPlaying(false);
      });
  }, [stopFade, targetVolume]);

  // Automatic starts always give way to a guest who paused the music.
  const start = useCallback(() => {
    if (pausedByGuestRef.current) return;
    play();
  }, [play]);

  // Try to begin as the page opens; when the browser blocks that, begin on the guest's first tap or key press.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const events = ["click", "pointerup", "touchend", "keydown"] as const;
    const onGesture = (event: Event) => {
      const target = event.target;
      // The music control decides for itself whether to play or pause.
      if (target instanceof Element && target.closest("[data-music-control]")) return;
      start();
    };
    // Keep listening until sound is really coming out, so a failed first attempt is retried.
    const detach = () => {
      events.forEach((name) => window.removeEventListener(name, onGesture, true));
      audio.removeEventListener("playing", detach);
    };
    events.forEach((name) => window.addEventListener(name, onGesture, true));
    audio.addEventListener("playing", detach);
    start();
    return detach;
  }, [src, start]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused || audio.error) {
      pausedByGuestRef.current = false;
      play();
    } else {
      pausedByGuestRef.current = true;
      stopFade();
      audio.pause();
    }
    remember();
  }, [play, remember, stopFade]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const next = !mutedRef.current;
    mutedRef.current = next;
    audio.muted = next;
    setMuted(next);
    remember();
  }, [remember]);

  const value = useMemo(
    () => ({ available: Boolean(src), playing, muted, start, toggle, toggleMute }),
    [src, playing, muted, start, toggle, toggleMute],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  return useContext(MusicContext);
}

const controlButton =
  "grid size-11 shrink-0 place-items-center rounded-full text-gold-light transition duration-300 hover:bg-gold/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** Floating nasheed control: play or pause, and sound on or off. */
export function MusicControl() {
  const { available, playing, muted, toggle, toggleMute } = useMusic();
  if (!available) return null;
  const PlayIcon = playing ? Pause : Play;
  const SoundIcon = muted ? VolumeX : Volume2;
  const playLabel = playing ? "Pause the nasheed" : "Play the nasheed";
  const muteLabel = muted ? "Unmute the nasheed" : "Mute the nasheed";
  return (
    <div
      data-music-control
      data-testid="music-control"
      role="group"
      aria-label="Background nasheed"
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-[60] flex items-center gap-1 rounded-full border border-gold/55 bg-emerald-deep/90 p-1 shadow-gold backdrop-blur-xl sm:right-6 sm:bottom-6"
    >
      <span className="flex h-4 items-end gap-[3px] pr-1 pl-3" aria-hidden="true" data-playing={playing && !muted ? "true" : undefined}>
        {[0, 1, 2].map((bar) => (
          <span
            key={bar}
            className={`w-[3px] rounded-full bg-gold-light ${playing && !muted ? "music-bar" : "h-1 opacity-60"}`}
            style={playing && !muted ? { animationDelay: `${bar * 0.18}s` } : undefined}
          />
        ))}
      </span>
      <button type="button" data-testid="music-play" onClick={toggle} aria-label={playLabel} title={playLabel} className={controlButton}>
        <PlayIcon className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        data-testid="music-mute"
        onClick={toggleMute}
        aria-pressed={muted}
        aria-label={muteLabel}
        title={muteLabel}
        className={controlButton}
      >
        <SoundIcon className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
