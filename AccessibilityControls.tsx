import { usePreferences } from "@/contexts/PreferencesContext";
import { Button } from "@/components/ui/button";
import { Moon, Sun, ZoomIn, ZoomOut } from "lucide-react";

export function AccessibilityControls() {
  const { fontSize, setFontSize, theme, setTheme } = usePreferences();

  const fontSizes: Array<100 | 125 | 150 | 175 | 200> = [100, 125, 150, 175, 200];

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-white dark:bg-slate-800 rounded-lg shadow-md border border-gray-200 dark:border-slate-700 transition-colors">
      {/* Font Size Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <ZoomOut className="h-5 w-5 text-gray-600 dark:text-slate-400 flex-shrink-0" />
        <div className="flex flex-wrap gap-1">
          {fontSizes.map((size) => (
            <button
              key={size}
              onClick={() => setFontSize(size as 100 | 125 | 150 | 175 | 200)}
              className={`px-2 py-1 rounded font-semibold text-sm transition-colors whitespace-nowrap ${
                fontSize === size
              ? "bg-blue-600 text-white"
              : "bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-slate-200 hover:bg-gray-300 dark:hover:bg-slate-600"
              }`}
              aria-label={`Taille de texte ${size}%`}
              title={`Taille de texte ${size}%`}
            >
              {size}%
            </button>
          ))}
        </div>
        <ZoomIn className="h-5 w-5 text-gray-600 dark:text-slate-400 flex-shrink-0" />
      </div>

      {/* Separator */}
      <div className="hidden sm:block w-px h-8 bg-gray-300 dark:bg-slate-600"></div>

      {/* Theme Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700 dark:text-slate-300">Thème:</span>
        <Button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
          aria-label={`Basculer vers le mode ${theme === "light" ? "sombre" : "clair"}`}
        >
          {theme === "light" ? (
            <>
              <Moon className="h-4 w-4" />
              <span className="hidden sm:inline">Sombre</span>
            </>
          ) : (
            <>
              <Sun className="h-4 w-4" />
              <span className="hidden sm:inline">Clair</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
