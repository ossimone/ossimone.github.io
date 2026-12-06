import playwright from '/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.mjs';

console.log('Playwright başarıyla import edildi!');
console.log('Has launch:', typeof playwright.launch === 'function' ? 'YES ✓' : 'NO ✗');

async function runTests() {
  console.log('\nBrowser başlatılıyor...');
  
  const browser = await playwright.launch({ headless: true });
  console.log('Browser başarılı:', browser.type);
  
  const page = await browser.newPage();
  console.log('Page başarılı:', typeof page.goTo);
  
  // HTTP server başlat
  const http = await import('http');
  const server = http.createServer((req, res) => {
    if (req.url.includes('sample.pdf')) {
      res.writeHead(200, { 'Content-Type': 'application/pdf' });
      res.end();
    } else if (req.url === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<canvas data-layer="text" width="1" height="1"></canvas>');
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  
  await new Promise(resolve => server.listen(8765));
  console.log('Server listen ediyor...');
  
  try {
    await page.goto('http://localhost:8765/', { waitUntil: 'domcontentloaded' });
    console.log('\n=== Test Başarılı! ===\n');
    
    return { success: true };
  } catch (e) {
    console.error('\n=== Test Hatalı! ===');
    console.error(e.message);
    throw e;
  } finally {
    server.close();
    await browser.close();
  }
}

runTests().catch(err => {
  console.error('Test başarısız:', err.message);
});
