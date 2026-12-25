const BOOKMARKS_KEY = 'keibo_bookmarks';

export function getBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isBookmarked(slug) {
  return getBookmarks().includes(slug);
}

export function toggleBookmark(slug) {
  const current = getBookmarks();
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  return next;
}

export function estimateReadTime(body) {
  const text = Array.isArray(body) ? body.join(' ') : String(body || '');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min read`;
}
