// Playwright doğru kullanım - ESM format
import playwright from '/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.mjs';

console.log('=== Playwright ESM Test Başarı ==');
console.log('Has launch:', typeof playwright.launch === 'function' ? 'YES ✓' : 'NO ✗');
console.log('Has createBrowserServer:', typeof playwright.createBrowserServer === 'function' ? 'YES ✓' : 'NO ✗');

// Doğru kullanım: from syntax ile import
console.log('\nDoğru ESM kullanımı için import yapısı:');
console.log("import { launch } from '/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.mjs'");
console.log("\nveya default import:");
console.log('import playwright from \'/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.mjs\'');
