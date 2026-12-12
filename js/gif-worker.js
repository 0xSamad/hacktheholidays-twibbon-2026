import { encodeGif } from './gif.js';

self.addEventListener('message', (event) => {
  const { width, height, frames, delay } = event.data;
  try {
    const result = encodeGif({
      width,
      height,
      frames: frames.map((frame) => new Uint8ClampedArray(frame)),
      delay,
      onprogress: (complete, total) => self.postMessage({ type: 'progress', complete, total }),
    });
    self.postMessage({ type: 'done', buffer: result.buffer }, [result.buffer]);
  } catch (error) {
    self.postMessage({ type: 'error', message: error?.message || 'GIF encoding failed.' });
  }
});
