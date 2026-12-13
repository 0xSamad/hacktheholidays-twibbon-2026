export const SIZE = Object.freeze({ width: 1080, height: 1440, scale: 1 });
export const PHOTO = Object.freeze({ x: 118, y: 544, width: 436, height: 352, radius: 8 });
export const GIF = Object.freeze({ width: 1080, height: 1440, frames: 120, fps: 30, duration: 4 });

export const gifDelays = () => Array.from({ length: GIF.frames }, (_, frame) => {
  // GIF stores delays in hundredths of a second. 3, 3, 4 repeats to 30 fps
  // and returns to exactly 4.00 seconds at the end of the loop.
  return [3, 3, 4][frame % 3];
});

const asset = (file) => new URL(`../assets/${file}`, import.meta.url).href;

const CREAM = '#FBF6EC';
const NAVY = '#0F2C4C';
const CRIMSON = '#A92622';
const CRIMSON_DARK = '#831B18';
const GOLD = '#C8A45D';
const GOLD_LIGHT = '#E9D29B';
const WHITE = '#FFFEFA';
const MUTED = '#5C6D7A';
const ICE = '#BFD9DD';
const CYAN = '#4CC9D8';
const ORANGE = '#F4A64D';
const HAIRLINE = '#E7DAC1';

const CARD = Object.freeze({
  left: { x: 94, y: 514, width: 484, height: 510 },
  right: { x: 620, y: 514, width: 366, height: 510 },
});

const RIBBON = Object.freeze({ cx: 540, top: 352, width: 420, height: 86 });
const QR_FRAME = Object.freeze({ x: 733, y: 846, size: 140 });
const QR_IMAGE = Object.freeze({ x: 743, y: 856, size: 120 });

const TRACES = [
  [{ x: 0, y: 82 }, { x: 54, y: 82 }, { x: 88, y: 116 }, { x: 178, y: 116 }, { x: 212, y: 150 }, { x: 312, y: 150 }],
  [{ x: 0, y: 146 }, { x: 34, y: 146 }, { x: 62, y: 118 }, { x: 138, y: 118 }],
  [{ x: 1080, y: 72 }, { x: 1024, y: 72 }, { x: 990, y: 106 }, { x: 902, y: 106 }, { x: 868, y: 140 }, { x: 766, y: 140 }],
  [{ x: 1080, y: 182 }, { x: 1034, y: 182 }, { x: 1004, y: 152 }, { x: 930, y: 152 }],
  [{ x: 0, y: 684 }, { x: 40, y: 684 }, { x: 74, y: 650 }, { x: 74, y: 570 }, { x: 108, y: 536 }],
  [{ x: 1080, y: 704 }, { x: 1042, y: 704 }, { x: 1012, y: 674 }, { x: 1012, y: 604 }],
  [{ x: 0, y: 944 }, { x: 28, y: 944 }, { x: 54, y: 918 }, { x: 54, y: 858 }],
  [{ x: 1080, y: 944 }, { x: 1052, y: 944 }, { x: 1026, y: 918 }, { x: 1026, y: 858 }],
];

const ROOT_TRACES = [
  [{ x: 486, y: 1248 }, { x: 486, y: 1266 }, { x: 430, y: 1272 }, { x: 360, y: 1290 }, { x: 276, y: 1294 }],
  [{ x: 540, y: 1248 }, { x: 540, y: 1272 }, { x: 540, y: 1294 }, { x: 540, y: 1310 }],
  [{ x: 594, y: 1248 }, { x: 594, y: 1266 }, { x: 650, y: 1274 }, { x: 724, y: 1292 }, { x: 808, y: 1296 }],
  [{ x: 514, y: 1250 }, { x: 476, y: 1272 }, { x: 408, y: 1280 }, { x: 326, y: 1298 }],
  [{ x: 568, y: 1250 }, { x: 606, y: 1274 }, { x: 676, y: 1282 }, { x: 758, y: 1302 }],
];

const SERVER = Object.freeze({ x: 464, y: 1078, width: 152, height: 172 });
const SERVER_SIDES = [
  { x: 388, y: 1132, width: 76, height: 118 },
  { x: 616, y: 1132, width: 76, height: 118 },
];
const LEDS = [
  { x: 482, y: 1104, color: CYAN }, { x: 540, y: 1100, color: ORANGE }, { x: 598, y: 1104, color: CYAN },
  { x: 482, y: 1148, color: ORANGE }, { x: 540, y: 1144, color: CYAN }, { x: 598, y: 1148, color: ORANGE },
  { x: 482, y: 1192, color: CYAN }, { x: 540, y: 1188, color: ORANGE }, { x: 598, y: 1192, color: CYAN },
  { x: 482, y: 1236, color: ORANGE }, { x: 540, y: 1232, color: CYAN }, { x: 598, y: 1236, color: ORANGE },
  { x: 408, y: 1162, color: ORANGE }, { x: 432, y: 1174, color: CYAN }, { x: 450, y: 1186, color: ORANGE },
  { x: 632, y: 1162, color: CYAN }, { x: 656, y: 1174, color: ORANGE }, { x: 674, y: 1186, color: CYAN },
  { x: 408, y: 1212, color: CYAN }, { x: 432, y: 1224, color: ORANGE },
  { x: 632, y: 1212, color: ORANGE }, { x: 656, y: 1224, color: CYAN },
];

