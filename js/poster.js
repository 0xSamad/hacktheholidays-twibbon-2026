export const SIZE = Object.freeze({ width: 1080, height: 1350, scale: 1 });
export const PHOTO = Object.freeze({ x: 81, y: 469, width: 502, height: 390, radius: 2 });
export const GIF = Object.freeze({ width: 720, height: 900, frames: 18, delay: 11 });

const asset = (file) => new URL(`../assets/${file}`, import.meta.url).href;

const NAVY = '#102a43';
const RED = '#c8102e';
const PAPER = '#fffdf9';
const WHITE = '#ffffff';
const MUTED = '#5f6f7d';
const LINE = '#e7ddd2';
const PINK = '#ffd8dc';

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

  dashed(x1, y1, x2, y2, color, width = 1, dash = [5, 7]) {
    const c = this.ctx;
    c.save(); c.setLineDash(dash);
    this.line(x1, y1, x2, y2, color, width);
    c.restore();
  }

  snowflake(x, y, radius, color, rotation = 0, alpha = 1) {
    const c = this.ctx;
    c.save();
    c.translate(x, y); c.rotate(rotation);
    c.globalAlpha = alpha;
    c.strokeStyle = color; c.lineWidth = Math.max(1, radius * 0.07); c.lineCap = 'round';
    for (let arm = 0; arm < 6; arm++) {
      c.rotate(Math.PI / 3);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(radius, 0); c.stroke();
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(radius * 0.54, 0);
        c.lineTo(radius * 0.74, side * radius * 0.18);
        c.stroke();
        c.beginPath();
        c.moveTo(radius * 0.78, 0);
        c.lineTo(radius * 0.92, side * radius * 0.12);
        c.stroke();
      }
    }
    c.restore();
  }

  giftTag(x, y, w, h, angle, label) {
    const c = this.ctx;
    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate(angle);
    const left = -w / 2, top = -h / 2;
    this.rounded(left, top, w, h, 3, WHITE);
    c.fillStyle = RED;
    c.beginPath(); c.arc(left + 30, 0, 5.5, 0, Math.PI * 2); c.fill();
    this.text(label, left + 56, 11, 31, RED, 700, { spacing: 1.2 });
    c.restore();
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
    this.header();
    this.headline();
    this.portrait();
    this.details();
    this.sponsors();
    this.snowfall(phase);
    this.ctx = previous;
  }

  background(phase) {
    const c = this.ctx;
    c.fillStyle = PAPER; c.fillRect(0, 0, SIZE.width, SIZE.height);

    // One strong seasonal mark instead of scattered decorations.
    const tilt = Math.sin(phase * Math.PI * 2) * 0.06;
    this.snowflake(928, 168, 192, WHITE, tilt, 0.09);
    this.snowflake(935, 172, 126, WHITE, -tilt * 1.4 + Math.PI / 6, 0.07);

    // Quiet printed-paper texture: a handful of fine dots, not a pattern.
    c.fillStyle = '#c8102e14';
    for (let i = 0; i < 26; i++) {
      const x = 760 + (i % 7) * 37;
      const y = 1098 + Math.floor(i / 7) * 27;
      c.beginPath(); c.arc(x, y, 1.1, 0, Math.PI * 2); c.fill();
    }

    this.snowflake(1004, 1032, 38, RED, tilt * 1.5, 0.16);
    this.snowflake(66, 1078, 25, NAVY, -tilt, 0.1);
  }

  header() {
    const c = this.ctx;
    c.fillStyle = RED; c.fillRect(0, 0, SIZE.width, 410);

    c.drawImage(this.images.organizer, 64, 46, 54, 54);
    c.strokeStyle = '#ffffff66'; c.lineWidth = 1;
    c.strokeRect(64.5, 46.5, 53, 53);

    this.text('PESHAWAR PENTESTERS', 134, 70, 13, WHITE, 700, { spacing: 0.9 });
    this.text('PRESENTS', 134, 88, 9, PINK, 700, { spacing: 2.4 });
    this.text('OFFICIAL PARTICIPANT', 1016, 67, 9, PINK, 700, { align: 'right', spacing: 1.8 });
    this.text('POSTER · 2026', 1016, 86, 11, WHITE, 700, { align: 'right', spacing: 1.6 });

    this.line(64, 118, 1016, 118, '#ffffff33', 1);
  }

  headline() {
    const c = this.ctx;
    this.text('HACK THE', 64, 218, 82, WHITE, 700, { spacing: -2.6 });
    this.text('HOLIDAYS', 64, 330, 124, WHITE, 700, { spacing: -5.2 });

    c.font = '700 124px Space, Arial, sans-serif';
    const titleWidth = c.measureText('HOLIDAYS').width;
    this.giftTag(64 + titleWidth + 42, 242, 360, 82, -0.045, 'CTF 2026');

    this.text('26 DEC 2026  ·  8–11 PM PKT  ·  ONLINE  ·  FREE', 65, 383, 12, PINK, 700,
      { spacing: 1.15 });
  }

  portrait() {
    const c = this.ctx;
    const frame = { x: PHOTO.x - 17, y: PHOTO.y - 17, width: PHOTO.width + 34, height: PHOTO.height + 34 };

    c.save(); c.shadowColor = '#102a4318'; c.shadowBlur = 22; c.shadowOffsetY = 9;
    c.fillStyle = RED; c.fillRect(frame.x, frame.y, frame.width, frame.height);
    c.restore();

    c.fillStyle = WHITE; c.fillRect(PHOTO.x - 5, PHOTO.y - 5, PHOTO.width + 10, PHOTO.height + 10);
    this.rounded(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height, PHOTO.radius, '#e9e3d8');
    c.save(); c.beginPath(); c.roundRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height, PHOTO.radius); c.clip();
    if (this.photo) {
      const crop = this.crop();
      c.fillStyle = '#e9e3d8'; c.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
      c.drawImage(this.photo, crop.x, crop.y, crop.width, crop.height);
    } else this.placeholder();
    c.restore();

    this.text('PASS HOLDER', frame.x + 2, frame.y - 10, 9, RED, 700, { spacing: 1.9 });

    const name = this.name.trim() || 'YOUR NAME';
    const lines = this.nameLines(name, 500, 45);
    const nameY = lines.length > 1 ? 922 : 940;
    const roleY = lines.length > 1 ? nameY + 86 : nameY + 40;
    lines.slice(0, 2).forEach((lineValue, index) => {
      this.fitText(lineValue, 84, nameY + index * 43, 500, 45, NAVY, 700, { spacing: -1 });
    });
    this.line(64, nameY - 42, 64, roleY + 4, RED, 4);
    this.fitText(this.title.trim() || 'HACK THE HOLIDAYS PARTICIPANT', 85, roleY, 500, 16, MUTED, 500,
      { font: 'DM' });
  }

  placeholder() {
    const c = this.ctx;
    c.fillStyle = '#fbf5ed'; c.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
    c.save(); c.strokeStyle = '#f0d8d6'; c.lineWidth = 2;
    for (let r = 105; r <= 255; r += 38) { c.beginPath(); c.arc(332, 650, r, Math.PI, Math.PI * 2); c.stroke(); }
    c.restore();
    c.fillStyle = '#102a4310'; c.beginPath(); c.arc(332, 610, 48, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(332, 742, 108, 82, 0, 0, Math.PI * 2); c.fill();
    this.text('YOUR PHOTO', 332, 558, 12, RED, 700, { align: 'center', spacing: 1.8 });
  }

  details() {
    const c = this.ctx;
    this.line(612, 452, 612, 1030, LINE, 1);
    this.text('EVENT DETAILS', 640, 476, 10, RED, 700, { spacing: 1.8 });

    this.text('26', 638, 598, 108, RED, 700, { spacing: -6 });
    this.text('DECEMBER', 786, 556, 19, NAVY, 700, { spacing: 0.5 });
    this.text('2026', 786, 582, 19, NAVY, 700, { spacing: 0.5 });
    this.text('SATURDAY', 788, 606, 10, MUTED, 700, { spacing: 1.5 });

    this.line(640, 632, 1016, 632, LINE, 1);
    this.text('8–11 PM PKT', 640, 682, 29, NAVY, 700, { spacing: -0.9 });
    this.text('15:00–18:00 UTC', 641, 704, 11, MUTED, 500, { font: 'DM', spacing: 0.3 });

    this.text('ONLINE', 640, 748, 18, NAVY, 700, { spacing: 1 });
    this.text('FREE · INDIVIDUAL · 3 HOURS', 641, 769, 10, MUTED, 700, { spacing: 0.4 });

    this.rounded(728, 798, 192, 192, 2, WHITE, '#e8c9c7', 1);
    c.imageSmoothingEnabled = false;
    c.drawImage(this.images.qr, 740, 810, 168, 168);
    c.imageSmoothingEnabled = true;
    this.text('SCAN TO REGISTER', 824, 1022, 10, RED, 700, { align: 'center', spacing: 1.4 });
    this.text('Registration link in caption', 824, 1041, 9, MUTED, 500, { align: 'center', font: 'DM' });
  }

  sponsors() {
    const c = this.ctx;
    this.dashed(64, 1082, 1016, 1082, '#e5c6c3', 1, [4, 7]);
    this.text('SUPPORTED BY', 64, 1122, 10, RED, 700, { spacing: 1.9 });
    this.line(184, 1118, 1016, 1118, LINE, 1);

    const groups = [
      { x: 183, image: this.images.cyberdefenders, label: ['CYBER', 'DEFENDERS'], type: 'square' },
      { x: 421, image: this.images.webverse, label: ['WEBVERSE', 'LABS'], type: 'square' },
      { x: 659, image: this.images.apisec, label: null, type: 'wide', width: 190 },
      { x: 897, image: this.images.hackinghub, label: null, type: 'wide', width: 204 },
    ];
    groups.forEach((sponsor, index) => {
      if (index) this.line(302 + (index - 1) * 238, 1142, 302 + (index - 1) * 238, 1284, LINE);
      if (sponsor.type === 'square') {
        c.drawImage(sponsor.image, sponsor.x - 84, 1178, 66, 66);
        this.text(sponsor.label[0], sponsor.x - 8, 1213, 12, NAVY, 700, { spacing: 0.3 });
        this.text(sponsor.label[1], sponsor.x - 8, 1232, 12, NAVY, 700, { spacing: 0.3 });
      } else {
        const maxW = sponsor.width, maxH = 68;
        const ratio = Math.min(maxW / sponsor.image.width, maxH / sponsor.image.height);
        const w = sponsor.image.width * ratio, h = sponsor.image.height * ratio;
        c.drawImage(sponsor.image, sponsor.x - w / 2, 1212 - h / 2, w, h);
      }
    });
  }

  snowfall(phase) {
    const c = this.ctx;
    c.save();
    for (let i = 0; i < 24; i++) {
      const seed = i * 12.9898 + 78.233;
      const baseX = ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1 * 1080;
      const baseY = ((Math.sin(seed * 1.72) * 24634.6345) % 1 + 1) % 1 * 1320;
      const drift = phase * Math.PI * 2 + i * 1.618;
      const x = baseX + Math.sin(drift) * (6 + (i % 4) * 2);
      const y = baseY + Math.cos(drift) * (10 + (i % 5) * 3);
      const radius = 1 + (i % 3) * 0.7;
      c.globalAlpha = 0.08 + (Math.sin(drift) + 1) * 0.06;
      c.fillStyle = i % 4 === 0 ? RED : NAVY;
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
