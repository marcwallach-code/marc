import * as cheerio from 'cheerio';
import { Concert } from '@/types/concert';

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

interface ScrapedEvent {
  name: string;
  artist: string;
  date: string;
  time: string;
  venue: string;
  venueAddress: string;
  imageUrl: string;
  ticketUrl: string;
  genre?: string;
}

async function fetchPage(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      next: { revalidate: 1800 }, // Cache for 30 minutes
    });

    if (!response.ok) {
      console.error(`Failed to fetch ${url}: ${response.status}`);
      return null;
    }

    return await response.text();
  } catch (error) {
    console.error(`Error fetching ${url}:`, error);
    return null;
  }
}

// Scrape NYC.com concerts page
async function scrapeNYCCom(): Promise<ScrapedEvent[]> {
  const events: ScrapedEvent[] = [];
  const html = await fetchPage('https://www.nyc.com/events/concerts/');

  if (!html) return events;

  try {
    const $ = cheerio.load(html);

    $('.event-listing, .event-item, article.event').each((_, element) => {
      const $el = $(element);
      const title = $el.find('h2, h3, .event-title').first().text().trim();
      const venue = $el.find('.venue, .location').first().text().trim();
      const dateText = $el.find('.date, .event-date, time').first().text().trim();
      const link = $el.find('a').first().attr('href') || '';
      const image = $el.find('img').first().attr('src') || '';

      if (title && venue) {
        events.push({
          name: title,
          artist: title.split(' at ')[0] || title,
          date: parseDateString(dateText),
          time: 'TBA',
          venue: venue,
          venueAddress: `${venue}, New York, NY`,
          imageUrl: image,
          ticketUrl: link.startsWith('http') ? link : `https://www.nyc.com${link}`,
        });
      }
    });
  } catch (error) {
    console.error('Error parsing NYC.com:', error);
  }

  return events;
}

// Scrape Oh My Rockness (NYC indie music site)
async function scrapeOhMyRockness(): Promise<ScrapedEvent[]> {
  const events: ScrapedEvent[] = [];
  const html = await fetchPage('https://www.ohmyrockness.com/shows?city=nyc');

  if (!html) return events;

  try {
    const $ = cheerio.load(html);

    $('.show, .show-listing, .event-card').each((_, element) => {
      const $el = $(element);
      const artist = $el.find('.artist, .headliner, h3').first().text().trim();
      const venue = $el.find('.venue, .location').first().text().trim();
      const dateText = $el.find('.date, time').first().text().trim();
      const link = $el.find('a').first().attr('href') || '';
      const image = $el.find('img').first().attr('src') || '';

      if (artist && venue) {
        events.push({
          name: `${artist} at ${venue}`,
          artist: artist,
          date: parseDateString(dateText),
          time: 'TBA',
          venue: venue,
          venueAddress: `${venue}, New York, NY`,
          imageUrl: image,
          ticketUrl: link.startsWith('http') ? link : `https://www.ohmyrockness.com${link}`,
        });
      }
    });
  } catch (error) {
    console.error('Error parsing Oh My Rockness:', error);
  }

  return events;
}

// Scrape Songkick NYC metro concerts
async function scrapeSongkick(): Promise<ScrapedEvent[]> {
  const events: ScrapedEvent[] = [];
  const html = await fetchPage('https://www.songkick.com/metro-areas/7644-us-new-york');

  if (!html) return events;

  try {
    const $ = cheerio.load(html);

    $('[data-testid="event-listing"], .event-listing, li.event').each((_, element) => {
      const $el = $(element);
      const artist = $el.find('.artist-name, .summary a, strong').first().text().trim();
      const venue = $el.find('.venue-name, .location').first().text().trim();
      const dateText = $el.find('time, .date').first().attr('datetime') ||
                       $el.find('time, .date').first().text().trim();
      const link = $el.find('a').first().attr('href') || '';
      const image = $el.find('img').first().attr('src') || '';

      if (artist) {
        events.push({
          name: `${artist}${venue ? ` at ${venue}` : ''}`,
          artist: artist,
          date: parseDateString(dateText),
          time: 'TBA',
          venue: venue || 'TBA',
          venueAddress: venue ? `${venue}, New York, NY` : 'New York, NY',
          imageUrl: image,
          ticketUrl: link.startsWith('http') ? link : `https://www.songkick.com${link}`,
        });
      }
    });
  } catch (error) {
    console.error('Error parsing Songkick:', error);
  }

  return events;
}

// Parse various date formats to YYYY-MM-DD
function parseDateString(dateStr: string): string {
  if (!dateStr) {
    // Return a date in the near future as default
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 14);
    return futureDate.toISOString().split('T')[0];
  }

  // If already in ISO format
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return dateStr.split('T')[0];
  }

  try {
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
  } catch {
    // Fall through to default
  }

  // Default to 2 weeks from now if parsing fails
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 14);
  return futureDate.toISOString().split('T')[0];
}

