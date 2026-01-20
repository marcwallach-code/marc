'use client';

import { useState } from 'react';

interface SearchFiltersProps {
  onSearch: (filters: {
    query: string;
    startDate: string;
    endDate: string;
    genre: string;
  }) => void;
}

const genres = [
  'All Genres',
  'Pop',
  'Rock',
  'Hip-Hop',
  'R&B',
  'Electronic',
  'Jazz',
  'Classical',
  'Latin',
  'Alternative',
  'Country',
  'Metal',
];

export default function SearchFilters({ onSearch }: SearchFiltersProps) {
  const [query, setQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [genre, setGenre] = useState('All Genres');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      query,
      startDate,
      endDate,
      genre: genre === 'All Genres' ? '' : genre,
    });
  };

  const handleReset = () => {
    setQuery('');
    setStartDate('');
    setEndDate('');
    setGenre('All Genres');
    onSearch({ query: '', startDate: '', endDate: '', genre: '' });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800/50 rounded-xl p-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-300 mb-2">
            Search Artist or Venue
          </label>
          <input
            type="text"
            id="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., Taylor Swift"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-300 mb-2">
            From Date
          </label>
          <input
            type="date"
            id="startDate"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-300 mb-2">
            To Date
          </label>
          <input
            type="date"
            id="endDate"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="genre" className="block text-sm font-medium text-gray-300 mb-2">
            Genre
          </label>
          <select
            id="genre"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-4 mt-4">
        <button
          type="submit"
          className="px-6 py-2 bg-primary hover:bg-primary/80 text-white font-medium rounded-lg transition-colors"
        >
          Search
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-6 py-2 bg-gray-600 hover:bg-gray-500 text-white font-medium rounded-lg transition-colors"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
