function colorKey(r, g, b) { return (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3); }

function summarizeBox(colors) {
  let rMin = 255, rMax = 0, gMin = 255, gMax = 0, bMin = 255, bMax = 0, count = 0;
  for (const color of colors) {
    rMin = Math.min(rMin, color.r); rMax = Math.max(rMax, color.r);
    gMin = Math.min(gMin, color.g); gMax = Math.max(gMax, color.g);
    bMin = Math.min(bMin, color.b); bMax = Math.max(bMax, color.b);
    count += color.count;
  }
  const ranges = { r: rMax - rMin, g: gMax - gMin, b: bMax - bMin };
  const channel = Object.keys(ranges).reduce((best, key) => ranges[key] > ranges[best] ? key : best, 'r');
  return { colors, ranges, channel, score: Math.max(ranges.r, ranges.g, ranges.b) * Math.log2(count + 1) };
}

export function makePalette(frames) {
  const histogram = new Uint32Array(32768);
  for (const frame of frames) {
    for (let i = 0; i < frame.length; i += 20) {
      histogram[colorKey(frame[i], frame[i + 1], frame[i + 2])]++;
    }
  }

  const colors = [];
  for (let key = 0; key < histogram.length; key++) {
    const count = histogram[key];
    if (count) colors.push({ key, count, r: (key >> 10 & 31) * 8 + 4, g: (key >> 5 & 31) * 8 + 4, b: (key & 31) * 8 + 4 });
  }
  let boxes = [summarizeBox(colors)];
  while (boxes.length < 256) {
    let chosen = -1, score = -1;
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      if (box.colors.length > 1 && box.score > score) { score = box.score; chosen = i; }
    }
    if (chosen < 0) break;

    const box = boxes[chosen].colors;
    const channel = boxes[chosen].channel;
    box.sort((a, b) => a[channel] - b[channel]);
    const halfway = box.reduce((sum, color) => sum + color.count, 0) / 2;
    let weight = 0, split = 1;
    for (; split < box.length; split++) {
      weight += box[split - 1].count;
      if (weight >= halfway) break;
    }
    split = Math.max(1, Math.min(box.length - 1, split));
    boxes.splice(chosen, 1, summarizeBox(box.slice(0, split)), summarizeBox(box.slice(split)));
  }

  const palette = boxes.map((box) => {
    let total = 0, r = 0, g = 0, b = 0;
    for (const color of box.colors) { total += color.count; r += color.r * color.count; g += color.g * color.count; b += color.b * color.count; }
    return [Math.round(r / total), Math.round(g / total), Math.round(b / total)];
  });
  while (palette.length < 256) palette.push(palette[palette.length - 1] || [0, 0, 0]);

  return { palette, lookup: makeLookup(palette) };
}

// Map every possible 15-bit color, not just the sampled keys. The histogram
// above skips pixels for speed; an unset lookup entry would otherwise become
// palette index 0 and show up as dark speckles in photos and QR edges.
export function makeLookup(palette) {
  const lookup = new Uint8Array(32768);
  for (let key = 0; key < lookup.length; key++) {
    const r = (key >> 10 & 31) * 8 + 4;
    const g = (key >> 5 & 31) * 8 + 4;
    const b = (key & 31) * 8 + 4;
    let best = Infinity, selected = 0;
    for (let i = 0; i < palette.length; i++) {
      const dr = r - palette[i][0], dg = g - palette[i][1], db = b - palette[i][2];
      const distance = dr * dr * 2 + dg * dg * 3 + db * db;
      if (distance < best) { best = distance; selected = i; }
    }
    lookup[key] = selected;
  }
  return lookup;
}

export function indexFrame(frame, lookup) {
  const indices = new Uint8Array(frame.length / 4);
  for (let source = 0, target = 0; source < frame.length; source += 4, target++) {
    indices[target] = lookup[colorKey(frame[source], frame[source + 1], frame[source + 2])];
  }
  return indices;
}

