// Runs in CI. Reads env vars, writes capacitor config, offline page, icon and splash sources.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const RESERVED = new Set(['abstract','assert','boolean','break','byte','case','catch','char','class','const','continue','default','do','double','else','enum','extends','final','finally','float','for','goto','if','implements','import','instanceof','int','interface','long','native','new','package','private','protected','public','return','short','static','strictfp','super','switch','synchronized','this','throw','throws','transient','try','void','volatile','while','true','false','null']);

const jobId = process.env.JOB_ID || '';
const url = process.env.APP_URL || '';
const name = (process.env.APP_NAME || 'My App').replace(/[^\w \-.]/g, '').trim().slice(0, 30) || 'My App';
const pkg = (process.env.PACKAGE_NAME || '').trim() || `com.web2app.a${jobId}`;

if (!/^[a-z0-9]{6,20}$/.test(jobId)) throw new Error('bad job id');
if (!/^https?:\/\/[^\s"'<>\\]+$/.test(url)) throw new Error('bad url');
if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg) || pkg.length > 60 || pkg.split('.').some(s => RESERVED.has(s))) {
  throw new Error('bad package name: ' + pkg);
}
const host = new URL(url).hostname;

const config = {
  appId: pkg,
  appName: name,
  webDir: 'www',
  server: {
    url,
    cleartext: url.startsWith('http://'),
    errorPath: 'offline.html',
    allowNavigation: [host, '*.' + host]
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      launchFadeOutDuration: 300,
      backgroundColor: '#ffffff',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP'
    }
  }
};
fs.writeFileSync('capacitor.config.json', JSON.stringify(config, null, 2));

// offline page
const safe = v => JSON.stringify(v).replace(/</g, '\\u003c');
const tpl = fs.readFileSync('offline.template.html', 'utf8');
fs.writeFileSync(path.join('www', 'offline.html'), tpl.replace('__URL__', () => safe(url)).replace('__NAME__', () => safe(name)));

async function fallbackLogo() {
  const letter = (name.match(/[A-Za-z0-9]/) || ['A'])[0].toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" rx="180" fill="#5B5BF0"/><text x="400" y="400" dy=".35em" font-family="DejaVu Sans, Arial, sans-serif" font-size="440" font-weight="bold" fill="#ffffff" text-anchor="middle">${letter}</text></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function canvas(size, logoSize, logoBuf, file) {
  const logo = await sharp(logoBuf)
    .resize(logoSize, logoSize, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: '#ffffff' } })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toFile(file);
}

(async () => {
  let logoBuf;
  const icon = path.join('..', 'jobs', jobId, 'icon.png');
  try {
    if (!fs.existsSync(icon)) throw new Error('no logo');
    logoBuf = await sharp(icon).png().toBuffer();
    console.log('Using uploaded logo');
  } catch (e) {
    console.log('Using generated fallback logo');
    logoBuf = await fallbackLogo();
  }
  fs.mkdirSync('assets', { recursive: true });
  await canvas(1024, 680, logoBuf, path.join('assets', 'icon-only.png'));
  await canvas(2732, 720, logoBuf, path.join('assets', 'splash.png'));
  fs.copyFileSync(path.join('assets', 'splash.png'), path.join('assets', 'splash-dark.png'));
  console.log('Assets ready for', pkg);
})();
