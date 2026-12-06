// frontend/src/utils/gameUtils.test.js
import { describe, it, expect } from 'vitest';
import { filterGames, validateGameInput, getRatingLabel } from './gameUtils';

describe('filterGames', () => {
  const mockGames = [
    { id: 1, title: 'Stardew Valley', genre: 'Simulation', mood: 'Chill' },
    { id: 2, title: 'Silent Hill 2', genre: 'Horror', mood: 'Horror' },
    { id: 3, title: 'Hades II', genre: 'Action', mood: 'Adrenaline' },
  ];

  it('memfilter game berdasarkan kata kunci judul dan mood (happy path)', () => {
    // Arrange
    const query = 'stardew';
    const mood = 'Chill';

    // Act
    const result = filterGames(mockGames, query, mood);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Stardew Valley');
  });

  it('mengembalikan semua game jika mood bernilai "All" dan query kosong', () => {
    // Arrange & Act
    const result = filterGames(mockGames, '', 'All');

    // Assert
    expect(result).toHaveLength(3);
  });

  it('mengembalikan array kosong jika input games tidak valid (edge case)', () => {
    // Arrange & Act
    const result = filterGames(null, 'hades', 'Action');

    // Assert
    expect(result).toEqual([]);
  });
});

describe('validateGameInput', () => {
  it('mengembalikan isValid: true untuk input form yang lengkap dan valid (happy path)', () => {
    // Arrange
    const validPayload = {
      title: 'Elden Ring',
      genre: 'RPG',
      mood: 'Adrenaline',
      developer: 'FromSoftware',
      rating: 9.5,
      releaseDate: '2022-02-25',
    };

    // Act
    const result = validateGameInput(validPayload);

    // Assert
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('menolak input jika judul kurang dari 2 karakter dan field wajib kosong (invalid input)', () => {
    // Arrange
    const invalidPayload = {
      title: 'A',
      genre: '',
      mood: '',
      developer: '',
      rating: 8,
      releaseDate: '2024-01-01',
    };

    // Act
    const result = validateGameInput(invalidPayload);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('menolak rating di luar rentang 0 sampai 10 (edge case)', () => {
    // Arrange
    const outOfRangePayload = {
      title: 'Test Game',
      genre: 'Indie',
      mood: 'Chill',
      developer: 'Studio X',
      rating: 12,
      releaseDate: '2025-05-10',
    };

    // Act
    const result = validateGameInput(outOfRangePayload);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Rating harus berupa angka antara 0 sampai 10');
  });
});

describe('getRatingLabel', () => {
  it('mengembalikan label yang sesuai untuk skor valid (happy path)', () => {
    // Arrange & Act & Assert
    expect(getRatingLabel(9.0)).toBe('Masterpiece');
    expect(getRatingLabel(7.5)).toBe('Recommended');
    expect(getRatingLabel(5.0)).toBe('Mixed');
  });

  it('menangani nilai batas tepat di 8.5 dan 7.0 (edge case)', () => {
    // Arrange & Act & Assert
    expect(getRatingLabel(8.5)).toBe('Masterpiece');
    expect(getRatingLabel(7.0)).toBe('Recommended');
  });

  it('mengembalikan "Unrated" untuk input negatif, > 10, atau bukan angka (invalid input)', () => {
    // Arrange & Act & Assert
    expect(getRatingLabel(-1)).toBe('Unrated');
    expect(getRatingLabel(11)).toBe('Unrated');
    expect(getRatingLabel('bukan-angka')).toBe('Unrated');
  });
});