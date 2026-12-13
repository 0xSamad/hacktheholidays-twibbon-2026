# Hack The Holidays CTF 2026 · Animated participant poster studio

A standalone, Vercel-ready poster maker for Peshawar Pentesters. Participants add a photo and name to a winter-themed 4:5 poster and download it as a looping **GIF**. The animation adds softly drifting snow, glinting holiday lights, and a waving capture-the-flag pennant.

**Event:** Saturday, 26 December 2026 · 8:00–11:00 PM PKT (15:00–18:00 UTC) · Online · Free · Individual.

Participants can drag or zoom their photo, edit the suggested social caption, and download a **720 × 900** animated GIF. A registration QR code is included in the poster. The social copy points to the event registration link and tells registrants to use its confirmation page for Discord and WhatsApp community links.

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

The test suite parses the generated GIF89a stream and decodes its LZW data. It checks dimensions, frame count, loop and delay metadata, code-width growth and dictionary resets, and palette lookup for colors missed by the histogram sample.

## Event details and assets

- Registration: https://script.google.com/macros/s/AKfycbypMPtUtelmRNOUHKReZgNyptZe0gsDGC74UK4yBlvhPgwS8SUB68eeGT7XAsnFRo53MQ/exec
- Sponsors: CyberDefenders, Webverse Labs, APIsec University, and HackingHub.
- `js/config.js`: event information and editable share caption.
- `js/poster.js`: poster composition, crop geometry, animation, and GIF frame settings.
- `js/gif.js` and `js/gif-worker.js`: local palette generation and GIF89a encoding.
- `assets/`: supplied organizer and sponsor logos, registration QR, bundled Space Grotesk and DM Sans fonts, and their SIL Open Font licenses.

Sponsor logos remain the property of their owners. The QR code encodes the registration link above. Update both the URL and `assets/registration-qr.png` if the registration form changes.
