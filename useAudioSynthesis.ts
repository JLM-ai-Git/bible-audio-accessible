import { useEffect, useRef, useState } from "react";

interface UseAudioSynthesisOptions {
  language?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

interface UseAudioSynthesisReturn {
  speak: (text: string) => Promise<void>;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  isPlaying: boolean;
  isPaused: boolean;
  error: string | null;
  isSupported: boolean;
  isLoading: boolean;
}

/**
 * Custom hook for audio synthesis with fallback support
 * First tries Web Speech API, then falls back to fetching audio from server
 */
export function useAudioSynthesis(
  options: UseAudioSynthesisOptions = {}
): UseAudioSynthesisReturn {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const synth = useRef<SpeechSynthesis | null>(null);
  const usingWebSpeech = useRef(false);

  // Initialize
  useEffect(() => {
    // Create audio element for fallback
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.addEventListener("play", () => {
        setIsPlaying(true);
        setIsPaused(false);
      });
      audioRef.current.addEventListener("pause", () => {
        setIsPaused(true);
      });
      audioRef.current.addEventListener("ended", () => {
        setIsPlaying(false);
        setIsPaused(false);
      });
      audioRef.current.addEventListener("error", () => {
        setError("Erreur lors de la lecture audio");
        setIsPlaying(false);
      });
    }

    // Check for Web Speech API
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      synth.current = window.speechSynthesis;
    }
  }, []);

  const speak = async (text: string) => {
    if (!text || text.trim().length === 0) {
      setError("Aucun texte à lire");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      // Try Web Speech API first
      if (synth.current && typeof window !== "undefined") {
        try {
          synth.current.cancel();
          
          const utterance = new SpeechSynthesisUtterance(text);
          const rate = options.rate ? Math.max(0.1, Math.min(10, options.rate)) : 1;
          const pitch = options.pitch ? Math.max(0, Math.min(2, options.pitch)) : 1;
          const volume = options.volume ? Math.max(0, Math.min(1, options.volume)) : 1;

          utterance.rate = rate;
          utterance.pitch = pitch;
          utterance.volume = volume;

          if (options.language) {
            utterance.lang = options.language;
          } else {
            utterance.lang = "fr-FR";
          }

          let hasStarted = false;
          let hasError = false;

          utterance.onstart = () => {
            hasStarted = true;
            setIsPlaying(true);
            setIsPaused(false);
            setError(null);
            setIsLoading(false);
            usingWebSpeech.current = true;
          };

          utterance.onend = () => {
            setIsPlaying(false);
            setIsPaused(false);
          };

          utterance.onerror = (event) => {
            hasError = true;
            console.error("Web Speech error:", event.error);
          };

          synthRef.current = utterance;
          synth.current.speak(utterance);

          // Wait a bit to see if Web Speech works
          await new Promise((resolve) => setTimeout(resolve, 500));

          if (!hasStarted && !hasError) {
            // Web Speech didn't start, try fallback
            throw new Error("Web Speech API not responding");
          }

          if (hasError) {
            throw new Error("Web Speech API error");
          }

          return;
        } catch (err) {
          console.warn("Web Speech API failed, trying fallback:", err);
        }
      }

      // Fallback: Use server-side synthesis
      if (!audioRef.current) {
        throw new Error("Audio element not available");
      }

      usingWebSpeech.current = false;

      // For now, we'll show a message that audio synthesis is being prepared
      // In production, this would call a server endpoint that uses a TTS service
      setError("Synthèse vocale en préparation...");
      setIsLoading(false);
      
      // This is a placeholder - in production, you would:
      // 1. Call a server endpoint that uses a TTS API (Google, Azure, etc.)
      // 2. Get back an audio URL
      // 3. Play it with audioRef.current.src = audioUrl; audioRef.current.play();
      
    } catch (err) {
      console.error("Error in speak function:", err);
      setError(
        `Erreur: ${err instanceof Error ? err.message : "Erreur inconnue"}`
      );
      setIsPlaying(false);
      setIsLoading(false);
    }
  };

  const stop = () => {
    if (usingWebSpeech.current && synth.current) {
      synth.current.cancel();
    } else if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setIsPaused(false);
    setError(null);
  };

  const pause = () => {
    if (usingWebSpeech.current && synth.current) {
      synth.current.pause();
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const resume = () => {
    if (usingWebSpeech.current && synth.current) {
      synth.current.resume();
    } else if (audioRef.current) {
      audioRef.current.play();
    }
  };

  return {
    speak,
    stop,
    pause,
    resume,
    isPlaying,
    isPaused,
    error,
    isSupported,
    isLoading,
  };
}
