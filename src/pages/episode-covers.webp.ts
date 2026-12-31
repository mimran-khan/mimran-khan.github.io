import type { APIRoute } from 'astro';
import sharp from 'sharp';
import episodes from '../data/episodes.json';

// One small sprite instead of requesting 72 full-size illustrations on the homepage.
export const GET: APIRoute = async () => {
  const published = episodes.filter(ep => ep.published);
  const width = 112, height = 72, columns = 12;
  const tiles = [];
  for (const [i, ep] of published.entries()) {
    const input = await sharp('public' + ep.image).resize(width, height).toBuffer();
    tiles.push({ input, left: (i % columns) * width, top: Math.floor(i / columns) * height });
  }
  const sprite = await sharp({
    create: { width: width * columns, height: height * Math.ceil(tiles.length / columns), channels: 3, background: '#0d1117' },
  }).composite(tiles).webp({quality:79}).toBuffer();
  return new Response(new Uint8Array(sprite), { headers: {'Content-Type':'image/webp'} });
};
