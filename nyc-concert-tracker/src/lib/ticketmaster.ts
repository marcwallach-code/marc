import { Concert } from '@/types/concert';
import { scrapeNYCConcerts } from './scraper';

// Cache for scraped concerts
let cachedConcerts: Concert[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export async function searchConcerts(
  query?: string,
  startDate?: string,
  endDate?: string,
  genre?: string
): Promise<Concert[]> {
  // Get concerts from scraper (with caching)
  let concerts = await getConcerts();

  // Apply filters
  if (query) {
    const lowerQuery = query.toLowerCase();
    concerts = concerts.filter(
      (c) =>
        c.artist.toLowerCase().includes(lowerQuery) ||
        c.name.toLowerCase().includes(lowerQuery) ||
        c.venue.toLowerCase().includes(lowerQuery)
    );
  }

  if (startDate) {
    concerts = concerts.filter((c) => c.date >= startDate);
  }

  if (endDate) {
    concerts = concerts.filter((c) => c.date <= endDate);
  }

  if (genre) {
    const lowerGenre = genre.toLowerCase();
    concerts = concerts.filter(
      (c) => c.genre?.toLowerCase().includes(lowerGenre)
    );
  }

  return concerts;
}

async function getConcerts(): Promise<Concert[]> {
  const now = Date.now();

  // Return cached data if still valid
  if (cachedConcerts && now - cacheTimestamp < CACHE_DURATION) {
    return cachedConcerts;
  }

  // Fetch fresh data
  try {
    cachedConcerts = await scrapeNYCConcerts();
    cacheTimestamp = now;
    return cachedConcerts;
  } catch (error) {
    console.error('Error fetching concerts:', error);
    // Return cached data even if stale, or empty array
    return cachedConcerts || [];
  }
}
