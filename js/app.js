import { CAPTION, EVENT } from './config.js';
import { makePalette } from './gif.js';
import { GIF, PHOTO, Poster, SIZE, gifDelays } from './poster.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('#poster');
const poster = new Poster(canvas);
const board = $('#poster-board');
const fileInput = $('#photo');
const nameInput = $('#participant-name');
const zoomInput = $('#zoom');
const horizontal = $('#horizontal');
const vertical = $('#vertical');
const editorStatus = $('#editor-status');
const shareStatus = $('#share-status');
const caption = $('#caption');
const download = $('#download');
const share = $('#share-device');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));

let activePhotoUrl = null;
let loadSequence = 0;
let dragging = null;
let exporting = false;
let currentPhase = 0;

caption.value = CAPTION;
document.querySelectorAll('[data-event-link]').forEach((link) => { link.href = EVENT[link.dataset.eventLink]; });

function feedback(element, text, tone = '') {
  element.textContent = text;
  element.className = `feedback ${tone}`.trim();
}

function controls() {
  zoomInput.value = Math.round(poster.zoom * 100);
  $('#zoom-output').value = `${Math.round(poster.zoom * 100)}%`;
  horizontal.value = Math.round(poster.panX * 100);
  vertical.value = Math.round(poster.panY * 100);
  $('#photo-controls').disabled = exporting || !poster.photo;
  fileInput.disabled = exporting;
  nameInput.disabled = exporting;
  board.classList.toggle('has-photo', Boolean(poster.photo));
  const complete = poster.ready && poster.photo && nameInput.value.trim();
  download.disabled = !complete || exporting;
  share.disabled = !complete || exporting;
  board.classList.toggle('is-exporting', exporting);
  return Boolean(complete);
}

function update() {
  poster.name = nameInput.value;
  $('#name-count').textContent = `${nameInput.value.length} / 48`;
  poster.draw(currentPhase);
  const ready = controls();
  if (!exporting) feedback(editorStatus, ready ? 'Your participant poster is ready to loop.' : 'Add your photo and name to make your poster.', ready ? 'success' : '');
}

nameInput.addEventListener('input', update);

async function choosePhoto(file) {
  if (!file) return;
  const sequence = ++loadSequence;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    feedback(editorStatus, 'Choose a JPG, PNG, or WebP photo.', 'error');
    fileInput.value = '';
    return;
  }
  if (file.size > 20 * 1024 * 1024) {
    feedback(editorStatus, 'That photo is larger than 20 MB. Choose a smaller image.', 'error');
    fileInput.value = '';
    return;
  }
  feedback(editorStatus, 'Opening your photo…');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (sequence !== loadSequence) { URL.revokeObjectURL(url); return; }
    const previous = activePhotoUrl;
    activePhotoUrl = url;
    poster.setPhoto(image);
    if (previous) URL.revokeObjectURL(previous);
    $('#upload-label').textContent = 'Change your photo';
    $('#photo-hint').textContent = 'Drag the preview or use the controls to adjust your crop. Your photo stays on this device.';
    update();
  } catch {
    URL.revokeObjectURL(url);
    if (sequence === loadSequence) feedback(editorStatus, 'We couldn’t open that image. Try another JPG, PNG, or WebP.', 'error');
  } finally { fileInput.value = ''; }
}

fileInput.addEventListener('change', () => choosePhoto(fileInput.files[0]));
const dropArea = $('#upload-area');
for (const event of ['dragenter', 'dragover']) {
  dropArea.addEventListener(event, (e) => { e.preventDefault(); dropArea.classList.add('drag-over'); });
}
for (const event of ['dragleave', 'drop']) {
  dropArea.addEventListener(event, (e) => { e.preventDefault(); dropArea.classList.remove('drag-over'); });
}
dropArea.addEventListener('drop', (e) => choosePhoto(e.dataTransfer.files[0]));

