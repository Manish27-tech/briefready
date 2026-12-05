const fs = require('fs');
const path = require('path');
const { chromium } = require('C:/Users/manis/OneDrive/Attachments/Desktop/C/self-healing-scraper/backend/node_modules/playwright-core');

const outDir = 'C:/Users/manis/OneDrive/Documents/Git Project/briefready-app/docs';
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/manis/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1.5,
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:5173/briefready/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(outDir, 'pdf-input.png') });

  await page.getByRole('button', { name: /Skincare website/i }).click();
  await page.locator('.brief-page').waitFor({ state: 'visible' });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(outDir, 'pdf-brief-top.png') });

  await page.locator('.source-panel').screenshot({ path: path.join(outDir, 'pdf-source.png') });
  await page.locator('.checklist-panel').screenshot({ path: path.join(outDir, 'pdf-checklist.png') });

  await page.evaluate(() => document.querySelector('.brief-grid')?.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(outDir, 'pdf-brief-findings.png') });

  await page.addStyleTag({ content: '.topbar{display:none!important}' });
  await page.waitForTimeout(150);
  await page.locator('.questions-panel').screenshot({ path: path.join(outDir, 'pdf-questions.png') });

  const pagesCard = page.locator('.finding-card').filter({ hasText: 'Page count' }).first();
  if (await pagesCard.count()) {
    await pagesCard.locator('.resolve-trigger').click();
    await pagesCard.locator('.resolve-form textarea').fill('Five pages: Home, About, Services, Contact, Pricing.');
    await page.getByRole('button', { name: /Save confirmation/i }).click();
    await page.waitForTimeout(250);
    await page.locator('.finding-card').filter({ hasText: 'Page count' }).first().screenshot({
      path: path.join(outDir, 'pdf-resolved-card.png'),
    });
  }

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1.5,
  });
  const mobile = await mobileContext.newPage();
  await mobile.goto('http://127.0.0.1:5173/briefready/', { waitUntil: 'networkidle' });
  await mobile.evaluate(() => document.fonts.ready);
  await mobile.getByRole('button', { name: /Skincare website/i }).click();
  await mobile.locator('.brief-page').waitFor({ state: 'visible' });
  await mobile.waitForTimeout(250);
  await mobile.screenshot({ path: path.join(outDir, 'pdf-mobile.png') });

  await browser.close();
  console.log('captured');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
