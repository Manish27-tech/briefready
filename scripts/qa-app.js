const fs = require('fs');
const path = require('path');
const { chromium } = require('C:/Users/manis/OneDrive/Attachments/Desktop/C/self-healing-scraper/backend/node_modules/playwright-core');

const outDir = 'C:/Users/manis/OneDrive/Documents/Git Project/briefready-app/qa';
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/manis/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',
    headless: true,
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

  await page.goto('http://127.0.0.1:5173/briefready/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(outDir, '01-input-desktop.png'), fullPage: true });
  console.log('input title:', await page.title());
  console.log('input h1:', await page.locator('h1').first().innerText());

  await page.getByRole('button', { name: /Skincare website/i }).click();
  await page.locator('.brief-page').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, '02-brief-desktop.png'), fullPage: true });

  console.log('brief h1:', await page.locator('.brief-title-row h1').innerText());
  console.log('stats:', await page.locator('.summary-row').innerText());
  console.log('checklist items:', await page.locator('.check-item').count());
  console.log('question items:', await page.locator('.question-item').count());
  console.log('finding cards:', await page.locator('.finding-card').count());
  console.log('page body height:', await page.evaluate(() => document.body.scrollHeight));

  await page.getByRole('button', { name: /Copy brief/i }).click();
  await page.waitForTimeout(250);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  console.log('clipboard starts:', JSON.stringify(clipboard.slice(0, 180)));
  console.log('clipboard has original request:', clipboard.includes('ORIGINAL REQUEST'));
  console.log('clipboard has questions:', clipboard.includes('QUESTIONS TO SEND'));

  const firstField = page.locator('.finding-field textarea').first();
  const before = await firstField.inputValue();
  await firstField.fill(`${before} (edited)`);
  await page.waitForTimeout(150);
  console.log('edited value:', await firstField.inputValue());

  const firstResolve = page.locator('.resolve-trigger').first();
  if (await firstResolve.count()) {
    await firstResolve.click();
    await page.locator('.resolve-form textarea').first().fill('Five pages: Home, About, Services, Contact, Pricing.');
    await page.getByRole('button', { name: /Save confirmation/i }).click();
    await page.waitForTimeout(200);
    console.log('human flags:', await page.locator('.micro-flag.human').count());
    console.log('human count text:', await page.locator('.human-count').innerText().catch(() => '(none)'));
  }

  const mobile = await context.newPage();
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.goto('http://127.0.0.1:5173/briefready/', { waitUntil: 'networkidle' });
  await mobile.screenshot({ path: path.join(outDir, '03-input-mobile.png'), fullPage: true });
  await mobile.getByRole('button', { name: /Sales dashboard/i }).click();
  await mobile.locator('.brief-page').waitFor({ state: 'visible' });
  await mobile.waitForTimeout(200);
  await mobile.screenshot({ path: path.join(outDir, '04-brief-mobile.png'), fullPage: true });
  console.log('mobile body height:', await mobile.evaluate(() => document.body.scrollHeight));

  console.log('errors:', errors.length ? errors : 'none');
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
