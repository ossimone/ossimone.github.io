// Export kontrolü
import playwright from '/Users/osmanguven/PDFStudio/node_modules/playwright-core/index.mjs';

console.log('Type:', typeof playwright);
console.log('Has launch:', typeof playwright.launch);

if (typeof playwright.launch === 'function') {
  console.log('✓ launch() found!');
} else {
  console.log('✗ launch() not found, checking exports...');
  console.log(Object.keys(playwright).slice(0, 20));
}
