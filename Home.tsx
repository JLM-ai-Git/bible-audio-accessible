import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BibleVerseSelector } from "@/components/BibleVerseSelector";
import { BibleAudioPlayer } from "@/components/BibleAudioPlayer";
import { AccessibilityControls } from "@/components/AccessibilityControls";
import { VerseHistory } from "@/components/VerseHistory";
import { usePreferences } from "@/contexts/PreferencesContext";
import { BookOpen, ChevronDown, ChevronUp, Share2 } from "lucide-react";
import { toast } from "sonner";

interface SelectedVerseRange {
  book: string;
  bookId: string;
  chapter: number;
  verses: number[];
  texts: string[];
}

export default function Home() {
  const [selectedVerse, setSelectedVerse] = useState<{
    book: string;
    bookId: string;
    chapter: number;
    verse: number;
    text: string;
  } | null>(null);
  const [selectedVerses, setSelectedVerses] = useState<SelectedVerseRange | null>(null);
  const [language, setLanguage] = useState("fr-FR");
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);
  const { addToHistory } = usePreferences();

  const handleVerseSelect = (
    book: string,
    bookId: string,
    chapter: number,
    verse: number,
    text: string
  ) => {
    setSelectedVerse({ book, bookId, chapter, verse, text });
    setSelectedVerses(null);
    // Add to history
    addToHistory({
      book,
      bookId,
      chapter,
      verse,
      text,
      timestamp: Date.now(),
    });
  };

  const handleMultipleVersesSelect = (ranges: SelectedVerseRange[]) => {
    if (ranges.length > 0) {
      const range = ranges[0];
      setSelectedVerses(range);
      setSelectedVerse(null);
      if (range.verses.length > 0) {
        addToHistory({
          book: range.book,
          bookId: range.bookId,
          chapter: range.chapter,
          verse: range.verses[0],
          text: range.texts[0],
          timestamp: Date.now(),
        });
      }
    }
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
  };

  const handleShareVerse = () => {
    if (!selectedVerse && !selectedVerses) {
      toast.error("Veuillez sélectionner un verset d'abord");
      return;
    }

    const verseRef = selectedVerse
      ? `${selectedVerse.book} ${selectedVerse.chapter}:${selectedVerse.verse}`
      : `${selectedVerses!.book} ${selectedVerses!.chapter}:${selectedVerses!.verses.join(", ")}`;
    
    const verseText = selectedVerse ? selectedVerse.text : selectedVerses!.texts.join(" ");
    
    const shareText = `${verseRef}\n\n${verseText}`;
    
    // Copy to clipboard
    navigator.clipboard.writeText(shareText).then(() => {
      toast.success("Verset copié dans le presse-papiers!");
    }).catch(() => {
      toast.error("Impossible de copier le verset");
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 transition-colors">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-50 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Bible Audio Accessible
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Verse Selector */}
          <div className="lg:col-span-1">
            <div className="sticky top-32 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Sélectionner un Verset
                </h2>
                <BibleVerseSelector 
                  onVerseSelect={handleVerseSelect}
                  onMultipleVersesSelect={handleMultipleVersesSelect}
                />
              </div>
            </div>
          </div>

          {/* Audio Player and History */}
          <div className="lg:col-span-2 space-y-8">
            {/* Audio Player */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Lecteur Audio
              </h2>
              {selectedVerse ? (
                <div className="space-y-4">
                  <BibleAudioPlayer
                    verseText={selectedVerse.text}
                    verseReference={`${selectedVerse.book} ${selectedVerse.chapter}:${selectedVerse.verse}`}
                    language={language}
                    onLanguageChange={handleLanguageChange}
                  />
                  <Button
                    onClick={handleShareVerse}
                    className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
                  >
                    <Share2 className="h-4 w-4" />
                    Partager ce verset
                  </Button>
                </div>
              ) : selectedVerses ? (
                <div className="space-y-4">
                  <BibleAudioPlayer
                    verseText={selectedVerses.texts.join(" ")}
                    verseReference={`${selectedVerses.book} ${selectedVerses.chapter}:${selectedVerses.verses.join(", ")}`}
                    language={language}
                    onLanguageChange={handleLanguageChange}
                  />
                  <Button
                    onClick={handleShareVerse}
                    className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
                  >
                    <Share2 className="h-4 w-4" />
                    Partager ces versets
                  </Button>
                </div>
              ) : (
                <div className="p-8 bg-white dark:bg-slate-800 rounded-lg shadow-lg border-2 border-dashed border-gray-300 dark:border-slate-600 text-center transition-colors">
                  <BookOpen className="h-16 w-16 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
                  <p className="text-xl text-gray-600 dark:text-slate-300 font-semibold mb-2">
                    Aucun verset sélectionné
                  </p>
                  <p className="text-gray-500 dark:text-slate-400">
                    Sélectionnez un verset dans le panneau de gauche pour commencer la lecture.
                  </p>
                </div>
              )}
            </div>

            {/* Verse History */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Historique
              </h2>
              <VerseHistory onSelectVerse={handleVerseSelect} />
            </div>
          </div>
        </div>
      </main>

      {/* Accessibility Section - Collapsible */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-gray-200 dark:border-slate-700 transition-colors">
          <button
            onClick={() => setAccessibilityOpen(!accessibilityOpen)}
            className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            aria-expanded={accessibilityOpen}
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Accessibilité
            </h3>
            {accessibilityOpen ? (
              <ChevronUp className="h-5 w-5 text-gray-600 dark:text-slate-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-600 dark:text-slate-400" />
            )}
          </button>
          
          {accessibilityOpen && (
            <div className="border-t border-gray-200 dark:border-slate-700 p-4">
              <AccessibilityControls />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
