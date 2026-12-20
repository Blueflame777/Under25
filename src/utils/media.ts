/**
 * Extracts a Google Drive File ID from standard Drive URLs.
 */
export function extractDriveId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];

  const openMatch = trimmed.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*id=([a-zA-Z0-9_-]+)/);
  if (openMatch) return openMatch[1];

  return null;
}

/**
 * Converts a normal Google Drive link into a direct image thumbnail URL.
 * Non-Drive URLs are returned unchanged.
 */
export function toDirectImageUrl(url: string, width = 1600): string {
  if (!url) return '';
  const trimmed = url.trim();
  const driveId = extractDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w${width}`;
  }
  return trimmed;
}

/**
 * Converts YouTube or Google Drive video links into embeddable iframe URLs.
 * Returns null if the link should open externally (e.g., Google Photos, Instagram).
 */
export function toEmbedVideoUrl(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // YouTube standard, short, or Shorts links
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }

  // Google Drive video preview
  const driveId = extractDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/file/d/${driveId}/preview`;
  }

  return null;
}

/**
 * Determines whether an event is currently 'live', 'upcoming', or 'past'.
 */
export function resolveEventStatus(
  eventDate: string,
  manualStatus?: 'auto' | 'upcoming' | 'live' | 'past'
): 'live' | 'upcoming' | 'past' {
  if (manualStatus && manualStatus !== 'auto') {
    return manualStatus;
  }
  const time = new Date(eventDate).getTime();
  const now = Date.now();
  const sixHours = 6 * 60 * 60 * 1000;

  if (now >= time && now <= time + sixHours) return 'live';
  if (time > now) return 'upcoming';
  return 'past';
}