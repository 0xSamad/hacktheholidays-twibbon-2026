import { GifWriter, makeLookup } from './gif.js';

let writer = null;
let delays = [];

self.addEventListener('message', (event) => {
  const message = event.data;
  try {
    if (message.type === 'init') {
      writer = new GifWriter({
        width: message.width,
        height: message.height,
        palette: message.palette,
        lookup: makeLookup(message.palette),
      });
      delays = message.delays;
      return;
    }

    if (message.type === 'frame') {
      if (!writer) throw new Error('The GIF writer was not initialized.');
      const frame = new Uint8ClampedArray(message.frame);
      writer.addFrame(frame, delays[message.index % delays.length]);
      self.postMessage({ type: 'frame-done', index: message.index });
      return;
    }

    if (message.type === 'finish') {
      if (!writer) throw new Error('The GIF writer was not initialized.');
      const result = writer.finish();
      writer = null;
      self.postMessage({ type: 'done', buffer: result.buffer }, [result.buffer]);
    }
  } catch (error) {
    self.postMessage({ type: 'error', message: error?.message || 'GIF encoding failed.' });
  }
});