function seeded(index, salt = 0) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function roundRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function star(ctx, x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let point = 0; point < 10; point++) {
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    const length = point % 2 ? radius * 0.43 : radius;
    const px = Math.cos(angle) * length;
    const py = Math.sin(angle) * length;
    if (point) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function snowflakePath(ctx, x, y, radius, color, rotation = 0, alpha = 1, lineWidth = 1.5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, lineWidth);
  ctx.lineCap = 'round';
  for (let arm = 0; arm < 6; arm++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(radius, 0);
    ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(radius * 0.52, 0);
      ctx.lineTo(radius * 0.72, side * radius * 0.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(radius * 0.78, 0);
      ctx.lineTo(radius * 0.92, side * radius * 0.1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src.split('/').pop()}. Refresh to try again.`));
    image.src = src;
  });
}

export class Poster {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.createCanvas = options.createCanvas || ((width, height) => {
      const element = document.createElement('canvas');
      element.width = width;
      element.height = height;
      return element;
    });
    this.photo = null;
    this._name = '';
    this._zoom = 1;
    this._panX = 0.5;
    this._panY = 0.5;
    this.ready = false;
    this.dirty = true;
    this.backdrop = null;
    this.foregroundLayer = null;
  }

  get name() { return this._name; }
  set name(value) {
    const next = String(value || '');
    if (this._name !== next) { this._name = next; this.dirty = true; }
  }

  get zoom() { return this._zoom; }
  set zoom(value) {
    const next = Math.max(1, Math.min(3, Number(value) || 1));
    if (this._zoom !== next) { this._zoom = next; this.dirty = true; }
  }

  get panX() { return this._panX; }
  set panX(value) {
    const next = Math.max(0, Math.min(1, Number(value)));
    if (this._panX !== next) { this._panX = next; this.dirty = true; }
  }

  get panY() { return this._panY; }
  set panY(value) {
    const next = Math.max(0, Math.min(1, Number(value)));
    if (this._panY !== next) { this._panY = next; this.dirty = true; }
  }

  async init() {
    const [, , , organizer, cyberdefenders, webverse, apisec, hackinghub, qr] = await Promise.all([
      document.fonts.load('700 80px Space'),
      document.fonts.load('400 24px DM'),
      document.fonts.load('700 24px DM'),
      loadImage(asset('organizer.png')),
      loadImage(asset('cyberdefenders.png')),
      loadImage(asset('webverse-labs.png')),
      loadImage(asset('apisec-university.png')),
      loadImage(asset('hacking-hub.png')),
      loadImage(asset('registration-qr.png')),
    ]);
    this.images = { organizer, cyberdefenders, webverse, apisec, hackinghub, qr };
    this.snowflakes = Array.from({ length: 34 }, (_, index) => ({
      x: seeded(index, 1) * 1080,
      y: seeded(index, 2) * 360,
      size: 0.9 + seeded(index, 3) * 2.8,
      drift: 5 + seeded(index, 4) * 24,
      speed: 1,
      depth: seeded(index, 6),
      tone: index % 7,
      phase: seeded(index, 7) * Math.PI * 2,
    }));
    this.ready = true;
    this.dirty = true;
    this.draw(0);
  }

  text(value, x, y, size, color = NAVY, weight = 700, options = {}) {
    const c = this.ctx;
    c.font = `${options.italic ? 'italic ' : ''}${weight} ${size}px ${options.font || 'Space'}, Arial, sans-serif`;
    c.fillStyle = color;
    c.textAlign = options.align || 'left';
    c.textBaseline = 'alphabetic';
    if ('letterSpacing' in c) c.letterSpacing = `${options.spacing || 0}px`;
    c.fillText(value, x, y);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
  }

  fitText(value, x, y, maxWidth, size, color, weight = 700, options = {}) {
    const c = this.ctx;
    let fitted = size;
    const font = options.font || 'Space';
    const spacing = options.spacing || 0;
    c.font = `${weight} ${fitted}px ${font}, Arial, sans-serif`;
    if ('letterSpacing' in c) c.letterSpacing = `${spacing}px`;
    while (c.measureText(value).width > maxWidth && fitted > 15) {
      fitted -= 1;
      c.font = `${weight} ${fitted}px ${font}, Arial, sans-serif`;
    }
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    this.text(value, x, y, fitted, color, weight, options);
    return fitted;
  }

  rounded(x, y, width, height, radius, fill, stroke, lineWidth = 1) {
    const c = this.ctx;
    roundRectPath(c, x, y, width, height, radius);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lineWidth; c.stroke(); c.lineWidth = 1; }
  }

  line(x1, y1, x2, y2, color, lineWidth = 1, dash = null) {
    const c = this.ctx;
    c.save();
    if (dash) c.setLineDash(dash);
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = lineWidth;
    c.stroke();
    c.restore();
  }

  polyline(points, color, lineWidth = 2, alpha = 1) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = lineWidth;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.beginPath();
    points.forEach((point, index) => {
      if (index) c.lineTo(point.x, point.y); else c.moveTo(point.x, point.y);
    });
    c.stroke();
    c.restore();
  }

  crop() {
    if (!this.photo) return null;
    const scale = Math.max(PHOTO.width / this.photo.width, PHOTO.height / this.photo.height) * this.zoom;
    const width = this.photo.width * scale;
    const height = this.photo.height * scale;
    return {
      width,
      height,
      overflowX: width - PHOTO.width,
      overflowY: height - PHOTO.height,
      x: PHOTO.x - (width - PHOTO.width) * this.panX,
      y: PHOTO.y - (height - PHOTO.height) * this.panY,
    };
  }

  setPhoto(photo) {
    this.photo = photo;
    this.reset();
  }

  reset() {
    this._zoom = 1;
    this._panX = 0.5;
    this._panY = 0.5;
    this.dirty = true;
    this.draw();
  }

  draw(phase = 0, scale = SIZE.scale, context = this.ctx) {
    if (!this.ready) return;
    if (this.dirty) this.buildLayers();
    const previous = this.ctx;
    const c = context;
    this.ctx = c;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, SIZE.width, SIZE.height);
    c.drawImage(this.backdrop, 0, 0);
    this.circuitPulses(phase);
    this.snowfall(phase, false);
    c.drawImage(this.foregroundLayer, 0, 0);
    this.snowfall(phase, true);
    this.circuitPulses(phase, true);
    this.flag(phase);
    this.leds(phase);
    this.goldShimmer(phase);
    this.qrBrackets(phase);
    this.ctx = previous;
  }

  buildLayers() {
    if (!this.backdrop) {
      this.backdrop = this.createCanvas(SIZE.width, SIZE.height);
      this.foregroundLayer = this.createCanvas(SIZE.width, SIZE.height);
    }
    const previous = this.ctx;
    const backdrop = this.backdrop.getContext('2d');
    backdrop.setTransform(1, 0, 0, 1, 0, 0);
    backdrop.clearRect(0, 0, SIZE.width, SIZE.height);
    this.ctx = backdrop;
    this.background();

    const foreground = this.foregroundLayer.getContext('2d');
    foreground.setTransform(1, 0, 0, 1, 0, 0);
    foreground.clearRect(0, 0, SIZE.width, SIZE.height);
    this.ctx = foreground;
    this.foreground();
    this.ctx = previous;
    this.dirty = false;
  }

  background() {
    const c = this.ctx;
    c.fillStyle = CREAM;
    c.fillRect(0, 0, SIZE.width, SIZE.height);

    const glow = c.createLinearGradient(0, 880, 0, 1310);
    glow.addColorStop(0, 'rgba(208, 231, 233, 0)');
    glow.addColorStop(0.5, 'rgba(199, 224, 227, 0.16)');
    glow.addColorStop(0.82, 'rgba(214, 235, 235, 0.34)');
    glow.addColorStop(1, 'rgba(251, 246, 236, 0)');
    c.fillStyle = glow;
    c.fillRect(0, 880, SIZE.width, 430);

    // Fine printed-paper grain, deterministic and still.
    for (let i = 0; i < 780; i++) {
      const x = seeded(i, 11) * SIZE.width;
      const y = seeded(i, 12) * SIZE.height;
      c.globalAlpha = 0.018 + seeded(i, 13) * 0.025;
      c.fillStyle = i % 4 ? NAVY : GOLD;
      c.fillRect(x, y, 1.2, 1.2);
    }
    c.globalAlpha = 1;

    // Restrained PCB traces in the corners and along the side margins.
    TRACES.forEach((trace, index) => {
      this.polyline(trace, index < 4 ? GOLD : '#A9BEC1', index < 4 ? 1.6 : 1.2, index < 4 ? 0.32 : 0.34);
      trace.filter((_, point) => point === 0 || point === trace.length - 1).forEach((point) => {
        c.beginPath();
        c.arc(point.x, point.y, 3, 0, Math.PI * 2);
        c.strokeStyle = index < 4 ? GOLD : '#A9BEC1';
        c.lineWidth = 1.2;
        c.globalAlpha = 0.38;
        c.stroke();
        c.globalAlpha = 1;
      });
    });

    snowflakePath(c, 86, 252, 31, GOLD, 0.3, 0.2, 1.2);
    snowflakePath(c, 1000, 298, 40, GOLD, -0.2, 0.17, 1.2);
    snowflakePath(c, 76, 978, 22, '#A9BEC1', 0.5, 0.18, 1);
    snowflakePath(c, 1014, 1018, 26, '#A9BEC1', -0.3, 0.16, 1);
  }

  foreground() {
    this.winterScene();
    this.sceneFade();
    this.header();
    this.headline();
    this.cards();
    this.sponsors();
    this.footer();
  }

  sceneFade() {
    const c = this.ctx;
    const fade = c.createLinearGradient(0, 1258, 0, 1336);
    fade.addColorStop(0, 'rgba(251, 246, 236, 0)');
    fade.addColorStop(0.72, 'rgba(251, 246, 236, 0.8)');
    fade.addColorStop(1, CREAM);
    c.fillStyle = fade;
    c.fillRect(0, 1258, SIZE.width, 202);
  }

  header() {
    const c = this.ctx;
    c.save();
    c.shadowColor = '#6E5A3C24';
    c.shadowBlur = 18;
    c.shadowOffsetY = 6;
    this.rounded(96, 62, 154, 154, 8, WHITE, GOLD, 2.2);
    c.restore();
    c.drawImage(this.images.organizer, 112, 78, 122, 122);

    this.text('PESHAWAR', 280, 128, 39, NAVY, 700, { spacing: 0.2 });
    this.text('PENTESTERS', 280, 170, 39, NAVY, 700, { spacing: 0.2 });
    this.text('PRESENTS', 281, 202, 20, NAVY, 700, { spacing: 2.4 });

    const badge = { x: 742, y: 64, width: 250, height: 92 };
    c.save();
    c.shadowColor = '#102A4324';
    c.shadowBlur = 16;
    c.shadowOffsetY = 5;
    this.rounded(badge.x, badge.y, badge.width, badge.height, 18, CRIMSON, GOLD, 3);
    c.restore();
    this.rounded(badge.x + 6, badge.y + 6, badge.width - 12, badge.height - 12, 13, null, GOLD_LIGHT, 1.2);
    star(c, badge.x + 30, badge.y + 36, 10, GOLD_LIGHT);
    star(c, badge.x + badge.width - 30, badge.y + 36, 10, GOLD_LIGHT);
    this.text('OFFICIAL', badge.x + badge.width / 2, badge.y + 35, 21, WHITE, 700,
      { align: 'center', spacing: 2.4 });
    this.text('PARTICIPANT • 2026', badge.x + badge.width / 2, badge.y + 67, 15, WHITE, 700,
      { align: 'center', spacing: 1.4 });
  }

  headline() {
    this.fitText('HACK THE HOLIDAYS', 540, 317, 958, 94, NAVY, 700,
      { align: 'center', spacing: -3.1 });

    const left = RIBBON.cx - RIBBON.width / 2;
    const right = RIBBON.cx + RIBBON.width / 2;
    const top = RIBBON.top;
    const height = RIBBON.height;
    const c = this.ctx;

    // Swallowtail side flags.
    for (const side of [-1, 1]) {
      const edge = side < 0 ? left : right;
      const outer = edge + side * 72;
      const notch = outer - side * 23;
      c.save();
      c.beginPath();
      c.moveTo(edge, top + 8);
      c.lineTo(outer, top + 8);
      c.lineTo(notch, top + height / 2);
      c.lineTo(outer, top + height - 8);
      c.lineTo(edge, top + height - 8);
      c.closePath();
      c.fillStyle = CRIMSON_DARK;
      c.fill();
      c.strokeStyle = GOLD;
      c.lineWidth = 2.2;
      c.stroke();
      c.restore();
    }

    c.save();
    c.shadowColor = '#5F15152D';
    c.shadowBlur = 18;
    c.shadowOffsetY = 7;
    this.rounded(left, top, RIBBON.width, height, 2, CRIMSON, GOLD, 2.6);
    c.restore();
    c.save();
    c.globalAlpha = 0.55;
    this.rounded(left + 5, top + 5, RIBBON.width - 10, height - 10, 1, null, GOLD_LIGHT, 1);
    c.restore();

    // Small printed stars on the ribbon.
    for (const [x, y, size] of [[left + 38, top + 24, 4], [left + 62, top + 60, 3], [right - 38, top + 24, 4], [right - 62, top + 60, 3]]) {
      star(c, x, y, size, '#F4DFB9');
    }
    this.text('CTF 2026', RIBBON.cx, top + 59, 54, WHITE, 700, { align: 'center', spacing: 2.2 });
  }

  cards() {
    const c = this.ctx;
    for (const card of [CARD.left, CARD.right]) {
      c.save();
      c.shadowColor = '#1A2E4224';
      c.shadowBlur = 22;
      c.shadowOffsetY = 10;
      this.rounded(card.x, card.y, card.width, card.height, 20, WHITE, GOLD, 2.2);
      c.restore();
      this.rounded(card.x + 6, card.y + 6, card.width - 12, card.height - 12, 15, null, '#E9DCC4', 1);
    }

    this.participantCard();
    this.detailsCard();
  }

  participantCard() {
    const c = this.ctx;
    const card = CARD.left;
    const cx = card.x + card.width / 2;

    c.save();
    c.shadowColor = '#5A1A1A24';
    c.shadowBlur = 12;
    c.shadowOffsetY = 5;
    this.rounded(PHOTO.x - 9, PHOTO.y - 9, PHOTO.width + 18, PHOTO.height + 18, 10, CRIMSON, GOLD, 2);
    c.restore();
    this.rounded(PHOTO.x - 4, PHOTO.y - 4, PHOTO.width + 8, PHOTO.height + 8, 8, WHITE, null);

    c.save();
    roundRectPath(c, PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height, PHOTO.radius);
    c.clip();
    if (this.photo) {
      const crop = this.crop();
      c.fillStyle = '#D9D2C4';
      c.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(this.photo, crop.x, crop.y, crop.width, crop.height);
    } else {
      this.placeholder();
    }
    c.restore();

    // Small gold corner details on the photo frame.
    for (const [x, y, sx, sy] of [
      [PHOTO.x - 7, PHOTO.y - 7, 1, 1], [PHOTO.x + PHOTO.width + 7, PHOTO.y - 7, -1, 1],
      [PHOTO.x - 7, PHOTO.y + PHOTO.height + 7, 1, -1],
      [PHOTO.x + PHOTO.width + 7, PHOTO.y + PHOTO.height + 7, -1, -1],
    ]) {
      c.beginPath();
      c.moveTo(x + sx * 19, y);
      c.lineTo(x, y);
      c.lineTo(x, y + sy * 19);
      c.strokeStyle = GOLD_LIGHT;
      c.lineWidth = 2.2;
      c.stroke();
    }

    const name = this.name.trim() || 'YOUR NAME';
    this.fitText(name.toUpperCase(), cx, 944, PHOTO.width - 8, 48, NAVY, 700,
      { align: 'center', spacing: -1.2 });

    const badgeText = 'HACK THE HOLIDAYS PARTICIPANT';
    c.font = '700 13px Space, Arial, sans-serif';
    if ('letterSpacing' in c) c.letterSpacing = '0.9px';
    const badgeWidth = Math.min(card.width - 36, c.measureText(badgeText).width + 44);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    const badgeX = cx - badgeWidth / 2;
    this.rounded(badgeX, 967, badgeWidth, 36, 18, CRIMSON, null);
    this.text(badgeText, cx, 991, 13, WHITE, 700, { align: 'center', spacing: 0.9 });
  }

  placeholder() {
    const c = this.ctx;
    const gradient = c.createLinearGradient(PHOTO.x, PHOTO.y, PHOTO.x + PHOTO.width, PHOTO.y + PHOTO.height);
    gradient.addColorStop(0, '#E9E2D5');
    gradient.addColorStop(1, '#F6F0E5');
    c.fillStyle = gradient;
    c.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
    c.save();
    c.strokeStyle = '#D9C9AA';
    c.lineWidth = 1.5;
    for (let radius = 84; radius <= 240; radius += 34) {
      c.beginPath();
      c.arc(336, 720, radius, Math.PI, Math.PI * 2);
      c.stroke();
    }
    c.restore();
    c.fillStyle = '#0F2C4C16';
    c.beginPath();
    c.arc(336, 676, 52, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(336, 812, 112, 86, 0, 0, Math.PI * 2);
    c.fill();
    this.text('YOUR PHOTO', 336, 610, 13, CRIMSON, 700, { align: 'center', spacing: 1.9 });
  }

  detailsCard() {
    const c = this.ctx;
    const card = CARD.right;

    c.save();
    c.beginPath();
    c.rect(card.x + 12, card.y, card.width - 24, 62);
    c.clip();
    const headerGradient = c.createLinearGradient(0, card.y, 0, card.y + 62);
    headerGradient.addColorStop(0, '#FFF8EA');
    headerGradient.addColorStop(1, '#F6ECD9');
    c.fillStyle = headerGradient;
    c.fillRect(card.x + 12, card.y, card.width - 24, 62);
    c.restore();
    this.line(card.x + 14, card.y + 62, card.x + card.width - 14, card.y + 62, GOLD, 1.4);
    this.text('EVENT DETAILS', card.x + card.width / 2, 555, 21, CRIMSON, 700,
      { align: 'center', spacing: 2.2 });

    this.text('26', card.x + 24, 684, 98, CRIMSON, 700, { spacing: -5 });
    this.text('DEC 2026', card.x + 137, 640, 31, NAVY, 700, { spacing: 0.1 });
    this.text('SATURDAY', card.x + 139, 672, 17, NAVY, 700, { spacing: 1.5 });
    this.line(card.x + 24, 702, card.x + card.width - 24, 702, HAIRLINE, 1.2);

    this.text('8:00 – 11:00 PM PKT', card.x + 24, 740, 25, NAVY, 700, { spacing: -0.4 });
    this.text('15:00 – 18:00 UTC', card.x + 24, 774, 25, NAVY, 700, { spacing: -0.4 });
    this.text('100% ONLINE • FREE ENTRY', card.x + 24, 805, 15, NAVY, 700, { spacing: 0.2 });
    this.text('INDIVIDUAL • 3 HOURS', card.x + 24, 827, 15, NAVY, 700, { spacing: 0.2 });

    c.save();
    c.shadowColor = '#6E5A3C22';
    c.shadowBlur = 12;
    c.shadowOffsetY = 4;
    this.rounded(QR_FRAME.x, QR_FRAME.y, QR_FRAME.size, QR_FRAME.size, 2, WHITE, GOLD, 2.4);
    c.restore();
    this.rounded(QR_FRAME.x + 6, QR_FRAME.y + 6, QR_FRAME.size - 12, QR_FRAME.size - 12, 1, null, '#E8D8B8', 1);
    c.imageSmoothingEnabled = false;
    c.drawImage(this.images.qr, QR_IMAGE.x, QR_IMAGE.y, QR_IMAGE.size, QR_IMAGE.size);
    c.imageSmoothingEnabled = true;
    this.text('SCAN TO REGISTER', card.x + card.width / 2, 1014, 16, CRIMSON, 700,
      { align: 'center', spacing: 1.4 });
  }

  winterScene() {
    const c = this.ctx;
    const top = 1004;

    const sky = c.createLinearGradient(0, top, 0, 1300);
    sky.addColorStop(0, '#EAF4F2');
    sky.addColorStop(0.45, '#D4E7E9');
    sky.addColorStop(0.75, '#BFDDE2');
    sky.addColorStop(1, '#F4FAF8');
    c.fillStyle = sky;
    c.fillRect(0, top, SIZE.width, 1300 - top);

    const halo = c.createRadialGradient(540, 1166, 16, 540, 1166, 310);
    halo.addColorStop(0, 'rgba(98, 225, 230, 0.25)');
    halo.addColorStop(0.42, 'rgba(128, 220, 226, 0.08)');
    halo.addColorStop(1, 'rgba(128, 220, 226, 0)');
    c.fillStyle = halo;
    c.fillRect(180, 1014, 720, 300);

    // Far range: pale, hazy, and snow-capped.
    const farPoints = [
      [0, 1154], [88, 1084], [174, 1150], [280, 1068], [380, 1148],
      [490, 1090], [600, 1162], [714, 1074], [826, 1148], [946, 1078], [1080, 1150],
    ];
    const far = c.createLinearGradient(0, 1060, 0, 1190);
    far.addColorStop(0, '#C6DCE2');
    far.addColorStop(1, '#91B3C1');
    c.beginPath();
    farPoints.forEach(([x, y], index) => { if (index) c.lineTo(x, y); else c.moveTo(x, y); });
    c.lineTo(1080, 1300);
    c.lineTo(0, 1300);
    c.closePath();
    c.fillStyle = far;
    c.fill();
    this.mountainShade([[88, 1084, 62], [280, 1068, 78], [490, 1090, 58], [714, 1074, 82], [946, 1078, 60]], '#6F98AC', 0.24);
    this.mountainSnow([[88, 1084, 62], [280, 1068, 78], [490, 1090, 58], [714, 1074, 82], [946, 1078, 60]], '#EFF8F6', '#AFCAD4');

    // A soft band of valley mist.
    const mist = c.createLinearGradient(0, 1120, 0, 1190);
    mist.addColorStop(0, 'rgba(244, 251, 249, 0)');
    mist.addColorStop(0.55, 'rgba(244, 251, 249, 0.58)');
    mist.addColorStop(1, 'rgba(244, 251, 249, 0)');
    c.fillStyle = mist;
    c.fillRect(0, 1120, SIZE.width, 70);

    // Near range, cooler and deeper.
    const nearPoints = [
      [0, 1216], [146, 1136], [258, 1212], [386, 1148], [500, 1218],
      [618, 1154], [754, 1220], [892, 1148], [1008, 1208], [1080, 1170],
    ];
    const near = c.createLinearGradient(0, 1128, 0, 1238);
    near.addColorStop(0, '#A4C3CF');
    near.addColorStop(1, '#7098AB');
    c.beginPath();
    nearPoints.forEach(([x, y], index) => { if (index) c.lineTo(x, y); else c.moveTo(x, y); });
    c.lineTo(1080, 1300);
    c.lineTo(0, 1300);
    c.closePath();
    c.fillStyle = near;
    c.fill();
    this.mountainShade([[146, 1136, 70], [386, 1148, 64], [618, 1154, 80], [892, 1148, 66]], '#476F88', 0.25);
    this.mountainSnow([[146, 1136, 70], [386, 1148, 64], [618, 1154, 80], [892, 1148, 66]], '#E9F4F4', '#82A5B5');

    // Snowfield with soft blue banks.
    const field = c.createLinearGradient(0, 1198, 0, 1310);
    field.addColorStop(0, '#FBFDFB');
    field.addColorStop(0.58, '#EEF8F6');
    field.addColorStop(1, '#D7EAEC');
    c.beginPath();
    c.moveTo(0, 1222);
    c.bezierCurveTo(150, 1198, 320, 1230, 540, 1216);
    c.bezierCurveTo(750, 1202, 920, 1226, 1080, 1198);
    c.lineTo(1080, 1312);
    c.lineTo(0, 1312);
    c.closePath();
    c.fillStyle = field;
    c.fill();

    c.save();
    c.globalAlpha = 0.48;
    c.fillStyle = '#B7D5DB';
    c.beginPath();
    c.ellipse(240, 1278, 250, 22, -0.04, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(870, 1274, 250, 20, 0.04, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Background pines, then the hero pines.
    this.pine(52, 1268, 126, '#2A6378', '#E8F4F2', true);
    this.pine(1018, 1264, 118, '#2A6378', '#E8F4F2', true);
    this.pine(106, 1278, 198, '#163F60', '#F3FAF7');
    this.pine(184, 1292, 236, '#0F3354', '#F8FCFA');
    this.pine(258, 1274, 150, '#2B7782', '#EAF7F4');
    this.pine(826, 1272, 158, '#2B7782', '#EAF7F4');
    this.pine(918, 1292, 240, '#0F3354', '#F8FCFA');
    this.pine(992, 1276, 190, '#163F60', '#F3FAF7');

    ROOT_TRACES.forEach((trace) => this.polyline(trace, '#2BB7C2', 8, 0.9));
    ROOT_TRACES.forEach((trace) => this.polyline(trace, '#8BE7EA', 2.2, 0.8));
    ROOT_TRACES.forEach((trace) => {
      const end = trace[trace.length - 1];
      c.beginPath();
      c.arc(end.x, end.y, 5, 0, Math.PI * 2);
      c.strokeStyle = '#35BCC7';
      c.lineWidth = 2;
      c.stroke();
    });

    this.serverRack(SERVER.x, SERVER.y, SERVER.width, SERVER.height, true);
    SERVER_SIDES.forEach((rack) => this.serverRack(rack.x, rack.y, rack.width, rack.height, false));

    // Snow caps over the rack.
    c.save();
    c.fillStyle = '#FCFEFC';
    c.beginPath();
    c.moveTo(SERVER.x - 4, 1087);
    c.bezierCurveTo(SERVER.x + 18, 1068, SERVER.x + 54, 1069, SERVER.x + 76, 1079);
    c.bezierCurveTo(SERVER.x + 104, 1067, SERVER.x + 138, 1070, SERVER.x + SERVER.width + 4, 1088);
    c.bezierCurveTo(SERVER.x + 126, 1097, SERVER.x + 102, 1092, SERVER.x + 86, 1085);
    c.bezierCurveTo(SERVER.x + 58, 1095, SERVER.x + 32, 1094, SERVER.x + 14, 1086);
    c.bezierCurveTo(SERVER.x + 4, 1093, SERVER.x - 2, 1092, SERVER.x - 4, 1087);
    c.fill();
    for (const rack of SERVER_SIDES) {
      c.beginPath();
      c.moveTo(rack.x - 4, rack.y + 8);
      c.bezierCurveTo(rack.x + 8, rack.y - 3, rack.x + 28, rack.y - 2, rack.x + 40, rack.y + 5);
      c.bezierCurveTo(rack.x + 54, rack.y - 3, rack.x + 72, rack.y, rack.x + rack.width + 3, rack.y + 9);
      c.bezierCurveTo(rack.x + 54, rack.y + 17, rack.x + 28, rack.y + 16, rack.x + 8, rack.y + 10);
      c.bezierCurveTo(rack.x + 1, rack.y + 14, rack.x - 2, rack.y + 13, rack.x - 4, rack.y + 8);
      c.fill();
    }
    c.beginPath();
    c.moveTo(0, 1286);
    c.bezierCurveTo(78, 1262, 188, 1268, 272, 1292);
    c.bezierCurveTo(190, 1310, 80, 1310, 0, 1286);
    c.fill();
    c.beginPath();
    c.moveTo(756, 1290);
    c.bezierCurveTo(848, 1260, 974, 1268, 1080, 1290);
    c.bezierCurveTo(972, 1312, 858, 1312, 756, 1290);
    c.fill();
    c.restore();

    // Antenna mast and a small gold beacon.
    this.line(540, 1022, 540, 1078, '#123A5B', 8);
    this.line(536.5, 1024, 536.5, 1076, '#5F8FA6', 2.2);
    c.beginPath();
    c.arc(540, 1022, 5.5, 0, Math.PI * 2);
    c.fillStyle = GOLD;
    c.fill();
  }

  mountainShade(peaks, color, alpha) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = color;
    for (const [x, y, size] of peaks) {
      c.beginPath();
      c.moveTo(x, y - size * 0.08);
      c.lineTo(x + size * 0.92, y + size * 0.48);
      c.lineTo(x + size * 0.34, y + size * 0.34);
      c.lineTo(x + size * 0.12, y + size * 0.44);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  mountainSnow(peaks, color, shadow) {
    const c = this.ctx;
    c.save();
    for (const [x, y, size] of peaks) {
      c.beginPath();
      c.moveTo(x - size, y + size * 0.56);
      c.lineTo(x, y - size * 0.14);
      c.lineTo(x + size, y + size * 0.5);
      c.lineTo(x + size * 0.42, y + size * 0.34);
      c.lineTo(x + size * 0.16, y + size * 0.47);
      c.lineTo(x - size * 0.12, y + size * 0.35);
      c.lineTo(x - size * 0.44, y + size * 0.52);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      c.beginPath();
      c.moveTo(x - size * 0.45, y + size * 0.53);
      c.lineTo(x - size * 0.12, y + size * 0.36);
      c.lineTo(x + size * 0.16, y + size * 0.48);
      c.lineTo(x + size * 0.02, y + size * 0.57);
      c.lineTo(x - size * 0.24, y + size * 0.58);
      c.closePath();
      c.fillStyle = shadow;
      c.globalAlpha = 0.42;
      c.fill();
    }
    c.restore();
  }

  pine(x, baseY, height, color, snowColor, background = false) {
    const c = this.ctx;
    const width = height * 0.54;
    c.save();
    c.globalAlpha = background ? 0.58 : 1;
    c.fillStyle = 'rgba(27, 58, 79, 0.24)';
    c.beginPath();
    c.ellipse(x + 10, baseY + 3, width * 0.5, 8, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#5A4838';
    c.fillRect(x - 5, baseY - height * 0.16, 10, height * 0.16);

    const tiers = [
      { top: 1, bottom: 0.58, width: 0.54 },
      { top: 0.82, bottom: 0.3, width: 0.78 },
      { top: 0.61, bottom: 0.02, width: 1 },
    ];
    for (let layer = 0; layer < tiers.length; layer++) {
      const tier = tiers[layer];
      const layerTop = baseY - height * tier.top;
      const layerBottom = baseY - height * tier.bottom;
      const layerWidth = width * tier.width;
      const gradient = c.createLinearGradient(x, layerTop, x, layerBottom);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, layer > 0 ? '#071A2D' : '#0C243C');
      c.beginPath();
      c.moveTo(x, layerTop);
      c.lineTo(x - layerWidth * 0.52, layerBottom);
      c.quadraticCurveTo(x - layerWidth * 0.2, layerBottom - 8, x - layerWidth * 0.05, layerBottom - 2);
      c.quadraticCurveTo(x + layerWidth * 0.14, layerBottom - 7, x + layerWidth * 0.52, layerBottom);
      c.closePath();
      c.fillStyle = gradient;
      c.fill();

      // A narrow ribbon of snow along both upper slopes.
      const snowDepth = Math.max(4, layerWidth * 0.04);
      c.beginPath();
      c.moveTo(x - layerWidth * 0.52, layerBottom - 1);
      c.lineTo(x, layerTop + 1);
      c.lineTo(x + layerWidth * 0.52, layerBottom - 1);
      c.lineTo(x + layerWidth * 0.52, layerBottom - 1 - snowDepth);
      c.lineTo(x, layerTop + 1 + snowDepth);
      c.lineTo(x - layerWidth * 0.52, layerBottom - 1 - snowDepth);
      c.closePath();
      c.fillStyle = snowColor;
      c.globalAlpha = background ? 0.42 : 0.76;
      c.fill();
      c.globalAlpha = background ? 0.58 : 1;

      // Snow clumps catch the light at the branch tips.
      for (const side of [-1, 1]) {
        const tipX = x + side * layerWidth * 0.36;
        const tipY = layerBottom - snowDepth - layerWidth * 0.08;
        c.beginPath();
        c.ellipse(tipX, tipY, layerWidth * 0.1, Math.max(2, layerWidth * 0.026),
          side * -0.15, 0, Math.PI * 2);
        c.fillStyle = snowColor;
        c.globalAlpha = background ? 0.38 : 0.74;
        c.fill();
      }
      c.globalAlpha = background ? 0.58 : 1;

      // A few dark branch strokes keep the silhouette from feeling flat.
      c.beginPath();
      c.moveTo(x - layerWidth * 0.33, layerBottom - 6);
      c.lineTo(x - layerWidth * 0.13, layerBottom - 12);
      c.moveTo(x + layerWidth * 0.33, layerBottom - 6);
      c.lineTo(x + layerWidth * 0.13, layerBottom - 12);
      c.strokeStyle = '#061828';
      c.globalAlpha = background ? 0.15 : 0.28;
      c.lineWidth = 1.2;
      c.stroke();
      c.globalAlpha = background ? 0.58 : 1;
    }
    c.restore();
  }

  serverRack(x, y, width, height, central) {
    const c = this.ctx;
    c.save();
    const body = c.createLinearGradient(x, y, x + width, y + height);
    body.addColorStop(0, '#1A4468');
    body.addColorStop(0.48, '#0E2C4B');
    body.addColorStop(1, '#071C31');
    c.shadowColor = '#45C7D466';
    c.shadowBlur = central ? 22 : 12;
    this.rounded(x, y, width, height, 8, body, '#2A5B7A', 1.5);
    c.restore();

    this.rounded(x + 3, y + 3, width - 6, height - 6, 6, null, '#0A1D30', 1);

    const rows = central ? 4 : 3;
    const top = y + 10;
    const rowHeight = (height - 17) / rows;
    for (let row = 0; row < rows; row++) {
      const rowY = top + row * rowHeight;
      this.rounded(x + 8, rowY, width - 16, rowHeight - 5, 2, '#0A233B', '#28536E', 0.9);

      // Drive-bay vents on the left, port wells on the right.
      for (let vent = 0; vent < (central ? 5 : 3); vent++) {
        const ventX = x + 15 + vent * 8;
        this.line(ventX, rowY + 8, ventX, rowY + rowHeight - 13, '#315A75', 1.5);
      }

      c.beginPath();
      c.moveTo(x + 9, rowY + rowHeight - 9);
      c.lineTo(x + width - 9, rowY + rowHeight - 9);
      c.strokeStyle = '#1D7E9F';
      c.lineWidth = 1;
      c.globalAlpha = 0.8;
      c.stroke();
      c.globalAlpha = 1;

      // Tiny screws.
      for (const screwX of [x + 13, x + width - 13]) {
        c.beginPath();
        c.arc(screwX, rowY + 7, 1.5, 0, Math.PI * 2);
        c.fillStyle = '#66899D';
        c.fill();
      }
    }

    // Static port wells; LEDs are drawn each frame.
    LEDS.filter((led) => led.x >= x && led.x <= x + width && led.y >= y && led.y <= y + height).forEach((led) => {
      c.beginPath();
      c.arc(led.x, led.y, 7.5, 0, Math.PI * 2);
      c.fillStyle = '#061727';
      c.fill();
      c.strokeStyle = '#3B6A82';
      c.lineWidth = 1.1;
      c.stroke();
    });

    // Feet and a shallow snow drift against the rack.
    c.save();
    c.fillStyle = '#F9FDFB';
    c.beginPath();
    c.moveTo(x - 5, y + height - 2);
    c.bezierCurveTo(x + width * 0.15, y + height + 8, x + width * 0.36, y + height + 7,
      x + width * 0.48, y + height + 2);
    c.bezierCurveTo(x + width * 0.7, y + height + 9, x + width - 4, y + height + 7,
      x + width + 5, y + height - 1);
    c.bezierCurveTo(x + width * 0.68, y + height + 17, x + width * 0.25, y + height + 17, x - 5, y + height - 2);
    c.fill();
    c.restore();
  }

  sponsors() {
    const c = this.ctx;
    const bar = { x: 94, y: 1262, width: 892, height: 126 };
    c.save();
    c.shadowColor = '#74603E24';
    c.shadowBlur = 16;
    c.shadowOffsetY = 6;
    this.rounded(bar.x, bar.y, bar.width, bar.height, 17, '#FFFDF7', GOLD, 2);
    c.restore();
    this.rounded(bar.x + 6, bar.y + 6, bar.width - 12, bar.height - 12, 12, null, '#EDDFC3', 1);

    c.font = '700 17px Space, Arial, sans-serif';
    if ('letterSpacing' in c) c.letterSpacing = '2.4px';
    const headerWidth = c.measureText('SUPPORTED BY').width;
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    this.text('SUPPORTED BY', 540, 1293, 17, CRIMSON, 700, { align: 'center', spacing: 2.4 });
    this.line(bar.x + 132, 1287, 540 - headerWidth / 2 - 20, 1287, GOLD, 1.1);
    this.line(540 + headerWidth / 2 + 20, 1287, bar.x + bar.width - 132, 1287, GOLD, 1.1);

    const y = 1340;
    this.sponsorLockup(this.images.cyberdefenders, ['CYBER', 'DEFENDERS'], 238, y, 50);
    this.sponsorLockup(this.images.webverse, ['WEBVERSE', 'LABS'], 442, y, 50);
    this.imageContain(this.images.apisec, 650, y, 154, 62);
    this.imageContain(this.images.hackinghub, 865, y, 174, 44);
  }

  sponsorLockup(image, label, cx, cy, size) {
    const c = this.ctx;
    c.drawImage(image, cx - (size + 64) / 2, cy - size / 2, size, size);
    this.text(label[0], cx - (size + 64) / 2 + size + 10, cy - 2, 15, NAVY, 700, { spacing: 0.2 });
    this.text(label[1], cx - (size + 64) / 2 + size + 10, cy + 17, 15, NAVY, 700, { spacing: 0.2 });
  }

  imageContain(image, cx, cy, maxWidth, maxHeight) {
    const ratio = Math.min(maxWidth / image.width, maxHeight / image.height);
    const width = image.width * ratio;
    const height = image.height * ratio;
    this.ctx.drawImage(image, cx - width / 2, cy - height / 2, width, height);
  }

  footer() {
    this.text('PESHAWAR PENTESTERS • HACK THE HOLIDAYS CTF 2026', 540, 1412, 15, NAVY, 700,
      { align: 'center', spacing: 1.4 });
  }

  circuitPulses(phase, roots = false) {
    const c = this.ctx;
    const traces = roots ? ROOT_TRACES : TRACES;
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let index = 0; index < traces.length; index++) {
      const trace = traces[index];
      const color = roots ? (index % 2 ? '#F6C465' : '#72EDF1') : (index % 2 ? '#F1D18C' : '#86DDE4');
      c.beginPath();
      trace.forEach((point, pointIndex) => {
        if (pointIndex) c.lineTo(point.x, point.y); else c.moveTo(point.x, point.y);
      });
      c.strokeStyle = color;
      c.lineWidth = roots ? 4 : 2.2;
      c.globalAlpha = 0.55;
      c.shadowColor = color;
      c.shadowBlur = roots ? 14 : 9;
      c.setLineDash(roots ? [22, 86] : [24, 132]);
      c.lineDashOffset = -phase * (roots ? 216 : 312);
      c.stroke();
    }
    c.restore();
  }

  snowfall(phase, foreground = false) {
    const c = this.ctx;
    if (foreground) {
      c.save();
      c.beginPath();
      c.rect(0, 1014, SIZE.width, 300);
      c.clip();
    }
    c.save();
    const flakes = this.snowflakes;
    const tile = 360;
    const offset = phase * tile;
    for (let index = 0; index < flakes.length; index++) {
      const flake = flakes[index];
      if (foreground && flake.depth < 0.55) continue;
      if (!foreground && flake.depth > 0.78) continue;
      const x = flake.x + Math.sin(phase * Math.PI * 2 + flake.phase) * flake.drift;
      const shifted = (flake.y + offset * flake.speed) % tile;
      const alpha = foreground ? 0.36 : 0.2 + flake.depth * 0.26;
      const color = flake.tone % 4 === 0 ? GOLD : flake.tone % 3 === 0 ? '#B9CFD2' : WHITE;
      for (let drawY = shifted - tile; drawY < SIZE.height + tile; drawY += tile) {
        if (drawY < -24 || drawY > SIZE.height + 24) continue;
        if (flake.size > 2.3) {
          snowflakePath(c, x, drawY, flake.size * 2.7, color,
            phase * Math.PI * 2 + flake.phase, alpha * 0.82, 0.9);
        } else {
          c.globalAlpha = alpha;
          c.fillStyle = color;
          c.beginPath();
          c.arc(x, drawY, flake.size, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    c.restore();
    if (foreground) c.restore();
    c.globalAlpha = 1;
  }

  flag(phase) {
    const c = this.ctx;
    const baseX = 544;
    const top = 1036;
    const width = 88;
    const height = 48;
    const wave = phase * Math.PI * 2;
    c.save();
    c.shadowColor = '#6F1616A0';
    c.shadowBlur = 11;
    c.shadowOffsetY = 4;
    c.beginPath();
    c.moveTo(baseX, top);
    c.bezierCurveTo(baseX + width * 0.18, top - 7 + Math.sin(wave) * 4,
      baseX + width * 0.4, top + 4 + Math.sin(wave + 0.9) * 5, baseX + width * 0.7, top + 1);
    c.bezierCurveTo(baseX + width * 0.84, top - 2, baseX + width * 0.92, top + 2, baseX + width, top + 5);
    c.lineTo(baseX + width * 0.8, top + height * 0.44);
    c.lineTo(baseX + width, top + height);
    c.bezierCurveTo(baseX + width * 0.76, top + height + Math.sin(wave + 2.2) * 5,
      baseX + width * 0.54, top + height - 4 + Math.sin(wave + 1.4) * 4,
      baseX + width * 0.31, top + height + Math.sin(wave + 0.4) * 3);
    c.bezierCurveTo(baseX + width * 0.19, top + height + 3, baseX + width * 0.08, top + height + 1, baseX, top + height);
    c.closePath();
    const cloth = c.createLinearGradient(baseX, top, baseX + width, top + height);
    cloth.addColorStop(0, '#C7352E');
    cloth.addColorStop(0.52, '#A92622');
    cloth.addColorStop(1, '#7E1917');
    c.fillStyle = cloth;
    c.fill();
    c.restore();
    // Keep the mast readable on top of the cloth so the flag reads as a flag,
    // not a red shape floating above the server.
    this.line(baseX - 4, top - 22, baseX - 4, top + height + 10, '#123A5B', 4.5);
    this.line(baseX - 5, top - 20, baseX - 5, top + height + 8, '#F0D9A5', 1.4);
    this.line(baseX, top, baseX + width * 0.84, top + 2, '#F0D9A5', 1.3);
  }

  leds(phase) {
    const c = this.ctx;
    c.save();
    for (let index = 0; index < LEDS.length; index++) {
      const led = LEDS[index];
      const pulse = 0.58 + 0.42 * Math.sin(phase * Math.PI * 2 * 2 + index * 1.31);
      c.globalAlpha = pulse;
      c.fillStyle = led.color;
      c.shadowColor = led.color;
      c.shadowBlur = 10;
      c.beginPath();
      c.arc(led.x, led.y, 3.2, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  shimmerGradient(x, y, width, height, phase, offset = 0) {
    const c = this.ctx;
    const sweep = (phase + offset) % 1;
    const bandWidth = Math.max(120, width * 0.18);
    const position = x - bandWidth + sweep * (width + bandWidth * 2);
    const gradient = c.createLinearGradient(position - bandWidth, y, position + bandWidth, y + height);
    gradient.addColorStop(0, 'rgba(255,248,215,0)');
    gradient.addColorStop(0.45, 'rgba(255,248,215,0.04)');
    gradient.addColorStop(0.5, 'rgba(255,252,231,0.9)');
    gradient.addColorStop(0.55, 'rgba(255,248,215,0.04)');
    gradient.addColorStop(1, 'rgba(255,248,215,0)');
    return gradient;
  }

  goldShimmer(phase) {
    const c = this.ctx;
    c.save();
    const shapes = [
      [CARD.left.x, CARD.left.y, CARD.left.width, CARD.left.height, 20, 0],
      [CARD.right.x, CARD.right.y, CARD.right.width, CARD.right.height, 20, 0.18],
      [96, 62, 154, 154, 8, 0.36],
      [742, 64, 250, 92, 18, 0.54],
    ];
    for (const [x, y, width, height, radius, offset] of shapes) {
      c.strokeStyle = this.shimmerGradient(x, y, width, height, phase, offset);
      c.lineWidth = 2.4;
      roundRectPath(c, x, y, width, height, radius);
      c.stroke();
    }

    // Ribbon edge shimmer.
    const sweep = (phase + 0.7) % 1;
    const position = 260 + sweep * 620;
    const gradient = c.createLinearGradient(position - 110, RIBBON.top, position + 110, RIBBON.top + RIBBON.height);
    gradient.addColorStop(0, 'rgba(255,248,215,0)');
    gradient.addColorStop(0.5, 'rgba(255,252,231,0.92)');
    gradient.addColorStop(1, 'rgba(255,248,215,0)');
    c.strokeStyle = gradient;
    c.lineWidth = 2.6;
    roundRectPath(c, RIBBON.cx - RIBBON.width / 2, RIBBON.top, RIBBON.width, RIBBON.height, 2);
    c.stroke();
    c.restore();
  }

  qrBrackets(phase) {
    const c = this.ctx;
    const pulse = 0.55 + 0.35 * Math.sin(phase * Math.PI * 2 * 2);
    const inset = 8 + Math.sin(phase * Math.PI * 2 * 2) * 1.5;
    const x = QR_FRAME.x - inset;
    const y = QR_FRAME.y - inset;
    const size = QR_FRAME.size + inset * 2;
    const arm = 24;
    c.save();
    c.globalAlpha = pulse;
    c.lineWidth = 2.4;
    c.lineCap = 'square';
    for (const [sx, sy, ox, oy, axes] of [
      [1, 1, x, y, ['x', 'y']],
      [-1, 1, x + size, y, ['x', 'y']],
      [1, -1, x, y + size, ['x', 'y']],
      [-1, -1, x + size, y + size, ['x', 'y']],
    ]) {
      c.beginPath();
      if (axes.includes('x')) { c.moveTo(ox, oy); c.lineTo(ox + sx * arm, oy); }
      if (axes.includes('y')) { c.moveTo(ox, oy); c.lineTo(ox, oy + sy * arm); }
      c.strokeStyle = GOLD;
      c.stroke();
      c.beginPath();
      if (axes.includes('x')) { c.moveTo(ox + sx * 4, oy + sy * 4); c.lineTo(ox + sx * (arm - 5), oy + sy * 4); }
      if (axes.includes('y')) { c.moveTo(ox + sx * 4, oy + sy * 4); c.lineTo(ox + sx * 4, oy + sy * (arm - 5)); }
      c.strokeStyle = CRIMSON;
      c.stroke();
    }
    c.restore();
  }
}
