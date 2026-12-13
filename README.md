# Hack The Holidays CTF 2026 · Animated participant poster studio

A standalone, Vercel-ready poster maker for Peshawar Pentesters. Participants add a photo and name to a cream, navy, crimson, and gold **1080 × 1440** event pass and download it as a looping **GIF**. The design follows the supplied reference: a header logo card, an official-participant badge, the Hack The Holidays title above a crimson swallowtail ribbon, equal-height participant and event-details cards, a winter CTF mountain-and-server scene, a four-sponsor bar, and the organizer line.

**Event:** Saturday, 26 December 2026 · 8:00–11:00 PM PKT (15:00–18:00 UTC) · Online · Free · Individual.

Participants can drag or zoom their photo, edit the suggested social caption, and download a **1080 × 1440**, **120-frame**, **30 fps**, **4-second** animated GIF. A registration QR code is included in the event-details card. The social copy points to the event registration link and tells registrants to use its confirmation page for Discord and WhatsApp community links.

Text, logos, the portrait, and the QR stay sharp and static. Drifting snow, circuit pulses, gold shimmer, the waving flag, server LEDs, and the QR corner brackets animate above cached backdrop and foreground layers. The GIF uses a 3/3/4 hundredths delay pattern, which averages exactly 30 fps over the loop and totals exactly 4.00 seconds. Frames are encoded one at a time by a streaming GIF89a writer, so the browser never has to retain all 120 full-resolution RGBA frames in memory.

Photos remain in browser memory. There are no uploads, accounts, analytics, remote image services, API calls, or runtime dependencies. The poster is drawn with Canvas 2D and encoded locally in a same-origin Web Worker. Organizer and sponsor marks, fonts, and the registration QR are bundled with the project.

## Deploy on Vercel

1. Import this folder as a new Vercel project.
2. Choose **Other** as the Framework Preset.
3. Use the project root as the Root Directory. Leave the Build and Install Commands empty and set the Output Directory to `.`.
4. Deploy. No environment variables or install step are needed.

`vercel.json` configures static hosting and security headers. GIF encoding uses a local JavaScript worker allowed by the Content Security Policy.

## Local preview

With Node.js 20 or newer:

```sh
npm run dev
```

Open http://127.0.0.1:5173. Use HTTP rather than opening `index.html` as a `file://` URL because the app uses JavaScript modules and a Web Worker.

## Test the GIF encoder

With Node.js 20 or newer:

```sh
npm test
```

The test suite parses the generated GIF89a stream and decodes its LZW data. It checks dimensions, frame count, loop metadata, per-frame delays, the 3/3/4 timing pattern, streaming writes, code-width growth and dictionary resets, and palette lookup for colors missed by the histogram sample.

## Event details and assets

- Registration: https://script.google.com/macros/s/AKfycbypMPtUtelmRNOUHKReZgNyptZe0gsDGC74UK4yBlvhPgwS8SUB68eeGT7XAsnFRo53MQ/exec
- Sponsors: CyberDefenders, Webverse Labs, APIsec University, and HackingHub.
- Palette: cream `#FBF6EC`, navy `#0F2C4C`, crimson `#A92622`, gold `#C8A45D`.
- `js/config.js`: event information and editable share caption.
- `js/poster.js`: poster composition, crop geometry, animation, and GIF frame settings.
- `js/gif.js` and `js/gif-worker.js`: palette generation and streaming GIF89a encoding.
- `assets/`: supplied organizer and sponsor logos, registration QR, bundled Space Grotesk and DM Sans fonts, and their SIL Open Font licenses.

Sponsor logos remain the property of their owners. The QR code encodes the registration link above. Update both the URL and `assets/registration-qr.png` if the registration form changes.