zoomInput.addEventListener('input', () => {
  poster.zoom = clamp(Number(zoomInput.value) / 100, 1, 3);
  controls(); poster.draw(currentPhase);
});
horizontal.addEventListener('input', () => { poster.panX = Number(horizontal.value) / 100; poster.draw(currentPhase); });
vertical.addEventListener('input', () => { poster.panY = Number(vertical.value) / 100; poster.draw(currentPhase); });
$('#reset-photo').addEventListener('click', () => { poster.reset(); controls(); });

function point(event) {
  const bounds = canvas.getBoundingClientRect();
  return { x: (event.clientX - bounds.left) * SIZE.width / bounds.width,
    y: (event.clientY - bounds.top) * SIZE.height / bounds.height };
}

canvas.addEventListener('pointerdown', (e) => {
  if (!poster.photo || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const p = point(e);
  if (p.x < PHOTO.x || p.x > PHOTO.x + PHOTO.width || p.y < PHOTO.y || p.y > PHOTO.y + PHOTO.height) return;
  e.preventDefault(); canvas.focus({ preventScroll: true });
  dragging = { ...p, pointerId: e.pointerId };
  canvas.setPointerCapture(e.pointerId);
  board.classList.add('is-dragging');
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging || dragging.pointerId !== e.pointerId) return;
  const p = point(e), crop = poster.crop();
  if (crop.overflowX > 0.01) poster.panX = clamp(poster.panX - (p.x - dragging.x) / crop.overflowX);
  if (crop.overflowY > 0.01) poster.panY = clamp(poster.panY - (p.y - dragging.y) / crop.overflowY);
  dragging = { ...p, pointerId: e.pointerId };
  controls(); poster.draw(currentPhase);
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(event, () => { dragging = null; board.classList.remove('is-dragging'); });
}
canvas.addEventListener('keydown', (e) => {
  if (!poster.photo || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  const amount = e.shiftKey ? 0.1 : 0.02;
  if (e.key === 'ArrowLeft') poster.panX = clamp(poster.panX + amount);
  if (e.key === 'ArrowRight') poster.panX = clamp(poster.panX - amount);
  if (e.key === 'ArrowUp') poster.panY = clamp(poster.panY + amount);
  if (e.key === 'ArrowDown') poster.panY = clamp(poster.panY - amount);
  controls(); poster.draw(currentPhase);
});

function yieldFrame() { return new Promise((resolve) => requestAnimationFrame(resolve)); }

async function makeGif() {
  const output = document.createElement('canvas');
  output.width = GIF.width; output.height = GIF.height;
  const context = output.getContext('2d', { alpha: false, willReadFrequently: true });
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  // Build a stable palette from a spread of frames, then discard the samples
  // before the full-size 120-frame animation starts streaming to the worker.
  const sampleCount = 8;
  const samples = [];
  for (let sample = 0; sample < sampleCount; sample++) {
    feedback(editorStatus, `Mixing the holiday palette… ${sample + 1} / ${sampleCount}`);
    poster.draw(sample / sampleCount, GIF.width / SIZE.width, context);
    samples.push(context.getImageData(0, 0, GIF.width, GIF.height).data);
    await yieldFrame();
  }
  const { palette } = makePalette(samples);
  samples.length = 0;

  feedback(editorStatus, `Rendering frame 1 / ${GIF.frames}…`);
  return new Promise((resolve, reject) => {
    const worker = new Worker('/js/gif-worker.js', { type: 'module' });
    const delays = gifDelays();
    let nextFrame = 0;
    let settled = false;

    const fail = (message) => {
      if (settled) return;
      settled = true;
      worker.terminate();
      reject(new Error(message));
    };

    const sendFrame = () => {
      if (settled) return;
      if (nextFrame >= GIF.frames) {
        feedback(editorStatus, 'Sealing the loop and packing your GIF…');
        worker.postMessage({ type: 'finish' });
        return;
      }
      const frame = nextFrame;
      poster.draw(frame / GIF.frames, GIF.width / SIZE.width, context);
      const pixels = context.getImageData(0, 0, GIF.width, GIF.height).data;
      worker.postMessage({ type: 'frame', frame: pixels.buffer, index: frame }, [pixels.buffer]);
      if (frame % 8 === 0) feedback(editorStatus, `Rendering frame ${frame + 1} / ${GIF.frames}…`);
      nextFrame++;
    };

    worker.addEventListener('message', (event) => {
      const message = event.data;
      if (message.type === 'frame-done') sendFrame();
      if (message.type === 'done') {
        if (settled) return;
        settled = true;
        worker.terminate();
        resolve(new Blob([message.buffer], { type: 'image/gif' }));
      }
      if (message.type === 'error') fail(message.message || 'The GIF encoder could not finish.');
    });
    worker.addEventListener('error', (event) => {
      fail(event.message || 'The GIF encoder could not start.');
    }, { once: true });

    worker.postMessage({
      type: 'init',
      width: GIF.width,
      height: GIF.height,
      palette,
      delays,
    });
    sendFrame();
  });
}

function fileName() {
  const name = nameInput.value.trim().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'participant';
  return `hack-the-holidays-2026-${name}.gif`;
}

function save(blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = fileName(); document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

async function exportPoster() {
  if (!controls()) return null;
  exporting = true; controls();
  try {
    const blob = await makeGif();
    feedback(editorStatus, 'Your animated CTF poster is ready to share.', 'success');
    return blob;
  } catch (error) {
    feedback(editorStatus, error.message || 'Could not create your GIF. Please try again.', 'error');
    return null;
  } finally { exporting = false; controls(); }
}

download.addEventListener('click', async () => {
  const blob = await exportPoster();
  if (blob) save(blob);
});

$('#copy-caption').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(caption.value);
    feedback(shareStatus, 'Caption copied. Add it to your LinkedIn post.', 'success');
  } catch {
    $('#caption-details').open = true;
    caption.focus(); caption.select();
    const copied = document.execCommand('copy');
    feedback(shareStatus, copied ? 'Caption copied.' : 'Your caption is selected. Copy it using your device’s copy command.', copied ? 'success' : '');
  }
});

