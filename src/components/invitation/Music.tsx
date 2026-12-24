import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { wedding } from "@/config/wedding";

type MusicState = {
  available: boolean;
  playing: boolean;
  /** Call from a tap or click so browsers allow playback. */
  start: () => void;
  toggle: () => void;
};

const MusicContext = createContext<MusicState>({
  available: false,
  playing: false,
  start: () => {},
  toggle: () => {},
});

const FADE_MS = 2500;
const FADE_STEP_MS = 50;

export function MusicProvider({ children }: { children: ReactNode }) {
  const src: string | null = wedding.music.src;
  const targetVolume: number = wedding.music.volume;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // True once the guest pauses with the music button, so taps elsewhere never restart it.
  const pausedByGuestRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const stopFade = useCallback(() => {
    if (fadeRef.current) clearInterval(fadeRef.current);
    fadeRef.current = null;
  }, []);

  useEffect(() => {
    if (!src) return;
    const audio = new Audio();
    audio.src = src;
    audio.loop = true;
    // Buffer ahead so the first tap is answered with sound straight away.
    audio.preload = "auto";
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    // A failed download leaves the control showing "off"; the next tap or the button tries again.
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

  const start = useCallback(() => {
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
        // Playback was blocked or the file did not load; the next tap or the music button starts it.
        audio.volume = targetVolume;
        setPlaying(false);
      });
  }, [stopFade, targetVolume]);

  // Try to begin on the cover page; when the browser blocks that, begin on the guest's first tap or key press.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const events = ["click", "pointerup", "touchend", "keydown"] as const;
    const onGesture = (event: Event) => {
      const target = event.target;
      // The music button decides for itself whether to play or pause.
      if (target instanceof Element && target.closest("[data-music-toggle]")) return;
      if (pausedByGuestRef.current) return;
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
      start();
    } else {
      pausedByGuestRef.current = true;
      stopFade();
      audio.pause();
    }
  }, [start, stopFade]);

  const value = useMemo(
    () => ({ available: Boolean(src), playing, start, toggle }),
    [src, playing, start, toggle],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  return useContext(MusicContext);
}

export function MusicButton({ className = "" }: { className?: string }) {
  const { available, playing, toggle } = useMusic();
  if (!available) return null;
  const Icon = playing ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      data-testid="music-toggle"
      data-music-toggle
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Pause the nasheed" : "Play the nasheed"}
      title={playing ? "Pause the nasheed" : "Play the nasheed"}
      className={`grid size-9 shrink-0 place-items-center rounded-full border border-gold/55 text-gold-light transition duration-300 hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${className}`}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}
