import { useEffect, useRef, useState } from "react";

interface UseSpeechSynthesisOptions {
  language?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

interface UseSpeechSynthesisReturn {
  speak: (text: string) => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  isPlaying: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  error: string | null;
  availableVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  setSelectedVoice: (voice: SpeechSynthesisVoice) => void;
  isSupported: boolean;
}

/**
 * Custom hook for Web Speech Synthesis API
 * Provides text-to-speech functionality with pause/resume support
 */
export function useSpeechSynthesis(
  options: UseSpeechSynthesisOptions = {}
): UseSpeechSynthesisReturn {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const synth = useRef<SpeechSynthesis | null>(null);

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      synth.current = window.speechSynthesis;
      setIsSupported(true);

      // Get available voices with retry logic
      const updateVoices = () => {
        try {
          const voices = window.speechSynthesis.getVoices();
          if (voices.length > 0) {
            setAvailableVoices(voices);

            // Select French voice by default if available
            const frenchVoice = voices.find((v) => v.lang.startsWith("fr"));
            if (frenchVoice) {
              setSelectedVoice(frenchVoice);
            } else if (voices.length > 0) {
              setSelectedVoice(voices[0]);
            }
          }
        } catch (err) {
          console.error("Error getting voices:", err);
        }
      };

      // Initial call
      updateVoices();

      // Listen for voice list changes
      const voicesChangedHandler = () => {
        updateVoices();
      };

      window.speechSynthesis.onvoiceschanged = voicesChangedHandler;

      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    } else {
      setIsSupported(false);
      setError("Speech synthesis not supported in this browser");
    }
  }, []);

  const speak = (text: string) => {
    if (!synth.current) {
      setError("Speech synthesis not available");
      return;
    }

    if (!text || text.trim().length === 0) {
      setError("No text to speak");
      return;
    }

    try {
      // Cancel any ongoing speech only if something is actually playing
      if (isPlaying || isSpeaking) {
        synth.current.cancel();
      }
      setError(null);

      const utterance = new SpeechSynthesisUtterance(text);

      // Set options with proper defaults
      const rate = options.rate ? Math.max(0.1, Math.min(10, options.rate)) : 1;
      const pitch = options.pitch ? Math.max(0, Math.min(2, options.pitch)) : 1;
      const volume = options.volume ? Math.max(0, Math.min(1, options.volume)) : 1;

      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = volume;

      // Set language
      if (options.language) {
        utterance.lang = options.language;
      } else if (selectedVoice) {
        utterance.lang = selectedVoice.lang;
      } else {
        utterance.lang = "fr-FR"; // Default to French
      }

      // Set voice if available
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      // Event handlers
      utterance.onstart = () => {
        setIsPlaying(true);
        setIsSpeaking(true);
        setIsPaused(false);
        setError(null);
      };

      utterance.onend = () => {
        setIsPlaying(false);
        setIsSpeaking(false);
        setIsPaused(false);
      };

      utterance.onerror = (event) => {
        console.error("Speech synthesis error:", event.error);
        let errorMessage = "Speech synthesis error";
        
        if (event.error === "network") {
          errorMessage = "Network error during speech synthesis";
        } else if (event.error === "synthesis-failed") {
          errorMessage = "Speech synthesis failed. Please try again.";
        } else if (event.error === "not-allowed") {
          errorMessage = "Speech synthesis not allowed";
        } else if (event.error === "invalid-argument") {
          errorMessage = "Invalid speech synthesis argument";
        } else if (event.error === "interrupted") {
          // Ignore interrupted errors - they happen when switching voices
          console.log("Speech synthesis was interrupted (normal when switching voices)");
          return;
        }
        
        setError(errorMessage);
        setIsPlaying(false);
        setIsSpeaking(false);
      };

      utterance.onpause = () => {
        setIsPaused(true);
      };

      utterance.onresume = () => {
        setIsPaused(false);
      };

      synthRef.current = utterance;
      synth.current.speak(utterance);
    } catch (err) {
      console.error("Error in speak function:", err);
      setError(`Error: ${err instanceof Error ? err.message : "Unknown error"}`);
      setIsPlaying(false);
      setIsSpeaking(false);
    }
  };

  const stop = () => {
    if (synth.current) {
      try {
        synth.current.cancel();
        setIsPlaying(false);
        setIsSpeaking(false);
        setIsPaused(false);
        setError(null);
      } catch (err) {
        console.error("Error stopping speech:", err);
      }
    }
  };

  const pause = () => {
    if (synth.current && isPlaying) {
      try {
        synth.current.pause();
      } catch (err) {
        console.error("Error pausing speech:", err);
      }
    }
  };

  const resume = () => {
    if (synth.current && isPaused) {
      try {
        synth.current.resume();
      } catch (err) {
        console.error("Error resuming speech:", err);
      }
    }
  };

  return {
    speak,
    stop,
    pause,
    resume,
    isPlaying,
    isSpeaking,
    isPaused,
    error,
    availableVoices,
    selectedVoice,
    setSelectedVoice,
    isSupported,
  };
}