if (navigator.share && navigator.canShare) {
  const sample = new File([new Uint8Array([71, 73, 70, 56])], 'poster.gif', { type: 'image/gif' });
  share.hidden = !navigator.canShare({ files: [sample] });
}
share.addEventListener('click', async () => {
  const blob = await exportPoster();
  if (!blob) return;
  try {
    const file = new File([blob], fileName(), { type: 'image/gif' });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: caption.value, title: EVENT.name });
      feedback(shareStatus, 'Poster sent to your chosen share app.', 'success');
    } else {
      save(blob);
      feedback(shareStatus, 'GIF downloaded. Copy the caption to add it to your post.');
    }
  } catch (error) {
    if (error.name !== 'AbortError') feedback(shareStatus, 'Device sharing is unavailable. Use Download your poster and Copy caption.', 'error');
  }
});

window.addEventListener('beforeunload', () => { if (activePhotoUrl) URL.revokeObjectURL(activePhotoUrl); });

try {
  await poster.init();
  board.setAttribute('aria-busy', 'false');
  $('#loading').hidden = true;
  update();
  let lastDraw = 0;
  const frameInterval = 1000 / GIF.fps;
  const animate = (time) => {
    if (!reduceMotion.matches && time - lastDraw >= frameInterval) {
      currentPhase = (time % (GIF.duration * 1000)) / (GIF.duration * 1000);
      poster.draw(currentPhase);
      lastDraw = time;
    }
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
} catch (error) {
  board.setAttribute('aria-busy', 'false');
  $('#loading').textContent = 'Your poster frame couldn’t load. Refresh to try again.';
  feedback(editorStatus, error.message, 'error');
}
