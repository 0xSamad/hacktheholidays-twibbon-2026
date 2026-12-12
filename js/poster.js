export const SIZE = Object.freeze({ width: 1080, height: 1350, scale: 1 });
export const PHOTO = Object.freeze({ x: 518, y: 648, width: 264, height: 264, radius: 132, centerX: 650, centerY: 780 });
export const GIF = Object.freeze({ width: 720, height: 900, frames: 18, delay: 11 });

const asset = (file) => new URL(`../assets/${file}`, import.meta.url).href;
const ICE = '#9feaff';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src.split('/').pop()}. Refresh to try again.`));
    image.src = src;
  });
}

export class Poster {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.photo = null;
    this.name = '';
    this.title = '';
    this.zoom = 1;
    this.panX = 0.5;
    this.panY = 0.5;
    this.ready = false;
  }

  async init() {
    const [, , artwork, cyberdefenders, webverse, apisec, hackinghub, qr] = await Promise.all([
      document.fonts.load('700 80px Space'), document.fonts.load('400 24px DM'),
      loadImage(asset('frozen-vault-poster.jpg')), loadImage(asset('cyberdefenders.png')),
      loadImage(asset('webverse-labs.png')),
      loadImage(asset('apisec-university.png')), loadImage(asset('hacking-hub.png')),
      loadImage(asset('registration-qr.png')),
    ]);
    this.images = { artwork, cyberdefenders, webverse, apisec, hackinghub, qr };
    this.ready = true;
    this.draw(0);
  }

  rounded(x, y, w, h, radius, fill, stroke, lineWidth = 1) {
    const c = this.ctx;
    c.beginPath(); c.roundRect(x, y, w, h, radius);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lineWidth; c.stroke(); c.lineWidth = 1; }
  }

  text(text, x, y, size, color = '#f5fbff', weight = 700, options = {}) {
    const c = this.ctx;
    c.font = `${options.italic ? 'italic ' : ''}${weight} ${size}px ${options.font || 'Space'}, Arial, sans-serif`;
    c.fillStyle = color;
    c.textAlign = options.align || 'left';
    c.textBaseline = 'alphabetic';
    if ('letterSpacing' in c) c.letterSpacing = `${options.spacing || 0}px`;
    c.fillText(text, x, y);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
  }

  fitText(text, x, y, width, size, color, weight = 700, options = {}) {
    const c = this.ctx;
    let fitted = size;
    c.font = `${weight} ${fitted}px ${options.font || 'Space'}`;
    while (c.measureText(text).width > width && fitted > 13) {
      fitted -= 1;
      c.font = `${weight} ${fitted}px ${options.font || 'Space'}`;
    }
    this.text(text, x, y, fitted, color, weight, options);
  }

  line(x1, y1, x2, y2, color, width = 1) {
    const c = this.ctx;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = color; c.lineWidth = width; c.stroke(); c.lineWidth = 1;
  }

  crop() {
    if (!this.photo) return null;
    const scale = Math.max(PHOTO.width / this.photo.width, PHOTO.height / this.photo.height) * this.zoom;
    const width = this.photo.width * scale, height = this.photo.height * scale;
    return { width, height, overflowX: width - PHOTO.width, overflowY: height - PHOTO.height,
      x: PHOTO.x - (width - PHOTO.width) * this.panX,
      y: PHOTO.y - (height - PHOTO.height) * this.panY };
  }

  setPhoto(photo) { this.photo = photo; this.reset(); }
  reset() { this.zoom = 1; this.panX = 0.5; this.panY = 0.5; this.draw(); }

  draw(phase = 0, scale = SIZE.scale, context = this.ctx) {
    if (!this.ready) return;
    const previous = this.ctx;
    this.ctx = context;
    const c = this.ctx;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, SIZE.width, SIZE.height);
    this.background();
    this.portrait(phase);
    this.eventDetails();
    this.sponsorRail();
    this.snow(phase);
    this.ctx = previous;
  }

  background() {
    const c = this.ctx;
    c.drawImage(this.images.artwork, 0, 0, SIZE.width, SIZE.height);
  }

  portrait(phase) {
    const c = this.ctx;
    const { centerX, centerY, radius } = PHOTO;
    const pulse = (Math.sin(phase * Math.PI * 2) + 1) / 2;

    // Set the portrait into the vault's central dial and let its cyan rim breathe.
    c.save();
    c.shadowColor = '#5edfff'; c.shadowBlur = 23 + pulse * 20;
    c.beginPath(); c.arc(centerX, centerY, radius + 17, 0, Math.PI * 2);
    c.fillStyle = '#071729'; c.fill();
    c.lineWidth = 12; c.strokeStyle = `rgba(146, 235, 255, ${0.72 + pulse * 0.25})`; c.stroke();
    c.shadowBlur = 0; c.lineWidth = 2; c.strokeStyle = '#f3fcff';
    c.beginPath(); c.arc(centerX, centerY, radius + 7, 0, Math.PI * 2); c.stroke();
    c.restore();

    c.save(); c.beginPath(); c.arc(centerX, centerY, radius, 0, Math.PI * 2); c.clip();
    if (this.photo) {
      const crop = this.crop();
      c.fillStyle = '#142d43'; c.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
      c.drawImage(this.photo, crop.x, crop.y, crop.width, crop.height);
    } else this.placeholder(phase);
    c.restore();

    c.save(); c.lineWidth = 2.5; c.strokeStyle = '#f6fdff';
    c.beginPath(); c.arc(centerX, centerY, radius, 0, Math.PI * 2); c.stroke(); c.restore();
    this.participantPlaque();
  }

  placeholder(phase) {
    const c = this.ctx;
    const { centerX, centerY, radius } = PHOTO;
    const glow = (Math.sin(phase * Math.PI * 2) + 1) / 2;
    const fill = c.createLinearGradient(PHOTO.x, PHOTO.y, PHOTO.x + PHOTO.width, PHOTO.y + PHOTO.height);
    fill.addColorStop(0, '#06172d'); fill.addColorStop(0.55, '#145079'); fill.addColorStop(1, '#071729');
    c.fillStyle = fill; c.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
    c.save(); c.globalAlpha = 0.28 + glow * 0.13; c.strokeStyle = ICE; c.lineWidth = 1.5;
    for (let r = 48; r <= radius; r += 29) { c.beginPath(); c.arc(centerX, centerY, r, 0, Math.PI * 2); c.stroke(); }
    c.restore();
    c.fillStyle = '#d9f4ff29'; c.beginPath(); c.arc(centerX, centerY - 30, 32, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(centerX, centerY + 63, 71, 54, 0, 0, Math.PI * 2); c.fill();
    this.text('YOUR PHOTO', centerX, centerY - 3, 16, '#f5fbff', 700, { align: 'center', spacing: 1.2 });
    this.text('IN THE FROZEN VAULT', centerX, centerY + 21, 9, '#a9eaff', 700, { align: 'center', spacing: 1 });
  }

  participantPlaque() {
    const c = this.ctx;
    c.save(); c.shadowColor = '#000a'; c.shadowBlur = 17; c.shadowOffsetY = 5;
    this.rounded(428, 930, 444, 108, 13, '#071729f2', '#8fe8ff', 2); c.restore();
    this.rounded(435, 937, 430, 94, 9, null, '#e7faff55', 1);
    this.text('PARTICIPANT', 454, 960, 10, '#9feaff', 700, { spacing: 1.8 });
    this.fitText(this.name.trim() || 'YOUR NAME', 454, 994, 305, 31, '#ffffff', 700, { spacing: -0.35 });
    this.fitText(this.title.trim() || 'HACK THE HOLIDAYS CTF 2026', 455, 1018, 305, 14, '#c9e9f6', 500, { font: 'DM' });
    c.imageSmoothingEnabled = false;
    c.drawImage(this.images.qr, 777, 944, 68, 68);
    c.imageSmoothingEnabled = true;
    this.text('REGISTER', 811, 1024, 8, '#d7f6ff', 700, { align: 'center', spacing: 0.8 });
  }

  eventDetails() {
    const c = this.ctx;
    // Keep the campaign's original vault slogan; replace its old footer with a participant-safe event and sponsor rail.
    const footer = c.createLinearGradient(0, 1184, 0, 1350);
    footer.addColorStop(0, '#071729f7'); footer.addColorStop(1, '#030d1b');
    c.fillStyle = footer; c.fillRect(0, 1184, SIZE.width, 166);
    this.line(64, 1185, 1016, 1185, '#8fe8ff74', 1);
    this.text('26 DECEMBER 2026', 64, 1224, 24, '#f5fbff', 700, { spacing: -0.3 });
    this.text('ONLINE  ·  FREE  ·  INDIVIDUAL', 64, 1252, 12, '#9feaff', 700, { spacing: 0.85 });
    this.text('8–11 PM PKT', 1016, 1224, 24, '#f5fbff', 700, { align: 'right', spacing: -0.3 });
    this.text('15:00–18:00 UTC  ·  THREE HOURS', 1016, 1252, 12, '#9feaff', 700, { align: 'right', spacing: 0.45 });
    this.line(64, 1270, 1016, 1270, '#b4d9eb45', 1);
  }

  sponsorRail() {
    const c = this.ctx;
    this.text('SUPPORTED BY', 64, 1287, 8, '#7fb6d0', 700, { spacing: 1.7 });

    c.drawImage(this.images.cyberdefenders, 64, 1288, 59, 59);
    this.text('CYBER', 132, 1313, 13, '#f1faff', 700, { spacing: 0.4 });
    this.text('DEFENDERS', 132, 1331, 13, '#f1faff', 700, { spacing: 0.4 });
    this.line(280, 1292, 280, 1341, '#b4d9eb45');

    c.drawImage(this.images.webverse, 310, 1287, 60, 60);
    this.text('WEBVERSE', 379, 1313, 13, '#f1faff', 700, { spacing: 0.25 });
    this.text('LABS', 379, 1331, 13, '#f1faff', 700, { spacing: 0.5 });
    this.line(530, 1292, 530, 1341, '#b4d9eb45');

    const apiScale = Math.min(190 / this.images.apisec.width, 52 / this.images.apisec.height);
    const apiWidth = this.images.apisec.width * apiScale, apiHeight = this.images.apisec.height * apiScale;
    c.drawImage(this.images.apisec, 660 - apiWidth / 2, 1318 - apiHeight / 2, apiWidth, apiHeight);
    this.line(790, 1292, 790, 1341, '#b4d9eb45');

    const hubScale = Math.min(218 / this.images.hackinghub.width, 51 / this.images.hackinghub.height);
    const hubWidth = this.images.hackinghub.width * hubScale, hubHeight = this.images.hackinghub.height * hubScale;
    c.drawImage(this.images.hackinghub, 910 - hubWidth / 2, 1318 - hubHeight / 2, hubWidth, hubHeight);
  }

  snow(phase) {
    const c = this.ctx;
    c.save();
    for (let i = 0; i < 34; i++) {
      const seed = i * 12.9898 + 78.233;
      const baseX = ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1 * SIZE.width;
      const baseY = ((Math.sin(seed * 1.72) * 24634.6345) % 1 + 1) % 1 * SIZE.height;
      const drift = phase * Math.PI * 2 + i * 1.618;
      const x = baseX + Math.sin(drift) * (5 + (i % 4) * 2);
      const y = baseY + Math.cos(drift) * (10 + (i % 5) * 3);
      c.globalAlpha = 0.17 + (Math.sin(drift) + 1) * 0.12;
      c.fillStyle = i % 5 === 0 ? '#f6fdff' : '#94e3fa';
      c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * 0.55, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
}
