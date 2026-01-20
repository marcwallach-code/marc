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
  'Japanese Breakfast': { videoId: 'oFvqBJi9Kqs', title: 'Be Sweet' },
  'Beyoncé': { videoId: 'PeonBmeFR8o', title: 'TEXAS HOLD EM' },
  'Drake': { videoId: 'uxpDa-c-4Mc', title: 'Hotline Bling' },
  'SZA': { videoId: 'MEe_O47lo0A', title: 'Kill Bill' },
  'Harry Styles': { videoId: 'P3cffdsEXXw', title: 'As It Was' },
  'Olivia Rodrigo': { videoId: 'gNi_6U5Pm_o', title: 'drivers license' },
  'Post Malone': { videoId: 'sc5iTNVEOAg', title: 'Circles' },
  'Ed Sheeran': { videoId: '2Vv-BfVoq4g', title: 'Perfect' },
  'Adele': { videoId: 'U3ASj1L6_sY', title: 'Easy On Me' },
  'Bruno Mars': { videoId: 'OPf0YbXqDm0', title: 'Uptown Funk' },
  'Rihanna': { videoId: 'HL1UzIK-flA', title: 'Umbrella' },
  'Lady Gaga': { videoId: 'oP8SrlbpJ5A', title: 'Bad Romance' },
  'Coldplay': { videoId: 'dvgZkm1xWPE', title: 'Viva la Vida' },
  'Imagine Dragons': { videoId: 'ktvTqknDobU', title: 'Radioactive' },
  'Foo Fighters': { videoId: 'SBjQ9tuuTJQ', title: 'Everlong' },
  'Green Day': { videoId: 'Soa3gO7tL-c', title: 'Boulevard of Broken Dreams' },
  'Paramore': { videoId: 'aCyGvGEtOwc', title: 'Decode' },
  'Phoebe Bridgers': { videoId: '-0f20HZ4sFM', title: 'Motion Sickness' },
  'Mitski': { videoId: 'u_hDHm9MD0I', title: 'My Love Mine All Mine' },
  'Tyler, The Creator': { videoId: '9lDCYjb8RHk', title: 'EARFQUAKE' },
  'Frank Ocean': { videoId: '-L7IdUqJXpY', title: 'Ivy' },
  'Lana Del Rey': { videoId: 'Bag1gUxuU0g', title: 'Summertime Sadness' },
  'Tame Impala': { videoId: 'sBzrzS1Ag_g', title: 'The Less I Know The Better' },
  'Mac DeMarco': { videoId: 'wIuBcb2T55Q', title: 'Chamber of Reflection' },
  'Vampire Weekend': { videoId: '_XC2mqcMMGQ', title: 'A-Punk' },
  'LCD Soundsystem': { videoId: 'tW8FKkVnqng', title: 'All My Friends' },
  'The National': { videoId: 'KehwyWmXr3U', title: 'Bloodbuzz Ohio' },
  'Bon Iver': { videoId: 'ssdgFoHLwnk', title: 'Skinny Love' },
  'Fleet Foxes': { videoId: 'DrQRS40OKNE', title: 'White Winter Hymnal' },
  'Beach House': { videoId: 'FuvWc3ToDHg', title: 'Space Song' },
  'Interpol': { videoId: 'dkpgz3uQ58U', title: 'Evil' },
  'The Strokes': { videoId: 'b8-tXG8KyWs', title: 'Reptilia' },
  'Yeah Yeah Yeahs': { videoId: 'oIIxlgcuQRU', title: 'Heads Will Roll' },
  'Arcade Fire': { videoId: 'Jqr4GgNMNBo', title: 'Wake Up' },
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
