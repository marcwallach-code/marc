import ConcertList from '@/components/ConcertList';
import { searchConcerts } from '@/lib/ticketmaster';
import { searchArtistPopularSong } from '@/lib/youtube';
import { ConcertWithYouTube } from '@/types/concert';

export default async function Home() {
  // Fetch initial concerts
  const concerts = await searchConcerts();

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

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-8 h-8 text-primary"
              >
                <path d="M19.952 1.651a.75.75 0 01.298.599V16.303a3 3 0 01-2.176 2.884l-1.32.377a2.553 2.553 0 11-1.403-4.909l2.311-.66a1.5 1.5 0 001.088-1.442V6.994l-9 2.572v9.737a3 3 0 01-2.176 2.884l-1.32.377a2.553 2.553 0 11-1.402-4.909l2.31-.66a1.5 1.5 0 001.088-1.442V5.25a.75.75 0 01.544-.721l10.5-3a.75.75 0 01.658.122z" />
              </svg>
              <h1 className="text-2xl font-bold text-white">NYC Concert Tracker</h1>
            </div>
            <p className="text-gray-400 hidden sm:block">
              Discover live music in New York City
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <ConcertList initialConcerts={concertsWithYouTube} />
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-700 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              Data provided by Ticketmaster. YouTube links for artist discovery.
            </p>
            <div className="flex gap-4">
              <a
                href="https://www.ticketmaster.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors text-sm"
              >
                Ticketmaster
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors text-sm"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
