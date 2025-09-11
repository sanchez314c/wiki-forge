import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function extractDomain(url: string): string {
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

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatTimestamp(date: Date = new Date()): string {
  return date.toISOString().replace('T', ' ').split('.')[0];
}
