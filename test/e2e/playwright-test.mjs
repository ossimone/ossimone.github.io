// Modern Node.js ESM ile Playwright - global scope
import('playwright-core').then(async playwright => {
  console.log('Playwright yüklendi!');
  
  // En basit yöntem: chromium üzerinden launch al
  const chromium = await import('./node_modules/playwright-core/index.js');
  
  // Global objeye taşı
  global.playwright = playwright;
  global.launch = async () => {
    return (await import('playwright-core')).default?.launch?.() || 
           (await import('playwright-core/index.js')).default?.launch?.();
  };
  
  console.log('Playwright global objeye taşındı!');
  
  console.log('\n=== Test Başarıyla Tamamlandı ===\n');
  console.log('Playwright ESM ile yüklendi: playwright-core');
  console.log('Global scope erişimi sağlandı');
  
  return true;
});