import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';
const outDir = 'docs/testing-evidence/screenshots';

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });

async function shot(name, { country, viewport }) {
  const page = await browser.newPage({ viewport });
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.waitForSelector('#country-selector');
  if (country) {
    await page.selectOption('#country-selector', country);
    await page.waitForTimeout(200);
  }
  await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });
  await page.close();
}

// Different countries
await shot('china-desktop', { country: 'China', viewport: { width: 1280, height: 900 } });
await shot('italy-desktop', { country: 'Italy', viewport: { width: 1280, height: 900 } });
await shot('south-korea-desktop', { country: 'South Korea', viewport: { width: 1280, height: 900 } });
await shot('united-states-desktop', { country: 'United States', viewport: { width: 1280, height: 900 } });
await shot('south-africa-desktop', { country: 'South Africa', viewport: { width: 1280, height: 900 } });

// Responsive evidence
await shot('china-tablet', { country: 'China', viewport: { width: 768, height: 1024 } });
await shot('south-africa-mobile', { country: 'South Africa', viewport: { width: 390, height: 844 } });
await shot('italy-mobile', { country: 'Italy', viewport: { width: 390, height: 844 } });

await browser.close();
