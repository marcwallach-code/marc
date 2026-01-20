'use client';

import { useState, useEffect } from 'react';
import { ConcertWithYouTube } from '@/types/concert';
import { isFavorite, toggleFavorite } from '@/lib/favorites';
import { getYouTubeWatchUrl } from '@/lib/youtube';

interface ConcertCardProps {
  concert: ConcertWithYouTube;
}

export default function ConcertCard({ concert }: ConcertCardProps) {
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    setFavorite(isFavorite(concert.id));
  }, [concert.id]);

  const handleFavoriteClick = () => {
    const newState = toggleFavorite(concert.id);
    setFavorite(newState);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (timeStr: string) => {
    if (timeStr === 'TBA') return 'TBA';
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatPrice = (price: { min: number; max: number; currency: string }) => {
    return `$${price.min} - $${price.max}`;
  };

  return (
    <div className="concert-card bg-gray-800 rounded-xl overflow-hidden shadow-lg">
      {/* Image */}
      <div className="relative h-48 bg-gray-700">
        <img
          src={concert.imageUrl}
          alt={concert.artist}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=No+Image';
          }}
        />
        <button
          onClick={handleFavoriteClick}
          className="favorite-btn absolute top-3 right-3 p-2 bg-black/50 rounded-full hover:bg-black/70"
          aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={favorite ? '#ec4899' : 'none'}
            stroke={favorite ? '#ec4899' : 'white'}
            className="w-6 h-6"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
          </svg>
        </button>
        {concert.genre && (
          <span className="absolute bottom-3 left-3 px-3 py-1 bg-primary/80 text-white text-sm font-medium rounded-full">
            {concert.genre}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-xl font-bold text-white mb-1 truncate" title={concert.name}>
          {concert.artist}
        </h3>
        <p className="text-gray-400 text-sm mb-3 truncate" title={concert.name}>
          {concert.name}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5 mr-2 text-primary"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
              />
            </svg>
            <span className="text-sm">
              {formatDate(concert.date)} at {formatTime(concert.time)}
            </span>
          </div>

          <div className="flex items-center text-gray-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5 mr-2 text-primary"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              />
            </svg>
            <span className="text-sm truncate" title={concert.venue}>
              {concert.venue}
            </span>
          </div>

          {concert.priceRange && (
            <div className="flex items-center text-gray-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5 mr-2 text-primary"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm">{formatPrice(concert.priceRange)}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <a
            href={concert.ticketUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center py-2 bg-secondary hover:bg-secondary/80 text-white font-medium rounded-lg transition-colors"
          >
            Get Tickets
          </a>

          {concert.youtubeVideo && (
            <a
              href={getYouTubeWatchUrl(concert.youtubeVideo.videoId)}
              target="_blank"
              rel="noopener noreferrer"
              className="youtube-link flex items-center justify-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              title={`Watch: ${concert.youtubeVideo.title}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5"
              >
                <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
