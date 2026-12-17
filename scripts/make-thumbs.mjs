// Generates WebP thumbnails + dimension metadata for every raster image in /public.
// Run with: npm run thumbs
// Output: public/thumbs/<name>-<ext>.webp and src/gallery-meta.json
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const thumbDir = path.join(publicDir, 'thumbs');
const THUMB_WIDTH = 720;

await mkdir(thumbDir, { recursive: true });

const files = (await readdir(publicDir)).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
const meta = {};

for (const file of files) {
  const input = path.join(publicDir, file);
  const { name, ext } = path.parse(file);
  const thumbName = `${name}-${ext.slice(1).toLowerCase()}.webp`;

  const info = await sharp(input).metadata();
  const out = await sharp(input)
    .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(path.join(thumbDir, thumbName));

  meta[`/${file}`] = {
    w: info.width,
    h: info.height,
    thumb: `/thumbs/${thumbName}`,
    tw: out.width,
    th: out.height,
  };
}

await writeFile(path.join(root, 'src', 'gallery-meta.json'), JSON.stringify(meta, null, 2) + '\n');
console.log(`Generated ${files.length} thumbnails in public/thumbs and src/gallery-meta.json`);
