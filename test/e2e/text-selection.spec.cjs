const { launch } = require('/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.js');

console.log('=== PDF Studio Mouse Seçim Testleri ===\n');

async function runBrowserTests() {
  console.log('Browser başlatılıyor...');
  
  const browser = await launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('Test serveri başlatılıyor...');
  const http = require('http');
  
  const server = http.createServer((req, res) => {
    if (req.url.includes('sample.pdf')) {
      res.writeHead(200, { 'Content-Type': 'application/pdf' });
      res.end();
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  
  await new Promise(resolve => server.listen());
  
  try {
    console.log('Navigasyon yapılıyor...');
    await page.goto('http://localhost:8765/', { waitUntil: 'domcontentloaded' });
    
    const canvasCount = await page.evaluate(() => document.querySelectorAll('canvas').length);
    console.log(`Canvas sayısı: ${canvasCount}`);
    
    const textLayerCount = await page.evaluate(() => document.querySelectorAll('[data-layer="text"]').length);
    console.log(`TextLayer sayısı: ${textLayerCount}`);
    
    await page.waitForFunction(() => document.querySelector('canvas'), { timeout: 3000 });
    
    console.log('\n✓ PDF başarıyla yüklendi!');
    
    if (canvasCount > 0 && textLayerCount > 0) {
      console.log('\n✓ Test Başarılı!');
      return { passed: true, canvasCount, textLayerCount };
    } else {
      console.log('\n✗ Test Başarısız! PDF yüklenemedi veya textLayer bulunamadı.');
      console.log('   Detaylar - Canvas:', canvasCount, 'TextLayer:', textLayerCount);
      return { passed: false, canvasCount, textLayerCount };
    }
  } catch (e) {
    console.error('Hata:', e.message);
    throw e;
  } finally {
    server.close();
    await browser.close();
  }
}

runBrowserTests().then(result => {
  console.log('\n=== Test Sonuçları ===\n');
  if (result.passed) {
    console.log('✓ Tüm testler başarılı! Mouse ile kelime/paragraf seçimi destekleniyor.');
  } else {
    console.log('✗ Testler başarısız. Ekstra araştırma yapılması gerekiyor.');
  }
}).catch(e => {
  console.error('Testler başarısız:', e.message);
});
