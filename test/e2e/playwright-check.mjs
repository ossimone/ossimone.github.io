// Playwright import denemesi
import * as playwright from '/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.mjs';

console.log('playwright objesi:', typeof playwright);

try {
  // Try different import patterns
  console.log('\n--- Pattern 1: Direct import ---');
  const p = await import('/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.mjs');
  console.log('Import edilen object:', typeof p);
  
  if (p.default) {
    console.log('default found, checking its keys...');
    console.log(Object.keys(p.default).slice(0, 10));
  }
} catch (e) {
  console.log('Pattern 1 failed:', e.message);
}

try {
  console.log('\n--- Pattern 2: Import chromium directly ---');
  const p = await import('/Users/osmanguven/PDFStudio/node_modules/playwright-core/lib/index.js');
  console.log('Result:', typeof p);
  
  if (p.chromium) {
    console.log('chromium available, checking keys...');
    const keys = Object.keys(p.chromium).filter(k => !k.startsWith('_'));
    console.log(keys.slice(0, 15));
  }
} catch (e) {
  console.log('Pattern 2 failed:', e.message);
}

// Try from package.json
try {
  const pkg = await import('/Users/osmanguven/PDFStudio/node_modules/playwright-core/package.json');
  console.log('\n--- Package JSON ---');
  console.log(JSON.stringify(pkg, null, 2).substring(0, 500));
} catch (e) {
  console.log('Pattern 3 failed:', e.message);
}
