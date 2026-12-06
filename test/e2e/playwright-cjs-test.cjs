// Playwright CJS import denemesi
const playwright = require('/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.js');

console.log('playwright objesi:', typeof playwright);

console.log('\nAvailable methods:');
const keys = Object.keys(playwright).sort();
keys.slice(0, 20).forEach(k => console.log(k));

// Check if launch is available
if (typeof playwright.launch === 'function') {
  console.log('\n✓ launch() found!');
} else {
  console.log('\n✗ launch() not found');
}
