// Makes a simple icon + splash for the generator app itself.
const sharp = require('sharp');
const fs = require('fs');

fs.mkdirSync('assets', { recursive: true });

const svg = (size, fontSize) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
<rect width="${size}" height="${size}" fill="#5B5BF0"/>
<text x="${size / 2}" y="${size / 2}" dy=".35em" font-family="DejaVu Sans, Arial, sans-serif" font-size="${fontSize}" font-weight="bold" fill="#ffffff" text-anchor="middle">W</text>
</svg>`;

(async () => {
  await sharp(Buffer.from(svg(1024, 460))).png().toFile('assets/icon-only.png');
  await sharp(Buffer.from(svg(2732, 700))).png().toFile('assets/splash.png');
  fs.copyFileSync('assets/splash.png', 'assets/splash-dark.png');
  console.log('assets ready');
})();
