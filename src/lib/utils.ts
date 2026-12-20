function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function detectPlatform(url: string): 'wikipedia' | 'imdb' | 'other' {
  const domain = extractDomain(url).toLowerCase();
  if (domain.includes('wikipedia.org')) return 'wikipedia';
  if (domain.includes('imdb.com')) return 'imdb';
  return 'other';
}
