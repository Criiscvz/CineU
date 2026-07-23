import { Linking } from 'react-native';

const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{6,}$/;

export function getYouTubeVideoId(url?: string | null) {
  const text = String(url ?? '').trim();
  if (!text) return null;

  try {
    const parsed = new URL(text);
    const host = parsed.hostname.replace(/^www\./, '').replace(/^m\./, '');

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && YOUTUBE_ID_PATTERN.test(id) ? id : null;
    }

    if (host === 'youtube.com') {
      if (parsed.pathname === '/watch') {
        const id = parsed.searchParams.get('v');
        return id && YOUTUBE_ID_PATTERN.test(id) ? id : null;
      }

      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/').filter(Boolean)[1];
        return id && YOUTUBE_ID_PATTERN.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isValidYouTubeUrl(url?: string | null) {
  const text = String(url ?? '').trim();
  return !text || Boolean(getYouTubeVideoId(text));
}

export async function openTrailer(url?: string | null) {
  const text = String(url ?? '').trim();
  if (!getYouTubeVideoId(text)) return false;
  await Linking.openURL(text);
  return true;
}
