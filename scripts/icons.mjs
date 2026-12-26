/** Writes public/icon.svg. Needed again only when the crest changes: node scripts/icons.mjs */
import { writeFile } from 'node:fs/promises';
import { iconSvg } from '../mobile/icon.mjs';

// Android and the home screen cut off the edges, so they get him with room around (the PNG files are pictures of iconSvg()).
// In a browser tab nothing is cut off, so there he may be bigger.
await writeFile(new URL('../public/icon.svg', import.meta.url), iconSvg(16));
