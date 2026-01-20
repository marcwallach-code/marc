'use client';

const FAVORITES_KEY = 'nyc-concert-favorites';

export function getFavorites(): string[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addFavorite(concertId: string): void {
  const favorites = getFavorites();
  if (!favorites.includes(concertId)) {
    favorites.push(concertId);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }
}

export function removeFavorite(concertId: string): void {
  const favorites = getFavorites();
  const filtered = favorites.filter((id) => id !== concertId);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(filtered));
}

export function isFavorite(concertId: string): boolean {
  return getFavorites().includes(concertId);
}

export function toggleFavorite(concertId: string): boolean {
  if (isFavorite(concertId)) {
    removeFavorite(concertId);
    return false;
  } else {
    addFavorite(concertId);
    return true;
  }
}
