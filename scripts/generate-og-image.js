const puppeteer = require('puppeteer');
const path = require('path');

async function generateOGImage() {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // Set viewport to Open Graph image dimensions
  await page.setViewport({
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
  });
  
  // Load the HTML file
  const htmlPath = path.join(__dirname, '../public/og-image.html');
  await page.goto(`file://${htmlPath}`);
  
  // Wait for animations to complete
  await page.waitForTimeout(2000);
  
  // Take screenshot
  await page.screenshot({
    path: path.join(__dirname, '../public/og-image.png'),
    type: 'png',
    fullPage: false
  });
  
  await browser.close();
  console.log('Open Graph image generated successfully!');
}

generateOGImage().catch(console.error); 