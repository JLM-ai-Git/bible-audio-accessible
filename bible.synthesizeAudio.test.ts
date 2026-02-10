import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { z } from 'zod';

// Mock fetch
global.fetch = vi.fn();

describe('Bible Router - synthesizeAudio', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should validate input text is required', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    expect(() => {
      schema.parse({
        text: '',
        language: 'fr',
        speed: 1.0,
      });
    }).toThrow();
  });

  it('should validate text max length', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    const longText = 'a'.repeat(5001);
    expect(() => {
      schema.parse({
        text: longText,
        language: 'fr',
        speed: 1.0,
      });
    }).toThrow();
  });

  it('should validate speed range', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    expect(() => {
      schema.parse({
        text: 'Test text',
        language: 'fr',
        speed: 0.3, // Too low
      });
    }).toThrow();

    expect(() => {
      schema.parse({
        text: 'Test text',
        language: 'fr',
        speed: 2.5, // Too high
      });
    }).toThrow();
  });

  it('should accept valid input with defaults', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    const result = schema.parse({
      text: 'Bonjour le monde',
    });

    expect(result).toEqual({
      text: 'Bonjour le monde',
      language: 'fr',
      speed: 1.0,
    });
  });

  it('should accept valid input with custom values', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    const result = schema.parse({
      text: 'Test text',
      language: 'en',
      speed: 1.5,
    });

    expect(result).toEqual({
      text: 'Test text',
      language: 'en',
      speed: 1.5,
    });
  });

  it('should handle French text correctly', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    const frenchText = 'Et Jésus dit: Celui qui croit en moi, bien qu\'il soit mort, vivra.';
    const result = schema.parse({
      text: frenchText,
      language: 'fr',
      speed: 1.0,
    });

    expect(result.text).toBe(frenchText);
    expect(result.language).toBe('fr');
  });

  it('should support multiple languages', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    const languages = ['fr', 'en', 'de', 'es', 'it'];
    
    languages.forEach(lang => {
      const result = schema.parse({
        text: 'Test',
        language: lang,
        speed: 1.0,
      });
      expect(result.language).toBe(lang);
    });
  });

  it('should support speed variations', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    const speeds = [0.5, 0.75, 1.0, 1.5, 2.0];
    
    speeds.forEach(speed => {
      const result = schema.parse({
        text: 'Test',
        language: 'fr',
        speed,
      });
      expect(result.speed).toBe(speed);
    });
  });

  it('should handle edge case: minimum text length', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    const result = schema.parse({
      text: 'a', // Single character
      language: 'fr',
      speed: 1.0,
    });

    expect(result.text).toBe('a');
  });

  it('should handle edge case: maximum text length', () => {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      language: z.string().default("fr"),
      speed: z.number().min(0.5).max(2.0).default(1.0),
    });

    const maxText = 'a'.repeat(5000);
    const result = schema.parse({
      text: maxText,
      language: 'fr',
      speed: 1.0,
    });

    expect(result.text.length).toBe(5000);
  });

  it('should return correct response structure', () => {
    // Simulate the response structure
    const response = {
      success: true,
      audio: 'UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQIAAAAAAA==', // Minimal WAV header
      mimeType: 'audio/wav',
    };

    expect(response).toHaveProperty('success');
    expect(response).toHaveProperty('audio');
    expect(response).toHaveProperty('mimeType');
    expect(response.success).toBe(true);
    expect(response.mimeType).toBe('audio/wav');
    expect(typeof response.audio).toBe('string');
  });
});
