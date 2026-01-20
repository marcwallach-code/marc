import { Concert } from '@/types/concert';

const TICKETMASTER_API_KEY = process.env.TICKETMASTER_API_KEY || 'demo';
const BASE_URL = 'https://app.ticketmaster.com/discovery/v2';

interface TicketmasterEvent {
  id: string;
  name: string;
  dates: {
    start: {
      localDate: string;
      localTime?: string;
    };
  };
  images: Array<{ url: string; width: number; height: number }>;
  url: string;
  priceRanges?: Array<{
    min: number;
    max: number;
    currency: string;
  }>;
  classifications?: Array<{
    genre?: { name: string };
  }>;
  _embedded?: {
    venues?: Array<{
      name: string;
      address?: { line1: string };
      city?: { name: string };
      state?: { stateCode: string };
    }>;
    attractions?: Array<{
      name: string;
    }>;
  };
}

interface TicketmasterResponse {
  _embedded?: {
    events: TicketmasterEvent[];
  };
  page?: {
    totalElements: number;
    totalPages: number;
  };
}

export async function searchConcerts(
  query?: string,
  startDate?: string,
  endDate?: string,
  genre?: string
): Promise<Concert[]> {
  const params = new URLSearchParams({
    apikey: TICKETMASTER_API_KEY,
    city: 'New York',
    stateCode: 'NY',
    classificationName: 'music',
    size: '50',
    sort: 'date,asc',
  });

  if (query) {
    params.set('keyword', query);
  }

  if (startDate) {
    params.set('startDateTime', `${startDate}T00:00:00Z`);
  }

  if (endDate) {
    params.set('endDateTime', `${endDate}T23:59:59Z`);
  }

  if (genre) {
    params.set('classificationName', genre);
  }

  try {
    const response = await fetch(`${BASE_URL}/events.json?${params}`, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      console.error('Ticketmaster API error:', response.status);
      return getMockConcerts();
    }

    const data: TicketmasterResponse = await response.json();

    if (!data._embedded?.events) {
      return getMockConcerts();
    }

    return data._embedded.events.map(mapEventToConcert);
  } catch (error) {
    console.error('Error fetching concerts:', error);
    return getMockConcerts();
  }
}

function mapEventToConcert(event: TicketmasterEvent): Concert {
  const venue = event._embedded?.venues?.[0];
  const artist = event._embedded?.attractions?.[0]?.name || event.name.split(' at ')[0];
  const bestImage = event.images
    .sort((a, b) => b.width - a.width)
    .find((img) => img.width >= 300) || event.images[0];

  return {
    id: event.id,
    name: event.name,
    artist: artist,
    date: event.dates.start.localDate,
    time: event.dates.start.localTime || 'TBA',
    venue: venue?.name || 'TBA',
    venueAddress: venue
      ? `${venue.address?.line1 || ''}, ${venue.city?.name || 'New York'}, ${venue.state?.stateCode || 'NY'}`
      : 'New York, NY',
    imageUrl: bestImage?.url || '/placeholder-concert.jpg',
    ticketUrl: event.url,
    priceRange: event.priceRanges?.[0]
      ? {
          min: event.priceRanges[0].min,
          max: event.priceRanges[0].max,
          currency: event.priceRanges[0].currency,
        }
      : undefined,
    genre: event.classifications?.[0]?.genre?.name,
  };
}

