import React, { createContext, useContext, useEffect, useState } from "react";

export type FontSize = 100 | 125 | 150 | 175 | 200;
export type Theme = "light" | "dark";

interface VerseHistory {
  book: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  timestamp: number;
}

interface PreferencesContextType {
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  verseHistory: VerseHistory[];
  addToHistory: (verse: VerseHistory) => void;
  clearHistory: () => void;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(
  undefined
);

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [fontSize, setFontSize] = useState<FontSize>(100);
  const [theme, setTheme] = useState<Theme>("light");
  const [verseHistory, setVerseHistory] = useState<VerseHistory[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedFontSize = localStorage.getItem("fontSize") as FontSize | null;
    const savedTheme = localStorage.getItem("theme") as Theme | null;
    const savedHistory = localStorage.getItem("verseHistory");

    if (savedFontSize) {
      setFontSize(savedFontSize);
    }
    if (savedTheme) {
      setTheme(savedTheme);
    }
    if (savedHistory) {
      try {
        setVerseHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse verse history:", e);
      }
    }

    setIsHydrated(true);
  }, []);

  // Save fontSize to localStorage
  const handleSetFontSize = (size: FontSize) => {
    setFontSize(size);
    localStorage.setItem("fontSize", size.toString());
    document.documentElement.style.fontSize = `${16 * (size / 100)}px`;
  };

  // Save theme to localStorage
  const handleSetTheme = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Add verse to history (max 10 items)
  const handleAddToHistory = (verse: VerseHistory) => {
    setVerseHistory((prev) => {
      // Remove duplicate if it exists
      const filtered = prev.filter(
        (v) =>
          !(
            v.bookId === verse.bookId &&
            v.chapter === verse.chapter &&
            v.verse === verse.verse
          )
      );
      // Add new verse to the beginning
      const updated = [verse, ...filtered].slice(0, 10);
      localStorage.setItem("verseHistory", JSON.stringify(updated));
      return updated;
    });
  };

  // Clear history
  const handleClearHistory = () => {
    setVerseHistory([]);
    localStorage.removeItem("verseHistory");
  };

  // Apply theme on hydration
  useEffect(() => {
    if (isHydrated) {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      document.documentElement.style.fontSize = `${16 * (fontSize / 100)}px`;
    }
  }, [isHydrated, theme, fontSize]);

  return (
    <PreferencesContext.Provider
      value={{
        fontSize,
        setFontSize: handleSetFontSize,
        theme,
        setTheme: handleSetTheme,
        verseHistory,
        addToHistory: handleAddToHistory,
        clearHistory: handleClearHistory,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (context === undefined) {
    throw new Error(
      "usePreferences must be used within a PreferencesProvider"
    );
  }
  return context;
}
