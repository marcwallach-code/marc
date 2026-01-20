import { NextRequest, NextResponse } from 'next/server';
import { searchConcerts } from '@/lib/ticketmaster';
import { searchArtistPopularSong } from '@/lib/youtube';
import { ConcertWithYouTube } from '@/types/concert';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('query') || undefined;
  const startDate = searchParams.get('startDate') || undefined;
  const endDate = searchParams.get('endDate') || undefined;
  const genre = searchParams.get('genre') || undefined;

  try {
    const concerts = await searchConcerts(query, startDate, endDate, genre);

    // Enrich with YouTube data
    const concertsWithYouTube: ConcertWithYouTube[] = await Promise.all(
      concerts.map(async (concert) => {
        const youtubeVideo = await searchArtistPopularSong(concert.artist);
        return {
          ...concert,
          youtubeVideo: youtubeVideo || undefined,
        };
      })
    );

    return NextResponse.json({ concerts: concertsWithYouTube });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Failed to fetch concerts' }, { status: 500 });
  }
}
