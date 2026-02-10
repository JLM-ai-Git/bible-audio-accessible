import { describe, it, expect, vi, beforeEach } from "vitest";
import { bibleRouter } from "./bible";
import type { TrpcContext } from "../_core/context";

// Mock user context
const mockUserContext: TrpcContext = {
  user: {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  },
  req: {
    protocol: "https",
    headers: {},
  } as TrpcContext["req"],
  res: {} as TrpcContext["res"],
};

const mockPublicContext: TrpcContext = {
  user: null,
  req: {
    protocol: "https",
    headers: {},
  } as TrpcContext["req"],
  res: {} as TrpcContext["res"],
};

describe("Bible Router", () => {
  let caller: ReturnType<typeof bibleRouter.createCaller>;

  beforeEach(() => {
    // Mock fetch for Bible API calls
    global.fetch = vi.fn();
  });

  describe("getBooks", () => {
    it("should fetch books from getbible API", async () => {
      const mockBooks = {
        success: true,
        data: {
          "43": { name: "Jean", testament: "Nouveau Testament" },
          "40": { name: "Matthieu", testament: "Nouveau Testament" },
        },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBooks,
      });

      caller = bibleRouter.createCaller(mockPublicContext);
      const result = await caller.getBooks({ translation: "ls1910" });

      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("testament");
    });

    it("should handle API errors gracefully", async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      caller = bibleRouter.createCaller(mockPublicContext);
      
      await expect(caller.getBooks({ translation: "ls1910" })).rejects.toThrow(
        "Failed to fetch Bible books"
      );
    });

    it("should use default translation", async () => {
      const mockBooks = {
        success: true,
        data: {
          "43": { name: "Jean", testament: "Nouveau Testament" },
        },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBooks,
      });

      caller = bibleRouter.createCaller(mockPublicContext);
      const result = await caller.getBooks({});

      expect(result).toHaveLength(1);
      expect((global.fetch as any).mock.calls[0][0]).toContain("ls1910");
    });
  });

  describe("getChapters", () => {
    it("should fetch chapters for a book", async () => {
      const mockChapters = {
        success: true,
        data: {
          "1": { chapter: "1" },
          "2": { chapter: "2" },
          "3": { chapter: "3" },
        },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockChapters,
      });

      caller = bibleRouter.createCaller(mockPublicContext);
      const result = await caller.getChapters({ translation: "ls1910", bookId: "JHN" });

      expect(result).toEqual([1, 2, 3]);
    });

    it("should return chapters in sorted order", async () => {
      const mockChapters = {
        success: true,
        data: {
          "3": { chapter: "3" },
          "1": { chapter: "1" },
          "2": { chapter: "2" },
        },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockChapters,
      });

      caller = bibleRouter.createCaller(mockPublicContext);
      const result = await caller.getChapters({ translation: "ls1910", bookId: "JHN" });

      expect(result).toEqual([1, 2, 3]);
    });
  });

  describe("getVerses", () => {
    it("should fetch verses for a chapter", async () => {
      const mockVerses = {
        success: true,
        data: {
          book: "Jean",
          chapter: "3",
          verses: {
            "16": "Car Dieu a tant aimé le monde...",
            "17": "Dieu, en effet, n'a pas envoyé...",
          },
        },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockVerses,
      });

      caller = bibleRouter.createCaller(mockPublicContext);
      const result = await caller.getVerses({
        translation: "ls1910",
        bookId: "JHN",
        chapter: 3,
      });

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ verse: 16, text: "Car Dieu a tant aimé le monde..." });
    });

    it("should handle single verse requests", async () => {
      const mockVerses = {
        success: true,
        data: {
          book: "Jean",
          chapter: "3",
          verses: {
            "16": "Car Dieu a tant aimé le monde...",
          },
        },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockVerses,
      });

      caller = bibleRouter.createCaller(mockPublicContext);
      const result = await caller.getVerses({
        translation: "ls1910",
        bookId: "JHN",
        chapter: 3,
      });

      expect(result).toHaveLength(1);
      expect(result[0].verse).toBe(16);
    });
  });

  describe("getUserPreferences", () => {
    it("should require authentication", async () => {
      caller = bibleRouter.createCaller(mockPublicContext);
      
      await expect(caller.getUserPreferences()).rejects.toThrow();
    });

    it("should return preferences for authenticated user", async () => {
      caller = bibleRouter.createCaller(mockUserContext);
      
      const result = await caller.getUserPreferences();
      
      expect(result).toHaveProperty("bibleTranslation");
      expect(result).toHaveProperty("speechLanguage");
      expect(result).toHaveProperty("speechRate");
      expect(result).toHaveProperty("speechPitch");
    });
  });

  describe("updatePreferences", () => {
    it("should require authentication", async () => {
      caller = bibleRouter.createCaller(mockPublicContext);
      
      await expect(
        caller.updatePreferences({
          bibleTranslation: "web",
        })
      ).rejects.toThrow();
    });

    it("should accept partial preference updates", async () => {
      caller = bibleRouter.createCaller(mockUserContext);
      
      const result = await caller.updatePreferences({
        speechRate: "1.5",
        speechPitch: "1.2",
      });

      expect(result).toEqual({ success: true });
    });

    it("should accept all preference fields", async () => {
      caller = bibleRouter.createCaller(mockUserContext);
      
      const result = await caller.updatePreferences({
        bibleTranslation: "web",
        lastBookName: "Jean",
        lastBookId: "JHN",
        lastChapter: 3,
        lastVerse: 16,
        speechLanguage: "en-US",
        speechRate: "1.5",
        speechPitch: "1.2",
      });

      expect(result).toEqual({ success: true });
    });
  });
});