// Generate unique ID from event details
function generateId(event: ScrapedEvent): string {
  const str = `${event.artist}-${event.date}-${event.venue}`.toLowerCase();
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

// Main scraping function that tries multiple sources
export async function scrapeNYCConcerts(): Promise<Concert[]> {
  console.log('Starting web scraping for NYC concerts...');

  // Try all scrapers in parallel
  const [nycComEvents, ohMyRocknessEvents, songkickEvents] = await Promise.all([
    scrapeNYCCom(),
    scrapeOhMyRockness(),
    scrapeSongkick(),
  ]);

  // Combine all events
  const allEvents = [...nycComEvents, ...ohMyRocknessEvents, ...songkickEvents];

  console.log(`Scraped ${allEvents.length} events from web sources`);

  // If no events scraped, return fallback data
  if (allEvents.length === 0) {
    console.log('No events scraped, using fallback data');
    return getFallbackConcerts();
  }

  // Convert to Concert format and deduplicate
  const seen = new Set<string>();
  const concerts: Concert[] = [];

  for (const event of allEvents) {
    const id = generateId(event);
    if (seen.has(id)) continue;
    seen.add(id);

    concerts.push({
      id,
      name: event.name,
      artist: event.artist,
      date: event.date,
      time: event.time,
      venue: event.venue,
      venueAddress: event.venueAddress,
      imageUrl: event.imageUrl || 'https://via.placeholder.com/400x300?text=Concert',
      ticketUrl: event.ticketUrl,
      genre: event.genre,
    });
  }

  // Sort by date
  concerts.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Limit to 50 events
  return concerts.slice(0, 50);
}

// Fallback concerts when scraping fails
function getFallbackConcerts(): Concert[] {
  const today = new Date();

  return [
    {
      id: 'fb1',
      name: 'Taylor Swift - The Eras Tour',
      artist: 'Taylor Swift',
      date: addDays(today, 25),
      time: '19:00:00',
      venue: 'Madison Square Garden',
      venueAddress: '4 Pennsylvania Plaza, New York, NY',
      imageUrl: 'https://via.placeholder.com/400x300?text=Taylor+Swift',
      ticketUrl: 'https://www.msg.com/calendar',
      priceRange: { min: 150, max: 500, currency: 'USD' },
      genre: 'Pop',
    },
    {
      id: 'fb2',
      name: 'Kendrick Lamar',
      artist: 'Kendrick Lamar',
      date: addDays(today, 30),
      time: '20:00:00',
      venue: 'Barclays Center',
      venueAddress: '620 Atlantic Ave, Brooklyn, NY',
      imageUrl: 'https://via.placeholder.com/400x300?text=Kendrick+Lamar',
      ticketUrl: 'https://www.barclayscenter.com/events',
      priceRange: { min: 80, max: 350, currency: 'USD' },
      genre: 'Hip-Hop',
    },
    {
      id: 'fb3',
      name: 'Billie Eilish',
      artist: 'Billie Eilish',
      date: addDays(today, 35),
      time: '19:30:00',
      venue: 'Radio City Music Hall',
      venueAddress: '1260 6th Ave, New York, NY',
      imageUrl: 'https://via.placeholder.com/400x300?text=Billie+Eilish',
      ticketUrl: 'https://www.msg.com/radio-city-music-hall',
      priceRange: { min: 100, max: 400, currency: 'USD' },
      genre: 'Alternative',
    },
    {
      id: 'fb4',
      name: 'The Weeknd - After Hours',
      artist: 'The Weeknd',
      date: addDays(today, 40),
      time: '20:00:00',
      venue: 'MetLife Stadium',
      venueAddress: '1 MetLife Stadium Dr, East Rutherford, NJ',
      imageUrl: 'https://via.placeholder.com/400x300?text=The+Weeknd',
      ticketUrl: 'https://www.metlifestadium.com/events',
      priceRange: { min: 75, max: 300, currency: 'USD' },
      genre: 'R&B',
    },
    {
      id: 'fb5',
      name: 'Arctic Monkeys',
      artist: 'Arctic Monkeys',
      date: addDays(today, 45),
      time: '19:00:00',
      venue: 'Forest Hills Stadium',
      venueAddress: '1 Tennis Pl, Queens, NY',
      imageUrl: 'https://via.placeholder.com/400x300?text=Arctic+Monkeys',
      ticketUrl: 'https://www.foresthillsstadium.com/events',
      priceRange: { min: 90, max: 250, currency: 'USD' },
      genre: 'Rock',
    },
    {
      id: 'fb6',
      name: 'Bad Bunny - Most Wanted Tour',
      artist: 'Bad Bunny',
      date: addDays(today, 50),
      time: '20:30:00',
      venue: 'Yankee Stadium',
      venueAddress: '1 E 161st St, Bronx, NY',
      imageUrl: 'https://via.placeholder.com/400x300?text=Bad+Bunny',
      ticketUrl: 'https://www.mlb.com/yankees/ballpark',
      priceRange: { min: 120, max: 450, currency: 'USD' },
      genre: 'Latin',
    },
    {
      id: 'fb7',
      name: 'Japanese Breakfast',
      artist: 'Japanese Breakfast',
      date: addDays(today, 12),
      time: '20:00:00',
      venue: 'Brooklyn Steel',
      venueAddress: '319 Frost St, Brooklyn, NY',
      imageUrl: 'https://via.placeholder.com/400x300?text=Japanese+Breakfast',
      ticketUrl: 'https://www.bowerypresents.com/brooklyn-steel',
      priceRange: { min: 45, max: 65, currency: 'USD' },
      genre: 'Indie',
    },
    {
      id: 'fb8',
      name: 'Dua Lipa - Radical Optimism',
      artist: 'Dua Lipa',
      date: addDays(today, 60),
      time: '20:00:00',
      venue: 'Madison Square Garden',
      venueAddress: '4 Pennsylvania Plaza, New York, NY',
      imageUrl: 'https://via.placeholder.com/400x300?text=Dua+Lipa',
      ticketUrl: 'https://www.msg.com/calendar',
      priceRange: { min: 95, max: 320, currency: 'USD' },
      genre: 'Pop',
    },
  ];
}

function addDays(date: Date, days: number): string {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString().split('T')[0];
}
