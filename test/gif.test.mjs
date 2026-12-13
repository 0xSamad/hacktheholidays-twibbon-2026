import test from 'node:test';
import assert from 'node:assert/strict';
import { GifWriter, encodeGif, makePalette } from '../js/gif.js';
import { GIF, gifDelays } from '../js/poster.js';

function readU16(bytes, offset) {
  return bytes[offset] | bytes[offset + 1] << 8;
}

function readSubBlocks(bytes, start) {
  const chunks = [];
  let total = 0, offset = start;
  while (true) {
    if (offset >= bytes.length) throw new Error('Truncated GIF sub-block.');
    const length = bytes[offset++];
    if (length === 0) break;
    if (offset + length > bytes.length) throw new Error('Truncated GIF sub-block data.');
    chunks.push(bytes.subarray(offset, offset + length));
    total += length;
    offset += length;
  }
  const data = new Uint8Array(total);
  let cursor = 0;
  for (const chunk of chunks) {
    data.set(chunk, cursor);
    cursor += chunk.length;
  }
  return { data, next: offset };
}

function decodeLzw(data, minimumCodeSize) {
  const clearCode = 1 << minimumCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minimumCodeSize + 1;
  let nextCode = endCode + 1;
  const reset = () => Array.from({ length: clearCode }, (_, index) => [index]);

  let dictionary = reset();
  let previous = null;
  const indices = [];
  let bit = 0;

  const readBits = (count) => {
    let value = 0;
    for (let i = 0; i < count; i++) {
      const byte = data[bit >> 3];
      if (byte === undefined) throw new Error('Truncated LZW data.');
      value |= (byte >> (bit & 7) & 1) << i;
      bit++;
    }
    return value;
  };

  while (true) {
    const code = readBits(codeSize);
    if (code === clearCode) {
      dictionary = reset();
      codeSize = minimumCodeSize + 1;
      nextCode = endCode + 1;
      previous = null;
      continue;
    }
    if (code === endCode) break;

    let entry;
    if (code < nextCode && dictionary[code]) entry = dictionary[code];
    else if (code === nextCode && previous) entry = previous.concat(previous[0]);
    else throw new Error(`Invalid LZW code ${code} (next ${nextCode}).`);

    for (const value of entry) indices.push(value);

    if (previous && nextCode < 4096) {
      dictionary[nextCode++] = previous.concat(entry[0]);
      // The decoder builds one entry behind the encoder, so it grows when the
      // next free code reaches the current limit; the encoder grows one later.
      if (nextCode === (1 << codeSize) && codeSize < 12) codeSize++;
    }
    previous = entry;
  }
  return indices;
}

function parseGif(bytes) {
  assert.equal(String.fromCharCode(...bytes.subarray(0, 6)), 'GIF89a');
  const width = readU16(bytes, 6);
  const height = readU16(bytes, 8);
  const packed = bytes[10];
  let offset = 13;

  let palette = new Uint8Array(0);
  if (packed & 0x80) {
    const size = 3 * (1 << ((packed & 7) + 1));
    palette = bytes.subarray(offset, offset + size);
    offset += size;
  }

  const frames = [];
  let loop = null;
  let pendingDelay = 0;

  while (offset < bytes.length) {
    const marker = bytes[offset++];
    if (marker === 0x3b) break;

    if (marker === 0x21) {
      const label = bytes[offset++];
      if (label === 0xf9) {
        const size = bytes[offset++];
        assert.equal(size, 4);
        const pack = bytes[offset++];
        pendingDelay = readU16(bytes, offset);
        offset += 2;
        offset += 1; // transparent color index
        offset += 1; // block terminator
        assert.equal(pack & 1, 0, 'test GIFs should not use transparency');
      } else if (label === 0xff) {
        const size = bytes[offset++];
        const app = String.fromCharCode(...bytes.subarray(offset, offset + size));
        offset += size;
        const sub = readSubBlocks(bytes, offset);
        offset = sub.next;
        if (app === 'NETSCAPE2.0' && sub.data.length >= 3) loop = sub.data[1] | sub.data[2] << 8;
      } else {
        offset = readSubBlocks(bytes, offset).next;
      }
      continue;
    }

    assert.equal(marker, 0x2c, `Unexpected GIF block 0x${marker.toString(16)}.`);
    const left = readU16(bytes, offset);
    const top = readU16(bytes, offset + 2);
    const frameWidth = readU16(bytes, offset + 4);
    const frameHeight = readU16(bytes, offset + 6);
    const imagePacked = bytes[offset + 8];
    offset += 9;
    assert.equal(imagePacked & 0x80, 0, 'test GIFs should use the global palette');
    assert.equal(imagePacked & 0x40, 0, 'test GIFs should not be interlaced');
    const minimumCodeSize = bytes[offset++];
    const sub = readSubBlocks(bytes, offset);
    offset = sub.next;
    frames.push({
      left, top, width: frameWidth, height: frameHeight, delay: pendingDelay,
      indices: decodeLzw(sub.data, minimumCodeSize),
    });
    pendingDelay = 0;
  }

  return { width, height, palette, loop, frames };
}

