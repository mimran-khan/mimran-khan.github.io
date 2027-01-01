import { readFile } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { engineeringStories } from '../../lib/engineering';

// Keep unpublished covers and social cards out of the static site, including hashed assets.
export async function getStaticPaths() {
  const stories = await engineeringStories();
  if (!stories.length) return [];
  const plates = new Set(['issue', ...stories.map(story => story.data.demo)]);
  return [...plates].flatMap(name =>
    [name + '.webp', name + '-share.jpg'].map(file => ({ params: { file }, props: { file } }))
  );
}

export const GET: APIRoute<{ file: string }> = async ({ props: { file } }) => {
  const image = await readFile('src/assets/engineering/' + file);
  return new Response(new Uint8Array(image), {
    headers: { 'Content-Type': file.endsWith('.jpg') ? 'image/jpeg' : 'image/webp' },
  });
};
