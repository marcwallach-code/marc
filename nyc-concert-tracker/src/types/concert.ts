export interface Concert {
  id: string;
  name: string;
  artist: string;
  date: string;
  time: string;
  venue: string;
  venueAddress: string;
  imageUrl: string;
  ticketUrl: string;
  priceRange?: {
    min: number;
    max: number;
    currency: string;
  };
  genre?: string;
}

export interface YouTubeVideo {
  videoId: string;
  title: string;
  thumbnail: string;
}

export interface ConcertWithYouTube extends Concert {
  youtubeVideo?: YouTubeVideo;
}

export interface SearchFilters {
  query: string;
  startDate?: string;
  endDate?: string;
  genre?: string;
}