export function lzwEncode(indices) {
  const maxSize = indices.length * 2 + 1024;
  const output = new Uint8Array(maxSize);
  let position = 0, buffer = 0, bits = 0;
  let codeSize = 9, nextCode = 258;
  let dictionary = new Map();
  const writeCode = (code) => {
    buffer |= code << bits;
    bits += codeSize;
    while (bits >= 8) { output[position++] = buffer & 255; buffer >>>= 8; bits -= 8; }
  };

  writeCode(256);
  if (indices.length) {
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const next = indices[i], key = prefix << 8 | next;
      const found = dictionary.get(key);
      if (found !== undefined) { prefix = found; continue; }
      writeCode(prefix);
      if (nextCode < 4096) {
        dictionary.set(key, nextCode++);
        // GIF's decoder builds one entry behind the encoder; grow on the next free code, not early.
        if (nextCode > 1 << codeSize && codeSize < 12) codeSize++;
      } else {
        writeCode(256);
        dictionary = new Map(); nextCode = 258; codeSize = 9;
      }
      prefix = next;
    }
    writeCode(prefix);
  }
  writeCode(257);
  if (bits) output[position++] = buffer & 255;
  return output.slice(0, position);
}

function littleEndian(value) { return [value & 255, value >> 8 & 255]; }

function imageDataBlock(bytes) {
  const blockCount = Math.ceil(bytes.length / 255);
  const blocks = new Uint8Array(1 + bytes.length + blockCount + 1);
  let cursor = 0;
  blocks[cursor++] = 8;
  for (let offset = 0; offset < bytes.length; offset += 255) {
    const length = Math.min(255, bytes.length - offset);
    blocks[cursor++] = length;
    blocks.set(bytes.subarray(offset, offset + length), cursor);
    cursor += length;
  }
  blocks[cursor] = 0;
  return blocks;
}

function header(width, height, palette) {
  return [
    ...Array.from('GIF89a', (letter) => letter.charCodeAt(0)),
    ...littleEndian(width), ...littleEndian(height), 0xf7, 0, 0,
    ...palette.flat(),
    0x21, 0xff, 0x0b, ...Array.from('NETSCAPE2.0', (letter) => letter.charCodeAt(0)),
    0x03, 0x01, 0x00, 0x00, 0x00,
  ];
}

function frameParts(width, height, indices, delay) {
  return [
    [0x21, 0xf9, 0x04, 0x04, ...littleEndian(delay), 0x00, 0x00],
    [0x2c, 0, 0, 0, 0, ...littleEndian(width), ...littleEndian(height), 0x00],
    imageDataBlock(lzwEncode(indices)),
  ];
}

/**
 * Streaming GIF89a writer. Frames are quantized and compressed one at a time,
 * so a 1080x1440, 120-frame animation never has to keep every RGBA frame in
 * memory. The caller supplies a palette built from representative frames.
 */
export class GifWriter {
  constructor({ width, height, palette, lookup = makeLookup(palette) }) {
    this.width = width;
    this.height = height;
    this.palette = palette;
    this.lookup = lookup;
    this.parts = [header(width, height, palette)];
    this.frames = 0;
    this.bytes = this.parts[0].length;
  }

  addFrame(frame, delay = 11) {
    const expected = this.width * this.height;
    let indices;
    if (frame.length === expected) {
      indices = frame;
    } else if (frame.length === expected * 4) {
      indices = indexFrame(frame, this.lookup);
    } else {
      throw new Error(`Frame ${this.frames} has ${frame.length} values; expected ${expected} or ${expected * 4}.`);
    }
    const parts = frameParts(this.width, this.height, indices, delay);
    for (const part of parts) {
      this.parts.push(part);
      this.bytes += part.length;
    }
    this.frames++;
    return this.bytes;
  }

  finish() {
    this.parts.push([0x3b]);
    const result = new Uint8Array(this.bytes + 1);
    let offset = 0;
    for (const part of this.parts) {
      result.set(part, offset);
      offset += part.length;
    }
    return result;
  }
}

export function encodeGif({ width, height, frames, delay = 11, onprogress = () => {} }) {
  if (!frames.length) throw new Error('The animation has no frames.');
  const { palette, lookup } = makePalette(frames);
  const writer = new GifWriter({ width, height, palette, lookup });
  const delays = Array.isArray(delay) ? delay : null;
  frames.forEach((frame, index) => {
    writer.addFrame(frame, delays ? delays[index % delays.length] : delay);
    onprogress(index + 1, frames.length);
  });
  return writer.finish();
}
