import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { getUserPreferences, upsertUserPreferences } from "../db";

/**
 * Bible API router
 * Handles fetching Bible verses from getbible.com API
 * and managing user preferences
 */

const GETBIBLE_API = "https://api.getbible.net/v2";

interface BibleBook {
  id: string;
  name: string;
  testament: string;
}

interface BibleVerse {
  verse: number;
  text: string;
}

/**
 * Synthétiser du texte en audio via gTTS
 * Retourne le base64 audio si succès, null si le serveur TTS n'est pas disponible
 */
async function synthesizeWithCoqui(text: string, language: string = "fr", speed: number = 1.0): Promise<string | null> {
  const ttsServerUrl = process.env.TTS_SERVER_URL || "http://localhost:5000";
  
  try {
    const response = await fetch(`${ttsServerUrl}/synthesize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        language,
        speed,
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      const errorData = await response.json() as { error?: string };
      throw new Error(errorData.error || `TTS error: ${response.statusText}`);
    }

    // Le serveur retourne du JSON avec l'audio en base64
    const data = await response.json() as { audio?: string; error?: string };
    
    if (!data.audio) {
      throw new Error(data.error || "No audio in response");
    }
    
    // Retourner directement le base64 (déjà encodé par le serveur)
    return data.audio;
  } catch (error) {
    console.warn("[TTS] Serveur TTS indisponible, fallback vers Web Speech API:", error instanceof Error ? error.message : "Unknown error");
    return null;
  }
}

export const bibleRouter = router({
  /**
   * Get list of books in a Bible translation
   */
  getBooks: publicProcedure
    .input(z.object({ translation: z.string().default("ls1910") }))
    .query(async ({ input }) => {
      try {
        const response = await fetch(`${GETBIBLE_API}/${input.translation}.json`);
        if (!response.ok) throw new Error("Failed to fetch books");

        const data = await response.json() as {
          books?: Array<{ nr: number; name: string; chapters?: Array<{ chapter: number }> }>
        };

        if (!data.books || !Array.isArray(data.books)) {
          throw new Error("Invalid API response");
        }

        return data.books.map((book) => ({
          id: String(book.nr),
          name: book.name,
          testament: "",
        }));
      } catch (error) {
        console.error("[Bible API] Error fetching books:", error);
        throw new Error("Failed to fetch Bible books");
      }
    }),

  /**
   * Get chapters for a book
   */
  getChapters: publicProcedure
    .input(z.object({ translation: z.string().default("ls1910"), bookId: z.string() }))
    .query(async ({ input }) => {
      try {
        const response = await fetch(`${GETBIBLE_API}/${input.translation}.json`);
        if (!response.ok) throw new Error("Failed to fetch chapters");

        const data = await response.json() as {
          books?: Array<{ nr: number; chapters?: Array<{ chapter: number }> }>
        };

        if (!data.books) throw new Error("Invalid API response");

        const book = data.books.find((b) => String(b.nr) === input.bookId);
        if (!book || !book.chapters) throw new Error("Book not found");

        return book.chapters.map((ch) => ({
          chapter: ch.chapter,
        }));
      } catch (error) {
        console.error("[Bible API] Error fetching chapters:", error);
        throw new Error("Failed to fetch chapters");
      }
    }),

  /**
   * Get verses for a chapter
   */
  getVerses: publicProcedure
    .input(
      z.object({
        translation: z.string().default("ls1910"),
        bookId: z.string(),
        chapter: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const response = await fetch(`${GETBIBLE_API}/${input.translation}.json`);
        if (!response.ok) throw new Error("Failed to fetch verses");

        const data = await response.json() as {
          books?: Array<{ nr: number; chapters?: Array<{ chapter: number; verses?: Array<{ verse: number; text: string }> }> }>
        };

        if (!data.books) throw new Error("Invalid API response");

        const book = data.books.find((b) => String(b.nr) === input.bookId);
        if (!book || !book.chapters) throw new Error("Book not found");

        const chapter = book.chapters.find((ch) => ch.chapter === input.chapter);
        if (!chapter || !chapter.verses) throw new Error("Chapter not found");

        return chapter.verses.map((v) => ({
          verse: v.verse,
          text: v.text,
        }));
      } catch (error) {
        console.error("[Bible API] Error fetching verses:", error);
        throw new Error("Failed to fetch verses");
      }
    }),

  /**
   * Get user preferences
   */
  getUserPreferences: protectedProcedure.query(async ({ ctx }) => {
    const prefs = await getUserPreferences(ctx.user!.id);
    return prefs || {
      bibleTranslation: "ls1910",
      speechLanguage: "fr-FR",
      speechRate: "1",
      speechPitch: "1",
    };
  }),

  /**
   * Update user preferences
   */
  updatePreferences: protectedProcedure
    .input(
      z.object({
        bibleTranslation: z.string().optional(),
        lastBookName: z.string().optional(),
        lastBookId: z.string().optional(),
        lastChapter: z.number().optional(),
        lastVerse: z.number().optional(),
        speechLanguage: z.string().optional(),
        speechRate: z.string().optional(),
        speechPitch: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await upsertUserPreferences(ctx.user!.id, input);
      return { success: true };
    }),

  /**
   * Synthesize text to speech using gTTS
   * Falls back to Web Speech API if TTS server is unavailable
   */
  synthesizeAudio: publicProcedure
    .input(
      z.object({
        text: z.string().min(1).max(5000),
        language: z.string().default("fr"),
        speed: z.number().min(0.5).max(2.0).default(1.0),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const base64Audio = await synthesizeWithCoqui(input.text, input.language, input.speed);
        
        // Si le serveur TTS n'est pas disponible, indiquer au client d'utiliser Web Speech API
        if (base64Audio === null) {
          return {
            success: false,
            useFallback: true,
            message: "Serveur TTS indisponible, utilisation de Web Speech API",
          };
        }
        
        return {
          success: true,
          useFallback: false,
          audio: base64Audio,
          mimeType: "audio/mpeg",
        };
      } catch (error) {
        console.error("[TTS] Synthesis mutation error:", error);
        // En cas d'erreur, indiquer au client d'utiliser Web Speech API
        return {
          success: false,
          useFallback: true,
          message: "Erreur serveur TTS, utilisation de Web Speech API",
        };
      }
    }),
});