function paletteColor(parsed, index) {
  return [parsed.palette[index * 3], parsed.palette[index * 3 + 1], parsed.palette[index * 3 + 2]];
}

test('encodes a looping, animated GIF with the requested dimensions and delay', () => {
  const width = 32, height = 32, frameCount = 3;
  const frames = Array.from({ length: frameCount }, (_, frame) => {
    const pixels = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        pixels[i] = x * 255 / width;
        pixels[i + 1] = y * 255 / height;
        pixels[i + 2] = (x + y + frame * 40) % 256;
        pixels[i + 3] = 255;
      }
    }
    return pixels;
  });

  const parsed = parseGif(encodeGif({ width, height, frames, delay: 11 }));
  assert.equal(parsed.width, width);
  assert.equal(parsed.height, height);
  assert.equal(parsed.loop, 0);
  assert.equal(parsed.palette.length, 768);
  assert.equal(parsed.frames.length, frameCount);
  for (const frame of parsed.frames) {
    assert.equal(frame.width, width);
    assert.equal(frame.height, height);
    assert.equal(frame.delay, 11);
    assert.equal(frame.indices.length, width * height);
  }
});

test('survives LZW code-width growth and dictionary resets', () => {
  const size = 96;
  const pixels = new Uint8ClampedArray(size * size * 4);
  let seed = 0x12345678;
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    pixels[i] = seed & 255;
    pixels[i + 1] = seed >> 8 & 255;
    pixels[i + 2] = seed >> 16 & 255;
    pixels[i + 3] = 255;
  }

  const parsed = parseGif(encodeGif({ width: size, height: size, frames: [pixels] }));
  assert.equal(parsed.frames[0].indices.length, size * size);
});

test('maps colors missed by the palette histogram to the nearest palette entry', () => {
  // The histogram samples every 20th byte, so pixel 1 is never sampled.
  // It must not fall through to palette index 0 (dark) like a default lookup would.
  const pixels = new Uint8ClampedArray(21 * 4);
  const set = (x, r, g, b) => {
    pixels[x * 4] = r; pixels[x * 4 + 1] = g; pixels[x * 4 + 2] = b; pixels[x * 4 + 3] = 255;
  };
  set(0, 0, 0, 0); set(5, 0, 0, 0); set(10, 255, 255, 255);
  set(15, 255, 255, 255); set(20, 0, 0, 0);
  set(1, 200, 200, 200);

  const parsed = parseGif(encodeGif({ width: 21, height: 1, frames: [pixels] }));
  const sampled = paletteColor(parsed, parsed.frames[0].indices[0]);
  const unsampled = paletteColor(parsed, parsed.frames[0].indices[1]);
  assert.ok(sampled.every((channel) => channel < 16), 'sampled dark pixel should stay dark');
  assert.ok(unsampled.every((channel) => channel > 128), 'unsampled light pixel should stay light');
});

test('uses a 3/3/4 delay pattern that totals exactly four seconds', () => {
  const delays = gifDelays();
  assert.equal(delays.length, GIF.frames);
  for (let frame = 0; frame < delays.length; frame++) {
    assert.equal(delays[frame], [3, 3, 4][frame % 3]);
  }
  assert.equal(delays.reduce((total, delay) => total + delay, 0), 400);
});

test('writes per-frame delays passed as an array', () => {
  const width = 8, height = 8;
  const frame = new Uint8ClampedArray(width * height * 4).fill(255);
  const parsed = parseGif(encodeGif({ width, height, frames: [frame, frame, frame], delay: [3, 3, 4] }));
  assert.deepEqual(parsed.frames.map((item) => item.delay), [3, 3, 4]);
});

test('streams frames through GifWriter without buffering the animation', () => {
  const width = 16, height = 16;
  const frame = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < frame.length; i += 4) {
    frame[i] = 250; frame[i + 1] = 246; frame[i + 2] = 236; frame[i + 3] = 255;
  }
  const { palette, lookup } = makePalette([frame]);
  const writer = new GifWriter({ width, height, palette, lookup });
  writer.addFrame(frame, 3);
  writer.addFrame(frame, 4);
  const parsed = parseGif(writer.finish());
  assert.equal(parsed.width, width);
  assert.equal(parsed.height, height);
  assert.equal(parsed.loop, 0);
  assert.equal(parsed.frames.length, 2);
  assert.deepEqual(parsed.frames.map((item) => item.delay), [3, 4]);
  assert.equal(parsed.frames[0].indices.length, width * height);
});

test('rejects an empty animation', () => {
  assert.throws(() => encodeGif({ width: 4, height: 4, frames: [] }), /no frames/i);
});
