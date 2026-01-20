'use client';

import { useState, useEffect, useCallback } from 'react';
import { ConcertWithYouTube } from '@/types/concert';
import ConcertCard from './ConcertCard';
import SearchFilters from './SearchFilters';
import { getFavorites } from '@/lib/favorites';

interface ConcertListProps {
  initialConcerts: ConcertWithYouTube[];
}

type ViewMode = 'all' | 'favorites';

export default function ConcertList({ initialConcerts }: ConcertListProps) {
  const [concerts, setConcerts] = useState<ConcertWithYouTube[]>(initialConcerts);
  const [filteredConcerts, setFilteredConcerts] = useState<ConcertWithYouTube[]>(initialConcerts);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [favoritesRefresh, setFavoritesRefresh] = useState(0);

  // Refresh favorites list periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setFavoritesRefresh((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const filterByFavorites = useCallback(
    (concertList: ConcertWithYouTube[]) => {
      if (viewMode === 'favorites') {
        const favoriteIds = getFavorites();
        return concertList.filter((concert) => favoriteIds.includes(concert.id));
      }
      return concertList;
    },
    [viewMode]
  );

  useEffect(() => {
    setFilteredConcerts(filterByFavorites(concerts));
  }, [concerts, viewMode, favoritesRefresh, filterByFavorites]);

  const handleSearch = async (filters: {
    query: string;
    startDate: string;
    endDate: string;
    genre: string;
  }) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.query) params.set('query', filters.query);
      if (filters.startDate) params.set('startDate', filters.startDate);
      if (filters.endDate) params.set('endDate', filters.endDate);
      if (filters.genre) params.set('genre', filters.genre);

      const response = await fetch(`/api/concerts?${params}`);
      const data = await response.json();
      setConcerts(data.concerts || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const displayedConcerts = filteredConcerts;

  return (
    <div>
      <SearchFilters onSearch={handleSearch} />

      {/* View Mode Toggle */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setViewMode('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            viewMode === 'all'
              ? 'bg-primary text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          All Concerts ({concerts.length})
        </button>
        <button
          onClick={() => setViewMode('favorites')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
            viewMode === 'favorites'
              ? 'bg-secondary text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
          </svg>
          Favorites
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      )}

      {/* Concert Grid */}
      {!loading && displayedConcerts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedConcerts.map((concert) => (
            <ConcertCard key={concert.id} concert={concert} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && displayedConcerts.length === 0 && (
        <div className="text-center py-12">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-16 h-16 mx-auto text-gray-500 mb-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z"
            />
          </svg>
          <h3 className="text-xl font-semibold text-gray-300 mb-2">
            {viewMode === 'favorites' ? 'No favorites yet' : 'No concerts found'}
          </h3>
          <p className="text-gray-500">
            {viewMode === 'favorites'
              ? 'Click the heart icon on concerts to add them to your favorites.'
              : 'Try adjusting your search filters to find more concerts.'}
          </p>
        </div>
      )}
    </div>
  );
}
