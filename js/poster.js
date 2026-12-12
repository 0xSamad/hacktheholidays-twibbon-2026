export const SIZE = Object.freeze({ width: 1080, height: 1350, scale: 1 });
export const PHOTO = Object.freeze({ x: 280, y: 478, width: 520, height: 382, radius: 16 });
export const GIF = Object.freeze({ width: 720, height: 900, frames: 18, delay: 11 });

const asset = (file) => new URL(`../assets/${file}`, import.meta.url).href;
const NAVY = '#0f2c4c';
const PAPER = '#fbf6ec';
const CRIMSON = '#a92622';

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
    const [, , organizer, cyberdefenders, webverse, apisec, hackinghub, qr] = await Promise.all([
      document.fonts.load('700 80px Space'), document.fonts.load('400 24px DM'),
      loadImage(asset('organizer.png')), loadImage(asset('cyberdefenders.png')),
      loadImage(asset('webverse-labs.png')), loadImage(asset('apisec-university.png')),
      loadImage(asset('hacking-hub.png')), loadImage(asset('registration-qr.png')),
    ]);
    this.images = { organizer, cyberdefenders, webverse, apisec, hackinghub, qr };
    this.ready = true;
    this.draw(0);
  }

  rounded(x, y, w, h, radius, fill, stroke, lineWidth = 1) {
    const c = this.ctx;
    c.beginPath(); c.roundRect(x, y, w, h, radius);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lineWidth; c.stroke(); c.lineWidth = 1; }
  }

  text(text, x, y, size, color = NAVY, weight = 700, options = {}) {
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
    while (c.measureText(text).width > width && fitted > 14) {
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

  star(x, y, radius, color, rotation = 0, alpha = 1) {
    const c = this.ctx;
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rotation); c.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? radius : radius * 0.18;
      const a = i * Math.PI / 4 - Math.PI / 2;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fillStyle = color; c.fill(); c.restore();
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
    this.background(phase);
    this.frameArt(phase);
    this.header();
    this.portrait(phase);
    this.eventDetails();
    this.sponsorRail();
    this.snow(phase);
    this.ctx = previous;
  }

  background(phase) {
    const c = this.ctx;
    c.fillStyle = PAPER; c.fillRect(0, 0, SIZE.width, SIZE.height);
    const wash = c.createLinearGradient(0, 150, 1080, 1030);
    wash.addColorStop(0, '#ffffff'); wash.addColorStop(0.54, '#fbf6ec'); wash.addColorStop(1, '#f1eadc');
    c.fillStyle = wash; c.fillRect(0, 120, 1080, 910);

    // Snow-globe rings and faint circuit traces give the poster its winter-CTF setting.
    c.save(); c.globalAlpha = 0.58;
    c.strokeStyle = '#83b9c344'; c.lineWidth = 2;
    for (const radius of [326, 366, 402]) {
      c.beginPath(); c.arc(540, 696, radius, Math.PI * 1.03, Math.PI * 1.97); c.stroke();
    }
    c.restore();
    this.line(58, 151, 175, 151, '#8bc5cf99', 2);
    this.line(905, 151, 1022, 151, '#8bc5cf99', 2);
    for (let i = 0; i < 18; i++) {
      const y = 407 + i * 31;
      const side = i % 2 ? 38 : 1042;
      this.line(side, y, side + (i % 2 ? 20 : -20), y - 18, '#83b9c355', 2);
      this.line(side + (i % 2 ? 20 : -20), y - 18, side + (i % 2 ? 34 : -34), y - 18, '#83b9c355', 2);
      c.fillStyle = '#83b9c377'; c.beginPath(); c.arc(side + (i % 2 ? 34 : -34), y - 18, 3, 0, Math.PI * 2); c.fill();
    }
    this.stringLights(phase);
  }

  stringLights(phase) {
    const c = this.ctx;
    c.save();
    c.beginPath(); c.moveTo(90, 164); c.bezierCurveTo(330, 188, 750, 188, 990, 164);
    c.strokeStyle = '#73818a88'; c.lineWidth = 2; c.stroke();
    const colors = [CRIMSON, '#e3a43a', '#63a8ad', '#fffdf7'];
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const x = 90 + 900 * t;
      const y = 164 + Math.sin(t * Math.PI) * 24;
      const pulse = 0.42 + (Math.sin(phase * Math.PI * 2 + i * 1.35) + 1) * 0.27;
      c.globalAlpha = pulse;
      c.shadowColor = colors[i % colors.length]; c.shadowBlur = 12 + pulse * 7;
      c.fillStyle = colors[i % colors.length];
      c.beginPath(); c.arc(x, y, 5.2, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    }
    c.restore();
  }

  frameArt(phase) {
    const c = this.ctx;
    // Winter lights glint around the frosted portrait plaque.
    this.star(119, 384, 25, '#3b8793', phase * Math.PI * 2, 0.58 + Math.sin(phase * Math.PI * 2) * 0.18);
    this.star(954, 385, 28, CRIMSON, -phase * Math.PI * 2, 0.42 + Math.cos(phase * Math.PI * 2) * 0.17);
    this.star(139, 1000, 18, '#b38a40', phase * Math.PI * 2, 0.64 + Math.sin(phase * Math.PI * 2) * 0.15);
    this.star(947, 1008, 17, '#3b8793', -phase * Math.PI * 2, 0.58 + Math.cos(phase * Math.PI * 2) * 0.15);
  }

  header() {
    const c = this.ctx;
    this.rounded(58, 42, 58, 58, 10, '#fffdf8', '#d7d0c3');
    c.drawImage(this.images.organizer, 60, 44, 54, 54);
    this.text('PESHAWAR', 130, 67, 20, NAVY, 700, { spacing: 0.7 });
    this.text('PENTESTERS', 130, 90, 20, NAVY, 700, { spacing: 0.7 });
    this.text('WINTER CTF · 2026', 1022, 76, 15, NAVY, 700, { align: 'right', spacing: 1.8 });
    this.line(58, 125, 1022, 125, '#0f2c4c35');

    this.text('HACK THE', 60, 266, 77, NAVY, 700, { spacing: -3.8 });
    this.text('HOLIDAYS', 58, 352, 91, NAVY, 700, { spacing: -4.6 });
    this.rounded(773, 284, 249, 71, 8, CRIMSON);
    this.text('CTF 2026', 897, 332, 33, PAPER, 700, { align: 'center', spacing: 1.6 });
    this.text('CRACK THE CODE. UNWRAP THE FLAG.', 60, 390, 18, '#35536a', 500, { spacing: 1.25 });
  }

  portrait(phase) {
    const c = this.ctx;
    c.save(); c.shadowColor = '#0f2c4c20'; c.shadowBlur = 30; c.shadowOffsetY = 15;
    this.rounded(230, 418, 620, 608, 24, '#fffdf8'); c.restore();
    this.rounded(230, 418, 620, 608, 24, null, '#0f2c4c50', 2);
    this.rounded(230, 418, 620, 9, 5, '#5d9aa2');

    this.text('PARTICIPANT  /  WINTER ’26', 280, 457, 14, NAVY, 700, { spacing: 1.2 });
    this.text('LIVE FROM YOUR LOCAL SNOWBANK', 800, 457, 11, '#547184', 700, { align: 'right', spacing: 0.4 });

    c.save(); c.shadowColor = '#0f2c4c36'; c.shadowBlur = 15; c.shadowOffsetY = 5;
    this.rounded(PHOTO.x - 7, PHOTO.y - 7, PHOTO.width + 14, PHOTO.height + 14, PHOTO.radius + 7, '#d8e8e8'); c.restore();
    c.save(); c.beginPath(); c.roundRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height, PHOTO.radius); c.clip();
    if (this.photo) {
      const crop = this.crop();
      c.fillStyle = '#dde5e2'; c.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
      c.drawImage(this.photo, crop.x, crop.y, crop.width, crop.height);
    } else this.placeholder();
    c.restore();
    this.rounded(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height, PHOTO.radius, null, '#fffdf9', 4);

    const lines = this.nameLines(this.name.trim() || 'YOUR NAME', 410, 41);
    lines.slice(0, 2).forEach((line, i) => this.fitText(line, 280, 914 + i * 40, 410, 41, NAVY, 700, { spacing: -0.8 }));
    this.fitText(this.title.trim() || 'HACK THE HOLIDAYS PARTICIPANT', 281, lines.length > 1 ? 994 : 962, 410, 17, '#597082', 500, { font: 'DM' });
    c.imageSmoothingEnabled = false;
    c.drawImage(this.images.qr, 727, 905, 75, 75);
    c.imageSmoothingEnabled = true;
    this.text('GET IN THE GAME', 765, 998, 10, NAVY, 700, { align: 'center', spacing: 0.45 });
    this.line(278, 1000, 702, 1000, '#0f2c4c20');
    this.flagCharm(phase);
  }

  flagCharm(phase) {
    const c = this.ctx;
    c.save(); c.translate(881, 744); c.rotate(Math.sin(phase * Math.PI * 2) * 0.04);
    c.strokeStyle = '#0f2c4c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -64); c.lineTo(0, 67); c.stroke();
    c.beginPath(); c.moveTo(1, -59); c.quadraticCurveTo(29, -74 + Math.sin(phase * Math.PI * 2) * 8, 62, -53);
    c.lineTo(43, -31); c.lineTo(63, -11); c.quadraticCurveTo(29, -3, 1, -25); c.closePath();
    c.fillStyle = CRIMSON; c.fill(); c.strokeStyle = '#fffdf8'; c.lineWidth = 2; c.stroke();
    this.star(31, -39, 7, PAPER, 0, 0.8);
    c.restore();
  }

  placeholder() {
    const c = this.ctx;
    const fill = c.createLinearGradient(PHOTO.x, PHOTO.y, PHOTO.x + PHOTO.width, PHOTO.y + PHOTO.height);
    fill.addColorStop(0, '#d7e7e3'); fill.addColorStop(0.5, '#c2d8d8'); fill.addColorStop(1, '#e5ddd0');
    c.fillStyle = fill; c.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
    c.save(); c.strokeStyle = '#fffdf880'; c.lineWidth = 2;
    for (let r = 140; r <= 330; r += 50) { c.beginPath(); c.arc(540, 663, r, Math.PI, Math.PI * 2); c.stroke(); }
    c.fillStyle = '#0f2c4c15'; c.beginPath(); c.arc(540, 612, 61, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(540, 777, 138, 106, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    this.text('YOUR PHOTO, IN THE GLOW.', 540, 535, 15, '#35536a', 700, { align: 'center', spacing: 1.55 });
    this.rounded(435, 620, 210, 45, 22, '#0f2c4c', '#ffffff55');
    this.text('ADD YOUR PORTRAIT', 540, 649, 16, PAPER, 700, { align: 'center', spacing: 0.7 });
    for (let i = 0; i < 9; i++) {
      const angle = Math.PI + i * Math.PI / 8;
      const x = 540 + Math.cos(angle) * 212, y = 675 + Math.sin(angle) * 212;
      this.star(x, y, 7, i % 2 ? '#fffdf9' : '#6fa4ac', i * 0.3, 0.72);
    }
  }

  eventDetails() {
    const c = this.ctx;
    this.rounded(58, 1060, 964, 119, 15, NAVY);
    this.rounded(58, 1060, 12, 119, 6, CRIMSON);
    this.text('26', 91, 1137, 58, PAPER, 700, { spacing: -2.4 });
    this.text('DECEMBER 2026', 164, 1109, 17, '#d7e5e4', 700, { spacing: 0.7 });
    this.text('SATURDAY', 164, 1140, 14, '#a4cbd0', 500, { spacing: 1.6 });
    this.line(355, 1083, 355, 1156, '#ffffff43');
    this.text('8–11 PM PKT', 391, 1114, 28, '#fff5d7', 700, { spacing: -0.5 });
    this.text('15:00–18:00 UTC  ·  THREE HOURS', 392, 1143, 14, '#c8d8df', 500, { spacing: 0.2 });
    this.line(723, 1083, 723, 1156, '#ffffff43');
    this.text('ONLINE', 758, 1115, 22, PAPER, 700, { spacing: 1 });
    this.text('FREE  ·  INDIVIDUAL', 758, 1143, 14, '#c8d8df', 500, { spacing: 0.2 });
  }

  sponsorRail() {
    const c = this.ctx;
    this.text('POWERED BY PEOPLE WHO BACK THE NEXT FLAG', 58, 1215, 13, NAVY, 700, { spacing: 1.15 });
    this.line(58, 1231, 1022, 1231, '#0f2c4c35');
    const groups = [
      { x: 181, level: 'GOLD', image: this.images.cyberdefenders, label: ['CYBER', 'DEFENDERS'], type: 'square' },
      { x: 420, level: 'PLATINUM', image: this.images.webverse, label: ['WEBVERSE', 'LABS'], type: 'square' },
      { x: 660, level: 'PLATINUM', image: this.images.apisec, label: null, type: 'wide' },
      { x: 900, level: 'PLATINUM', image: this.images.hackinghub, label: null, type: 'wide' },
    ];
    groups.forEach((sponsor, index) => {
      if (index) this.line(300 + (index - 1) * 240, 1245, 300 + (index - 1) * 240, 1320, '#0f2c4c25');
      this.text(sponsor.level, sponsor.x, 1254, 10, index ? '#748794' : CRIMSON, 700, { align: 'center', spacing: 1.2 });
      if (sponsor.type === 'square') {
        c.drawImage(sponsor.image, sponsor.x - 91, 1266, 51, 51);
        this.text(sponsor.label[0], sponsor.x - 32, 1288, 13, NAVY, 700, { spacing: 0.1 });
        this.text(sponsor.label[1], sponsor.x - 32, 1305, 13, NAVY, 700, { spacing: 0.1 });
      } else {
        const maxW = index === 2 ? 150 : 164;
        const maxH = 55;
        const ratio = Math.min(maxW / sponsor.image.width, maxH / sponsor.image.height);
        const w = sponsor.image.width * ratio, h = sponsor.image.height * ratio;
        c.drawImage(sponsor.image, sponsor.x - w / 2, 1289 - h / 2, w, h);
      }
    });
    this.text('PESHAWAR PENTESTERS · HACK THE HOLIDAYS CTF 2026', 540, 1340, 11, '#547184', 500, { align: 'center', spacing: 0.7 });
  }

  snow(phase) {
    const c = this.ctx;
    c.save();
    for (let i = 0; i < 46; i++) {
      const seed = i * 12.9898 + 78.233;
      const baseX = ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1 * 1080;
      const baseY = ((Math.sin(seed * 1.72) * 24634.6345) % 1 + 1) % 1 * 1340;
      const drift = phase * Math.PI * 2 + i * 1.618;
      const x = baseX + Math.sin(drift) * (8 + (i % 4) * 2);
      const y = baseY + Math.cos(drift) * (15 + (i % 5) * 4);
      const radius = 1.2 + (i % 3) * 0.6;
      c.globalAlpha = 0.24 + (Math.sin(drift) + 1) * 0.17;
      c.fillStyle = i % 5 === 0 ? '#ffffff' : '#6da9b4';
      c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  nameLines(name, width, size) {
    const c = this.ctx;
    c.font = `700 ${size}px Space`;
    if (c.measureText(name).width <= width) return [name];
    const words = name.split(/\s+/);
    if (words.length < 2) return [name];
    let split = 1, best = Infinity;
    for (let i = 1; i < words.length; i++) {
      const left = c.measureText(words.slice(0, i).join(' ')).width;
      const right = c.measureText(words.slice(i).join(' ')).width;
      if (Math.max(left, right) < best) { best = Math.max(left, right); split = i; }
    }
    return [words.slice(0, split).join(' '), words.slice(split).join(' ')];
  }
}
