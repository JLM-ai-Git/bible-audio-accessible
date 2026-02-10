import { useState, useCallback, useRef, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { useSpeechSynthesis } from './useSpeechSynthesis';

interface UseCoquiTTSOptions {
  language?: string;
  speed?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
}

interface UseCoquiTTSReturn {
  isLoading: boolean;
  isPlaying: boolean;
  error: string | null;
  speak: (text: string) => Promise<void>;
  stop: () => void;
  setLanguage: (language: string) => void;
  setSpeed: (speed: number) => void;
  currentLanguage: string;
  currentSpeed: number;
}

export function useCoquiTTS(options: UseCoquiTTSOptions = {}): UseCoquiTTSReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState(options.language || 'fr');
  const [speed, setSpeed] = useState(options.speed || 1.0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthesizeMutation = trpc.bible.synthesizeAudio.useMutation();
  const isPlayingRef = useRef(false);

  const languageMap: Record<string, string> = {
    'fr': 'fr-FR',
    'en': 'en-US',
    'de': 'de-DE',
    'es': 'es-ES',
    'it': 'it-IT',
    'system-fr': 'fr-FR',
  };

  // Créer un nouveau hook useSpeechSynthesis pour chaque langue
  const fallbackSpeech = useSpeechSynthesis({
    language: languageMap[language] || 'fr-FR',
    rate: speed,
  });

  // Arrêter la lecture quand la langue change (mais pas si on est en train de jouer)
  useEffect(() => {
    // Ne pas arrêter si on est en train de jouer
    if (!isPlayingRef.current) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      fallbackSpeech.stop();
      setIsPlaying(false);
      setError(null);
    }
  }, [language, fallbackSpeech]);

  const speak = useCallback(
    async (text: string) => {
      if (!text.trim()) {
        setError('Le texte ne peut pas être vide');
        return;
      }

      setIsLoading(true);
      setError(null);
      options.onStart?.();

      try {
        if (language === 'system-fr') {
          console.log('[TTS] Utilisation de Web Speech API');
          setIsLoading(false);
          setIsPlaying(true);
          isPlayingRef.current = true;
          fallbackSpeech.speak(text);
          options.onEnd?.();
          return;
        }

        const result = await synthesizeMutation.mutateAsync({
          text,
          language,
          speed,
        });

        if (!result.success || result.useFallback) {
          console.log('[TTS] Basculement vers Web Speech API:', result.message);
          setIsLoading(false);
          setIsPlaying(true);
          isPlayingRef.current = true;
          fallbackSpeech.speak(text);
          options.onEnd?.();
          return;
        }

        if (!result.audio) {
          throw new Error('Pas d\'audio retourné par le serveur');
        }

        try {
          // Créer une data URL directement depuis le base64
          const mimeType = result.mimeType || 'audio/mpeg';
          const audioUrl = `data:${mimeType};base64,${result.audio}`;
          console.log('[TTS] Data URL créée:', { mimeType, length: result.audio.length });

          if (!audioRef.current) {
            audioRef.current = new Audio();
            audioRef.current.setAttribute('playsinline', 'true');
            audioRef.current.onended = () => {
              console.log('[TTS] Lecture terminée');
              setIsPlaying(false);
              isPlayingRef.current = false;
              options.onEnd?.();
            };
            audioRef.current.onerror = (e) => {
              const errorCode = audioRef.current?.error?.code;
              const errorMsg = audioRef.current?.error?.message || 'Unknown error';
              console.error('[TTS] Erreur audio:', { code: errorCode, message: errorMsg });
              setError(`Erreur audio: ${errorMsg}`);
              setIsPlaying(false);
              isPlayingRef.current = false;
              options.onError?.(`Erreur audio: ${errorMsg}`);
            };
          }

          audioRef.current.src = audioUrl;
          console.log('[TTS] Src défini');
          setIsPlaying(true);
          isPlayingRef.current = true;
          setIsLoading(false);
          
          try {
            console.log('[TTS] Tentative de lecture...');
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
              await playPromise;
              console.log('[TTS] Lecture lancée');
            }
          } catch (playError) {
            console.error('[TTS] Erreur lors de la lecture:', playError);
            const errorMsg = playError instanceof Error ? playError.message : 'Impossible de lire l\'audio';
            setError(errorMsg);
            setIsPlaying(false);
            isPlayingRef.current = false;
            options.onError?.(errorMsg);
          }
        } catch (err) {
          console.error('[TTS] Erreur lors de la création de la data URL:', err);
          throw new Error('Impossible de créer l\'audio');
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erreur inconnue';
        console.warn('[TTS] Erreur TTS, basculement vers Web Speech API:', errorMsg);
        setError(errorMsg);
        setIsLoading(false);
        setIsPlaying(true);
        isPlayingRef.current = true;
        fallbackSpeech.speak(text);
        options.onEnd?.();
      } finally {
        setIsLoading(false);
      }
    },
    [language, speed, options, synthesizeMutation, fallbackSpeech]
  );

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      isPlayingRef.current = false;
    }
    fallbackSpeech.stop();
  }, [fallbackSpeech]);

  return {
    isLoading,
    isPlaying: isPlaying || fallbackSpeech.isPlaying,
    error,
    speak,
    stop,
    setLanguage,
    setSpeed,
    currentLanguage: language,
    currentSpeed: speed,
  };
}
