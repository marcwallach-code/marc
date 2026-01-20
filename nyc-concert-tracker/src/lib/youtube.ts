import { YouTubeVideo } from '@/types/concert';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || '';
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

interface YouTubeSearchItem {
  id: {
    videoId: string;
  };
  snippet: {
    title: string;
    thumbnails: {
      high: {
        url: string;
      };
    };
  };
}

interface YouTubeSearchResponse {
  items: YouTubeSearchItem[];
}

export async function searchArtistPopularSong(artistName: string): Promise<YouTubeVideo | null> {
  // If no API key, return a mock search URL
  if (!YOUTUBE_API_KEY) {
    return getMockYouTubeVideo(artistName);
  }

  const params = new URLSearchParams({
    part: 'snippet',
    q: `${artistName} official music video`,
    type: 'video',
    maxResults: '1',
    order: 'viewCount',
    key: YOUTUBE_API_KEY,
  });

  try {
    const response = await fetch(`${BASE_URL}/search?${params}`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.error('YouTube API error:', response.status);
      return getMockYouTubeVideo(artistName);
    }

    const data: YouTubeSearchResponse = await response.json();

    if (!data.items?.length) {
      return null;
    }

    const video = data.items[0];
    return {
      videoId: video.id.videoId,
      title: video.snippet.title,
      thumbnail: video.snippet.thumbnails.high.url,
    };
  } catch (error) {
    console.error('Error fetching YouTube video:', error);
    return getMockYouTubeVideo(artistName);
  }
}

// Map of popular songs for demo purposes
const popularSongs: Record<string, { videoId: string; title: string }> = {
  'Taylor Swift': { videoId: 'ic8j13piAhQ', title: 'Anti-Hero' },
  'Kendrick Lamar': { videoId: 'tvTRZJ-4EyI', title: 'HUMBLE.' },
  'Billie Eilish': { videoId: 'DyDfgMOUjCI', title: 'bad guy' },
  'The Weeknd': { videoId: '4NRXx6U8ABQ', title: 'Blinding Lights' },
  'Arctic Monkeys': { videoId: 'bpOSxM0rNPM', title: 'Do I Wanna Know?' },
  'Bad Bunny': { videoId: 'CxVDnpsGTZY', title: 'Tití Me Preguntó' },
  'Radiohead': { videoId: 'XFkzRNyygfk', title: 'Creep' },
  'Dua Lipa': { videoId: 'k2qgadSvNyU', title: 'Levitating' },
};

function getMockYouTubeVideo(artistName: string): YouTubeVideo {
  const known = popularSongs[artistName];
  if (known) {
    return {
      videoId: known.videoId,
      title: `${artistName} - ${known.title}`,
      thumbnail: `https://i.ytimg.com/vi/${known.videoId}/hqdefault.jpg`,
    };
  }

  // Generate a search-based fallback
  const searchQuery = encodeURIComponent(`${artistName} official music video`);
  return {
    videoId: `search?q=${searchQuery}`,
    title: `Search for ${artistName} on YouTube`,
    thumbnail: 'https://i.ytimg.com/vi/default/hqdefault.jpg',
  };
}

export function getYouTubeWatchUrl(videoId: string): string {
  if (videoId.startsWith('search?')) {
    return `https://www.youtube.com/results?${videoId.replace('search?', '')}`;
  }
  return `https://www.youtube.com/watch?v=${videoId}`;
}
