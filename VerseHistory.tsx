import { usePreferences } from "@/contexts/PreferencesContext";
import { Button } from "@/components/ui/button";
import { Trash2, Clock } from "lucide-react";

interface VerseHistoryProps {
  onSelectVerse: (
    book: string,
    bookId: string,
    chapter: number,
    verse: number,
    text: string
  ) => void;
}

export function VerseHistory({ onSelectVerse }: VerseHistoryProps) {
  const { verseHistory, clearHistory } = usePreferences();

  if (verseHistory.length === 0) {
    return (
      <div className="p-4 bg-gray-50 dark:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-600 text-center transition-colors">
        <Clock className="h-8 w-8 text-gray-400 dark:text-slate-500 mx-auto mb-2" />
        <p className="text-gray-600 dark:text-slate-300 text-sm">Aucun historique pour le moment</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Historique ({verseHistory.length})
        </h3>
        {verseHistory.length > 0 && (
          <Button
            onClick={clearHistory}
            variant="ghost"
            size="sm"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            aria-label="Effacer l'historique"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {verseHistory.map((verse, index) => (
          <button
            key={`${verse.bookId}-${verse.chapter}-${verse.verse}-${index}`}
            onClick={() =>
              onSelectVerse(
                verse.book,
                verse.bookId,
                verse.chapter,
                verse.verse,
                verse.text
              )
            }
            className="w-full text-left p-3 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:border-blue-400 hover:bg-blue-50 dark:hover:border-blue-400 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="font-semibold text-gray-900 dark:text-white">
              {verse.book} {verse.chapter}:{verse.verse}
            </div>
            <div className="text-sm text-gray-600 dark:text-slate-400 line-clamp-2 mt-1">
              {verse.text}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
