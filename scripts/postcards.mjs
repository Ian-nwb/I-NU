/**
 * Photographs every place by day and by night, for the list in the app. Run it after a place was changed.
 *   npm install --no-save playwright && npx playwright install chromium
 *   npm run postcards -- [canteen]
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
/** Where the photographer stands, where the camera looks, how much fits into it, and the color of the sky. */
const VIEW = {
  canteen: [[3.4, 4.6, 6.4], [-0.35, 0.75, -1.7], 34],
  field: [[3.6, 2.7, 5.6], [-0.7, 0.95, -4.4], 40],
  train: [[0.5, 1.74, 2.75], [-0.42, 1.08, -3], 56],
  gate: [[0.9, 2.5, 6.6], [-0.1, 1.5, -3], 40],
  library: [[-1.2, 3.4, 6.2], [0.35, 0.8, -1.9], 38],
  faculty: [[2.6, 4.2, 6.2], [-0.1, 0.65, -0.9], 36],
};
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();
const { port } = server.httpServer.address();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 680, height: 400 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.error(String(e)));
for (const set of process.argv[2] ? [process.argv[2]] : Object.keys(VIEW))
  for (const night of [0, 1]) {
    await page.goto(`http://127.0.0.1:${port}/scripts/look/place.html?set=${set}&night=${night}`);
    await page.waitForFunction(() => window.world, null, { timeout: 60_000 });
    await page.evaluate(([at, to, fov]) => {
      const w = window.world;
      // The student is behind the camera.
      w.me.group.visible = false;
      w.view = () => {
        w.camera.fov = fov;
        w.camera.position.set(...at);
        w.camera.lookAt(...to);
        w.camera.clearViewOffset();
        w.camera.updateProjectionMatrix();
        w.camera.updateMatrixWorld();
      };
    }, VIEW[set]);
    await page.waitForTimeout(2500);
    const url = await page.evaluate((night) => {
      const c = document.createElement('canvas');
      [c.width, c.height] = [680, 400];
      const x = c.getContext('2d');
      const sky = x.createLinearGradient(0, 0, 0, 400);
      for (const [i, color] of (night ? ['#0d1230', '#2a3468'] : ['#bfe0fb', '#f3f8ff']).entries()) sky.addColorStop(i, color);
      x.fillStyle = sky;
      x.fillRect(0, 0, 680, 400);
      x.imageSmoothingQuality = 'high';
      x.drawImage(document.querySelector('canvas'), 0, 0, 680, 400);
      return c.toDataURL('image/webp', 0.76);
    }, night);
    const file = `src/ui/art/places/${set}${night ? '-night' : ''}.webp`;
    writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(file);
  }
await browser.close();
await server.close();
