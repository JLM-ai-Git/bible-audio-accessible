import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useCoquiTTS } from "@/hooks/useCoquiTTS";
import { Play, Pause, Square, Volume2, Copy, Check } from "lucide-react";
import { toast } from "sonner";

interface BibleAudioPlayerProps {
  verseText: string;
  verseReference: string;
  language?: string;
  onLanguageChange?: (language: string) => void;
}

const LANGUAGE_MAP: Record<string, string> = {
  "fr-FR": "fr",
  "fr-FR-male": "fr-male",
  "en-US": "en",
  "en-GB": "en",
  "de-DE": "de",
  "es-ES": "es",
  "it-IT": "it",
  "system-fr": "system-fr",
};

export function BibleAudioPlayer({
  verseText,
  verseReference,
  language = "fr-FR",
  onLanguageChange,
}: BibleAudioPlayerProps) {
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [copied, setCopied] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(language);

  const languageCode = LANGUAGE_MAP[selectedLanguage] || "fr";

  const {
    speak,
    stop,
    isLoading,
    isPlaying,
    error,
    currentLanguage,
    setLanguage,
    setSpeed: setCoquiSpeed,
  } = useCoquiTTS({
    language: languageCode,
    speed,
    onStart: () => {
      // Optionnel: afficher une notification
    },
    onEnd: () => {
      // Optionnel: afficher une notification
    },
    onError: (errorMsg) => {
      toast.error(`Erreur TTS: ${errorMsg}`);
    },
  });

  const handleSpeak = () => {
    speak(verseText);
  };

  const handleLanguageChange = (newLanguage: string) => {
    setSelectedLanguage(newLanguage);
    const langCode = LANGUAGE_MAP[newLanguage] || "fr";
    setLanguage(langCode);
    onLanguageChange?.(newLanguage);
  };

  const handleSpeedChange = (newSpeed: number[]) => {
    const speedValue = newSpeed[0];
    setSpeed(speedValue);
    setCoquiSpeed(speedValue);
  };

  const handleCopyVerse = () => {
    const textToCopy = `${verseReference}\n${verseText}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      toast.success("Verset copié dans le presse-papiers");
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="space-y-4 p-6 bg-white dark:bg-slate-800 rounded-lg shadow-lg transition-colors">
      {/* Verse Reference and Text */}
      <div className="space-y-3">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
          {verseReference}
        </h3>
        <p className="text-lg leading-relaxed text-gray-700 dark:text-slate-300 border-l-4 border-blue-500 pl-4">
          {verseText}
        </p>
      </div>

      {/* Playback Controls */}
      <div className="flex gap-3 flex-wrap">
        <Button
          onClick={handleSpeak}
          disabled={isLoading || !verseText}
          className="flex-1 h-12 text-base font-semibold bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Lire le verset"
        >
          <Play className="h-5 w-5 mr-2" />
          {isLoading ? "Chargement..." : "Lire"}
        </Button>

        {isPlaying && (
          <Button
            onClick={stop}
            className="flex-1 h-12 text-base font-semibold bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600"
            title="Arrêter la lecture"
          >
            <Square className="h-5 w-5 mr-2" />
            Arrêter
          </Button>
        )}

        <Button
          onClick={handleCopyVerse}
          variant="outline"
          className="h-12 px-4 text-base font-semibold"
          title="Copier le verset"
        >
          {copied ? (
            <Check className="h-5 w-5" />
          ) : (
            <Copy className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-700 dark:text-red-400 text-base">
          {error}
        </div>
      )}

      {/* Collapsible Synthesis Controls */}
      <Accordion type="single" collapsible className="border rounded-lg dark:border-slate-700">
        <AccordionItem value="synthesis-controls" className="border-0">
          <AccordionTrigger className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
            <div className="flex items-center gap-2">
              <Volume2 className="h-5 w-5" />
              <span className="text-lg font-semibold">Paramètres de Synthèse Vocale</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 py-4 border-t dark:border-slate-700 space-y-4">
            {/* Language Selection */}
            <div className="space-y-2">
              <label className="block text-base font-semibold text-gray-900 dark:text-white">
                Langue de Synthèse Vocale
              </label>
              <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
                <SelectTrigger className="w-full h-10 text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fr-FR">Français (Femme)</SelectItem>
                  <SelectItem value="fr-FR-male">Français (Homme)</SelectItem>
                  <SelectItem value="en-US">English (US)</SelectItem>
                  <SelectItem value="en-GB">English (UK)</SelectItem>
                  <SelectItem value="de-DE">Deutsch</SelectItem>
                  <SelectItem value="es-ES">Español</SelectItem>
                  <SelectItem value="it-IT">Italiano</SelectItem>
                  <SelectItem value="system-fr">Voix Système (Web Speech API)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Speed Control */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-base font-semibold text-gray-900 dark:text-white">
                  Vitesse de Lecture
                </label>
                <span className="text-base font-semibold text-blue-600 dark:text-blue-400">
                  {speed.toFixed(2)}x
                </span>
              </div>
              <Slider
                value={[speed]}
                onValueChange={handleSpeedChange}
                min={0.5}
                max={2}
                step={0.1}
                className="w-full"
              />
            </div>

            {/* Volume Control */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-base font-semibold text-gray-900 dark:text-white">
                  Volume
                </label>
                <span className="text-base font-semibold text-blue-600 dark:text-blue-400">
                  {Math.round(volume * 100)}%
                </span>
              </div>
              <Slider
                value={[volume]}
                onValueChange={(value) => setVolume(value[0])}
                min={0}
                max={1}
                step={0.1}
                className="w-full"
              />
            </div>


          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
