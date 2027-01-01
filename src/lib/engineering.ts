import { getCollection } from 'astro:content';
import announcement from '../data/engineering-upcoming.json';

export type Upcoming = {number:number; title:string; teaser:string; date:string};
export const upcoming = announcement as Upcoming | null;

export const seriesPath = '/series/the-engineering-behind-it';
export const seriesTitle = 'The Engineering Behind It';
export const numberLabel = (n: number) => String(n).padStart(2, '0');
export const dateLabel = (date: string) => new Date(date).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
});

export async function engineeringStories() {
  const stories = await getCollection('engineering', ({data}) =>
    import.meta.env.DEV || (data.status === 'published' && Date.parse(data.date) <= Date.now())
  );
  if (new Set(stories.map(s => s.data.number)).size !== stories.length) {
    throw new Error('Duplicate engineering story number');
  }
  return stories.sort((a, b) => a.data.number - b.data.number);
}
