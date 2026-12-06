export function filterGames(games, searchQuery = '', selectedMood = 'All') {
  if (!Array.isArray(games)) return [];

  const normalizedQuery = String(searchQuery).trim().toLowerCase();
  const normalizedMood = String(selectedMood).trim().toLowerCase();

  return games.filter((game) => {
    const titleMatch = game.title?.toLowerCase().includes(normalizedQuery);
    const moodMatch =
      !normalizedMood ||
      normalizedMood === 'all' ||
      game.mood?.toLowerCase() === normalizedMood ||
      game.genre?.toLowerCase().includes(normalizedMood);

    return Boolean(titleMatch && moodMatch);
  });
}

export function validateGameInput(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Data input tidak valid'] };
  }

  if (!data.title || String(data.title).trim().length < 2) {
    errors.push('Judul game minimal 2 karakter');
  }
  if (!data.genre || String(data.genre).trim() === '') {
    errors.push('Genre wajib diisi');
  }
  if (!data.mood || String(data.mood).trim() === '') {
    errors.push('Mood wajib dipilih');
  }
  if (!data.developer || String(data.developer).trim() === '') {
    errors.push('Developer wajib diisi');
  }

  const numericRating = Number(data.rating);
  if (data.rating === '' || data.rating === null || Number.isNaN(numericRating) || numericRating < 0 || numericRating > 10) {
    errors.push('Rating harus berupa angka antara 0 sampai 10');
  }

  if (!data.releaseDate || String(data.releaseDate).trim() === '') {
    errors.push('Tanggal rilis wajib diisi');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function getRatingLabel(rating) {
  const score = Number(rating);
  if (rating === null || rating === undefined || rating === '' || Number.isNaN(score) || score < 0 || score > 10) {
    return 'Unrated';
  }
  if (score >= 8.5) return 'Masterpiece';
  if (score >= 7.0) return 'Recommended';
  return 'Mixed';
}