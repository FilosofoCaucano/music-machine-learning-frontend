// Opens the page that `npm run build` made in Chrome, and uses it.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { instruments } from '../src/instruments.js';
import { texts } from '../src/texts.js';

const MISTAKES = { bombo: 'cajon', zampona: 'quena' }; // The page tells about them.
const problems = [];
let server;
let browser;
let page;

beforeAll(async () => {
  server = await preview();
  browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  page.on('pageerror', (error) => problems.push(String(error)));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  await page.goto(`${server.resolvedUrls.local[0]}?lang=es`);
}, 60000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

const status = () => page.locator('[role=status]').innerText();

test.each(instruments.filter(({ sample }) => sample).map(({ id }) => id))('hears the example of %s', async (id) => {
  await page.locator(`.stage button:has(img.${id})`).click();
  await page.locator('.stage.is-answer li.best').waitFor();
  const heard = MISTAKES[id] ?? id;
  expect(await page.locator(`li.best img.${heard}`).count()).toBe(1);
  expect(await status()).toContain(instruments.find((instrument) => instrument.id === heard).es.one);
  expect(await page.locator('.mistake').count()).toBe(id in MISTAKES ? 1 : 0);
  // Tapping an instrument at the bottom of a phone brings its answer into view.
  await expect.poll(() => page.locator('.answer').evaluate((answer) => answer.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
}, 30000);

test('explains the instruments without an example', async () => {
  await page.locator('.stage button:has(img.requinto)').click();
  expect(await status()).toBe('Requinto');
});

test('explains what is wrong with a file', async () => {
  const file = { name: 'song.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('this is not a song') };
  await page.locator('input[type=file]').setInputFiles(file);
  await page.locator('.problem').waitFor();
  expect(await status()).toBe(texts.es.errors.file);
});

test('fits in a phone in its three languages', async () => {
  const extra = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await extra()).toBeLessThanOrEqual(0);
  for (const lang of ['en', 'pt', 'es']) {
    await page.locator(`.langs [lang=${lang}]`).click();
    expect(await page.locator('h1').innerText()).toBe(texts[lang].question);
    expect(await page.title()).toBe(texts[lang].title);
    expect(await extra()).toBeLessThanOrEqual(0);
  }
});

test('says everything in the three languages', () => {
  const shape = (value) => (value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, inside]) => [key, shape(inside)])) : typeof value);
  expect(shape(texts.en)).toEqual(shape(texts.es));
  expect(shape(texts.pt)).toEqual(shape(texts.es));
  for (const { es, en, pt } of instruments) for (const words of [es, en, pt]) expect(words.name && words.one && words.about).toBeTruthy();
});

test('has no errors in the console', () => expect(problems).toEqual([]));
