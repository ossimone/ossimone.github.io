const { test, expect } = require('@playwright/test');

test('PDF yüklenmelidir', async ({ page }) => {
  await page.serveNow({
    filePath: 'src/app/assets/sample.pdf',
    mimeTypes: ['application/pdf']
  });

  // Canvas elementleri sayılmalı
  const canvasCount = await page.evaluate(() => {
    return document.querySelectorAll('canvas').length;
  });
  
  expect(canvasCount).toBeGreaterThan(0);
  console.log(`Canvas count: ${canvasCount}`);

  // TextLayer elementleri sayılmalı
  const textLayerCount = await page.evaluate(() => {
    return document.querySelectorAll('[data-layer="text"]').length;
  });
  
  expect(textLayerCount).toBeGreaterThan(0);
  console.log(`TextLayer count: ${textLayerCount}`);

  // Sayfa yükleme sonrası DOM'a bağlanmalı
  await page.waitForFunction(() => document.querySelector('canvas'), { timeout: 5000 });
});
