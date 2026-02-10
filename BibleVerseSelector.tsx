import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

interface BibleVerseSelectorProps {
  onVerseSelect: (book: string, bookId: string, chapter: number, verse: number, text: string) => void;
  onMultipleVersesSelect?: (ranges: Array<{
    book: string;
    bookId: string;
    chapter: number;
    verses: number[];
    texts: string[];
  }>) => void;
  defaultTranslation?: string;
}

export function BibleVerseSelector({ 
  onVerseSelect, 
  onMultipleVersesSelect,
  defaultTranslation = "ls1910" 
}: BibleVerseSelectorProps) {
  const [translation, setTranslation] = useState(defaultTranslation);
  const [selectedBook, setSelectedBook] = useState<string>("");
  const [selectedBookId, setSelectedBookId] = useState<string>("");
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [selectedVerses, setSelectedVerses] = useState<Set<number>>(new Set());
  const [lastSelectedVerse, setLastSelectedVerse] = useState<number | null>(null);

  // Fetch books
  const { data: books, isLoading: booksLoading } = trpc.bible.getBooks.useQuery({
    translation,
  });

  // Fetch chapters
  const { data: chapters, isLoading: chaptersLoading } = trpc.bible.getChapters.useQuery(
    { translation, bookId: selectedBookId },
    { enabled: !!selectedBookId }
  );

  // Fetch verses
  const { data: verses, isLoading: versesLoading } = trpc.bible.getVerses.useQuery(
    { translation, bookId: selectedBookId, chapter: selectedChapter || 1 },
    { enabled: !!selectedBookId && selectedChapter !== null }
  );

  // Reset selections when translation changes
  useEffect(() => {
    setSelectedBook("");
    setSelectedBookId("");
    setSelectedChapter(null);
    setSelectedVerses(new Set());
    setLastSelectedVerse(null);
  }, [translation]);

  // Reset chapter and verse when book changes
  useEffect(() => {
    setSelectedChapter(null);
    setSelectedVerses(new Set());
    setLastSelectedVerse(null);
  }, [selectedBookId]);

  // Reset verse when chapter changes
  useEffect(() => {
    setSelectedVerses(new Set());
    setLastSelectedVerse(null);
  }, [selectedChapter]);

  const handleVerseClick = (verseNumber: number, event: React.MouseEvent) => {
    event.preventDefault();
    
    if (event.ctrlKey || event.metaKey) {
      // Ctrl+Click: Toggle individual verse
      const newSelected = new Set(selectedVerses);
      if (newSelected.has(verseNumber)) {
        newSelected.delete(verseNumber);
      } else {
        newSelected.add(verseNumber);
      }
      setSelectedVerses(newSelected);
      setLastSelectedVerse(verseNumber);
      
      // Auto-update with multiple verses
      if (onMultipleVersesSelect && newSelected.size > 0) {
        const verseNumbers = Array.from(newSelected).sort((a, b) => a - b);
        const verseTexts = verseNumbers.map(v => verses?.find(verse => verse.verse === v)?.text || "");
        onMultipleVersesSelect([{
          book: selectedBook,
          bookId: selectedBookId,
          chapter: selectedChapter || 1,
          verses: verseNumbers,
          texts: verseTexts,
        }]);
      }
    } else if (event.shiftKey && lastSelectedVerse !== null) {
      // Shift+Click: Select range
      const start = Math.min(lastSelectedVerse, verseNumber);
      const end = Math.max(lastSelectedVerse, verseNumber);
      const newSelected = new Set<number>();
      for (let i = start; i <= end; i++) {
        newSelected.add(i);
      }
      setSelectedVerses(newSelected);
      setLastSelectedVerse(verseNumber);
      
      // Auto-update with range
      if (onMultipleVersesSelect) {
        const verseNumbers = Array.from(newSelected).sort((a, b) => a - b);
        const verseTexts = verseNumbers.map(v => verses?.find(verse => verse.verse === v)?.text || "");
        onMultipleVersesSelect([{
          book: selectedBook,
          bookId: selectedBookId,
          chapter: selectedChapter || 1,
          verses: verseNumbers,
          texts: verseTexts,
        }]);
      }
    } else {
      // Simple click: Toggle verse selection (for mobile multi-select)
      const newSelected = new Set(selectedVerses);
      if (newSelected.has(verseNumber)) {
        // If already selected, deselect it
        newSelected.delete(verseNumber);
      } else {
        // If not selected, add it to the selection
        newSelected.add(verseNumber);
      }
      setSelectedVerses(newSelected);
      setLastSelectedVerse(verseNumber);
      
      // Auto-update with multiple verses
      if (onMultipleVersesSelect && newSelected.size > 0) {
        const verseNumbers = Array.from(newSelected).sort((a, b) => a - b);
        const verseTexts = verseNumbers.map(v => verses?.find(verse => verse.verse === v)?.text || "");
        onMultipleVersesSelect([{
          book: selectedBook,
          bookId: selectedBookId,
          chapter: selectedChapter || 1,
          verses: verseNumbers,
          texts: verseTexts,
        }]);
      } else if (newSelected.size === 1) {
        // For single verse, also call onVerseSelect for backward compatibility
        const verseData = verses?.find((v) => v.verse === verseNumber);
        if (verseData) {
          onVerseSelect(selectedBook, selectedBookId, selectedChapter || 1, verseNumber, verseData.text);
        }
      }
    }
  };

  const handleReadWholeChapter = () => {
    if (selectedChapter !== null && verses) {
      const verseNumbers = verses.map(v => v.verse);
      const verseTexts = verses.map(v => v.text);
      
      if (onMultipleVersesSelect) {
        onMultipleVersesSelect([{
          book: selectedBook,
          bookId: selectedBookId,
          chapter: selectedChapter,
          verses: verseNumbers,
          texts: verseTexts,
        }]);
      }
    }
  };

  return (
    <div className="space-y-6 p-6 bg-white dark:bg-slate-800 rounded-lg shadow-lg transition-colors">
      <div className="space-y-2">
        <label className="block text-lg font-semibold text-gray-900 dark:text-white">
          Traduction Biblique
        </label>
        <Select value={translation} onValueChange={setTranslation}>
          <SelectTrigger className="w-full h-12 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ls1910">Louis Segond 1910 (Français)</SelectItem>
            <SelectItem value="web">World English Bible</SelectItem>
            <SelectItem value="kjv">King James Version</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Book Selection */}
      <div className="space-y-2">
        <label className="block text-lg font-semibold text-gray-900 dark:text-white">
          Livre
        </label>
        <Select value={selectedBookId} onValueChange={(value) => {
          const book = books?.find((b) => b.id === value);
          if (book) {
            setSelectedBookId(value);
            setSelectedBook(book.name);
          }
        }}>
          <SelectTrigger className="w-full h-12 text-base" disabled={booksLoading || !books}>
            <SelectValue placeholder={booksLoading ? "Chargement..." : "Sélectionner un livre"} />
          </SelectTrigger>
          <SelectContent>
            {books?.map((book) => (
              <SelectItem key={book.id} value={book.id}>
                {book.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Chapter Selection - Matrix Grid */}
      {selectedBookId && (
        <div className="space-y-2">
          <label className="block text-lg font-semibold text-gray-900 dark:text-white">
            Chapitre
          </label>
          {chaptersLoading ? (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-400" />
              <span className="ml-2 text-gray-600 dark:text-slate-300">Chargement des chapitres...</span>
            </div>
          ) : chapters && chapters.length > 0 ? (
            <div className="grid gap-2" style={{
              gridTemplateColumns: 'repeat(auto-fit, minmax(3rem, 1fr))',
            }}>
              {chapters.map((ch) => {
                const chapterNum = typeof ch === 'object' && 'chapter' in ch ? ch.chapter : (ch as unknown as number);
                return (
                  <button
                    key={chapterNum}
                    onClick={() => setSelectedChapter(chapterNum)}
                    className={`
                      h-12 rounded font-semibold text-base transition-all
                      ${selectedChapter === chapterNum
                        ? 'bg-blue-600 text-white dark:bg-blue-500'
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-slate-600'
                      }
                      border-2 border-transparent
                      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800
                    `}
                    title={`Chapitre ${chapterNum}`}
                    aria-label={`Chapitre ${chapterNum}${selectedChapter === chapterNum ? ' (sélectionné)' : ''}`}
                  >
                    {chapterNum}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      )}

      {/* Verse Selection Grid */}
      {selectedChapter !== null && versesLoading && (
        <div className="flex items-center justify-center p-4">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-400" />
          <span className="ml-2 text-gray-600 dark:text-slate-300">Chargement des versets...</span>
        </div>
      )}
      {selectedChapter !== null && !versesLoading && verses && verses.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-lg font-semibold text-gray-900 dark:text-white">
              Versets ({selectedVerses.size} sélectionné{selectedVerses.size !== 1 ? 's' : ''})
            </label>
            <span className="text-sm text-gray-600 dark:text-slate-400">
              Clic: toggle | Ctrl+Clic: multiple | Shift+Clic: plage
            </span>
          </div>

          {/* Verse Grid - Responsive Matrix */}
          <div className="grid gap-2" style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(3rem, 1fr))',
          }}>
            {verses.map((verse) => (
              <button
                key={verse.verse}
                onClick={(e) => handleVerseClick(verse.verse, e)}
                className={`
                  h-12 rounded font-semibold text-base transition-all
                  ${selectedVerses.has(verse.verse)
                    ? 'bg-blue-600 text-white dark:bg-blue-500'
                    : 'bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-slate-600'
                  }
                  border-2 border-transparent
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800
                `}
                title={`Verset ${verse.verse}`}
                aria-label={`Verset ${verse.verse}${selectedVerses.has(verse.verse) ? ' (sélectionné)' : ''}`}
              >
                {verse.verse}
              </button>
            ))}
          </div>

          {/* Action Button - Only "Lire le chapitre" */}
          <Button
            onClick={handleReadWholeChapter}
            className="w-full h-12 text-base font-semibold bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600"
          >
            Lire le chapitre
          </Button>
        </div>
      )}
    </div>
  );
}
