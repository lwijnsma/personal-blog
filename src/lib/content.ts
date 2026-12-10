import { getCollection, getEntry } from 'astro:content';

export async function getSortedPosts() {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getCv() {
  const entry = await getEntry('cv', 'cv');
  if (!entry) throw new Error('Missing CV entry: src/content/cv.md');
  return entry.data;
}

/** URL-safe version of a tag, e.g. "Home Lab" -> "home-lab". */
export function tagSlug(tag: string) {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/** Estimated reading time in whole minutes (minimum 1). */
export function readingTime(body: string | undefined, wordsPerMinute = 200) {
  const words = (body ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}