// Mock data for development/demo when API key is not available
function getMockConcerts(): Concert[] {
  return [
    {
      id: '1',
      name: 'Taylor Swift - The Eras Tour',
      artist: 'Taylor Swift',
      date: '2026-02-15',
      time: '19:00:00',
      venue: 'Madison Square Garden',
      venueAddress: '4 Pennsylvania Plaza, New York, NY',
      imageUrl: 'https://s1.ticketm.net/dam/a/0c7/da5616a8-13b7-4123-9a81-a9b8dd5850c7_RETINA_PORTRAIT_3_2.jpg',
      ticketUrl: 'https://www.ticketmaster.com',
      priceRange: { min: 150, max: 500, currency: 'USD' },
      genre: 'Pop',
    },
    {
      id: '2',
      name: 'Kendrick Lamar - The Big Steppers Tour',
      artist: 'Kendrick Lamar',
      date: '2026-02-20',
      time: '20:00:00',
      venue: 'Barclays Center',
      venueAddress: '620 Atlantic Ave, Brooklyn, NY',
      imageUrl: 'https://s1.ticketm.net/dam/a/8f5/ed23c389-4a3d-4cc6-bbff-c89a5d8798f5_RETINA_PORTRAIT_3_2.jpg',
      ticketUrl: 'https://www.ticketmaster.com',
      priceRange: { min: 80, max: 350, currency: 'USD' },
      genre: 'Hip-Hop',
    },
    {
      id: '3',
      name: 'Billie Eilish - Hit Me Hard and Soft Tour',
      artist: 'Billie Eilish',
      date: '2026-02-25',
      time: '19:30:00',
      venue: 'Radio City Music Hall',
      venueAddress: '1260 6th Ave, New York, NY',
      imageUrl: 'https://s1.ticketm.net/dam/a/cb6/e0a8e0f0-1e93-4c95-9e4f-0b8e5e7b0cb6_RETINA_PORTRAIT_3_2.jpg',
      ticketUrl: 'https://www.ticketmaster.com',
      priceRange: { min: 100, max: 400, currency: 'USD' },
      genre: 'Alternative',
    },
    {
      id: '4',
      name: 'The Weeknd - After Hours Til Dawn',
      artist: 'The Weeknd',
      date: '2026-03-01',
      time: '20:00:00',
      venue: 'MetLife Stadium',
      venueAddress: '1 MetLife Stadium Dr, East Rutherford, NJ',
      imageUrl: 'https://s1.ticketm.net/dam/a/d99/2f45eb99-5a3d-4f8e-a0e5-ea4f5b8f5d99_RETINA_PORTRAIT_3_2.jpg',
      ticketUrl: 'https://www.ticketmaster.com',
      priceRange: { min: 75, max: 300, currency: 'USD' },
      genre: 'R&B',
    },
    {
      id: '5',
      name: 'Arctic Monkeys',
      artist: 'Arctic Monkeys',
      date: '2026-03-05',
      time: '19:00:00',
      venue: 'Forest Hills Stadium',
      venueAddress: '1 Tennis Pl, Queens, NY',
      imageUrl: 'https://s1.ticketm.net/dam/a/1f2/e3b4c5d6-7a8b-9c0d-1e2f-3a4b5c6d7e8f_RETINA_PORTRAIT_3_2.jpg',
      ticketUrl: 'https://www.ticketmaster.com',
      priceRange: { min: 90, max: 250, currency: 'USD' },
      genre: 'Rock',
    },
    {
      id: '6',
      name: 'Bad Bunny - Most Wanted Tour',
      artist: 'Bad Bunny',
      date: '2026-03-10',
      time: '20:30:00',
      venue: 'Yankee Stadium',
      venueAddress: '1 E 161st St, Bronx, NY',
      imageUrl: 'https://s1.ticketm.net/dam/a/2e3/f4a5b6c7-8d9e-0f1a-2b3c-4d5e6f7a8b9c_RETINA_PORTRAIT_3_2.jpg',
      ticketUrl: 'https://www.ticketmaster.com',
      priceRange: { min: 120, max: 450, currency: 'USD' },
      genre: 'Latin',
    },
    {
      id: '7',
      name: 'Radiohead',
      artist: 'Radiohead',
      date: '2026-03-15',
      time: '19:30:00',
      venue: 'Beacon Theatre',
      venueAddress: '2124 Broadway, New York, NY',
      imageUrl: 'https://s1.ticketm.net/dam/a/3f4/a5b6c7d8-9e0f-1a2b-3c4d-5e6f7a8b9c0d_RETINA_PORTRAIT_3_2.jpg',
      ticketUrl: 'https://www.ticketmaster.com',
      priceRange: { min: 110, max: 380, currency: 'USD' },
      genre: 'Alternative',
    },
    {
      id: '8',
      name: 'Dua Lipa - Radical Optimism Tour',
      artist: 'Dua Lipa',
      date: '2026-03-20',
      time: '20:00:00',
      venue: 'Madison Square Garden',
      venueAddress: '4 Pennsylvania Plaza, New York, NY',
      imageUrl: 'https://s1.ticketm.net/dam/a/4a5/b6c7d8e9-0f1a-2b3c-4d5e-6f7a8b9c0d1e_RETINA_PORTRAIT_3_2.jpg',
      ticketUrl: 'https://www.ticketmaster.com',
      priceRange: { min: 95, max: 320, currency: 'USD' },
      genre: 'Pop',
    },
  ];
}
