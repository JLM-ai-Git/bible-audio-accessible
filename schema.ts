import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * User preferences for Bible reading
 * Stores the user's preferred language, last read verse, and speech synthesis settings
 */
export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  /** Bible translation identifier (e.g., 'ls1910' for Louis Segond 1910) */
  bibleTranslation: varchar("bibleTranslation", { length: 50 }).default("ls1910").notNull(),
  /** Last read book name (e.g., 'Jean', 'Matthieu') */
  lastBookName: varchar("lastBookName", { length: 100 }),
  /** Last read book ID (e.g., 'JHN', 'MAT') */
  lastBookId: varchar("lastBookId", { length: 10 }),
  /** Last read chapter number */
  lastChapter: int("lastChapter"),
  /** Last read verse number */
  lastVerse: int("lastVerse"),
  /** Speech synthesis language (e.g., 'fr-FR', 'en-US') */
  speechLanguage: varchar("speechLanguage", { length: 10 }).default("fr-FR").notNull(),
  /** Speech synthesis rate (0.1 to 10, default 1) */
  speechRate: varchar("speechRate", { length: 5 }).default("1").notNull(),
  /** Speech synthesis pitch (0 to 2, default 1) */
  speechPitch: varchar("speechPitch", { length: 5 }).default("1").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;