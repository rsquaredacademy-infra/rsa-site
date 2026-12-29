import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { learnArticles } from '../../../lib/learn';

export async function getStaticPaths() {
  return (await learnArticles()).map(({ data }) => ({
    params: { slug: data.slug },
    props: { coverPath: resolve('src/assets', data.cover.slice(1)) },
  }));
}

// Emit the original PNG only for built articles, at its permanent public URL.
export const GET: APIRoute = async ({ props }) => new Response(
  new Uint8Array(await readFile(props.coverPath)),
  { headers: { 'Content-Type': 'image/png' } },
);
