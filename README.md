# Hack The Holidays CTF 2026 · Participant poster studio

A standalone, Vercel-ready poster maker for Peshawar Pentesters. Participants add a photo and name to a cream, navy, crimson, and gold **1080 × 1440** event pass and download it as a sharp **PNG**. The design follows the supplied reference: a header logo card, an official-participant badge, the Hack The Holidays title above a crimson swallowtail ribbon, equal-height participant and event-details cards, a winter CTF mountain-and-server scene, a four-sponsor bar, and the organizer line.

**Event:** Saturday, 26 December 2026 · 8:00–11:00 PM PKT (15:00–18:00 UTC) · Online · Free · Individual.

Participants can drag or zoom their photo, then download a **1080 × 1440 PNG** that keeps all text, logos, the portrait, and the QR crisp. A registration QR code is included in the event-details card. The social caption is always visible below the editor, can be edited, and has a one-click **Copy caption** button. The copy points to the event registration link and tells registrants to use its confirmation page for Discord and WhatsApp community links.

The poster is rendered as a single static frame at full resolution with Canvas 2D and exported losslessly with `canvas.toBlob(..., 'image/png')`. There is no animation in the exported file, no frame encoding, worker, palette quantization, or compression artifact. Photos remain in browser memory. There are no uploads, accounts, analytics, remote image services, API calls, or runtime dependencies. Organizer and sponsor marks, fonts, and the registration QR are bundled with the project.

## Deploy on Vercel

1. Import this folder as a new Vercel project.
2. Choose **Other** as the Framework Preset.
3. Use the project root as the Root Directory. Leave the Build and Install Commands empty and set the Output Directory to `.`.
4. Deploy. No environment variables or install step are needed.

`vercel.json` configures static hosting and security headers.

## Local preview

With Node.js 20 or newer:

```sh
npm run dev
```

Open http://127.0.0.1:5173. Use HTTP rather than opening `index.html` as a `file://` URL because the app uses JavaScript modules.

## Event details and assets

- Registration: https://script.google.com/macros/s/AKfycbypMPtUtelmRNOUHKReZgNyptZe0gsDGC74UK4yBlvhPgwS8SUB68eeGT7XAsnFRo53MQ/exec
- Sponsors: CyberDefenders, Webverse Labs, APIsec University, and HackingHub.
- Palette: cream `#FBF6EC`, navy `#0F2C4C`, crimson `#A92622`, gold `#C8A45D`.
- `js/config.js`: event information and editable share caption.
- `js/poster.js`: 1080 × 1440 poster composition and crop geometry.
- `js/app.js`: photo loading, crop controls, PNG export, caption copy, and sharing.
- `assets/`: supplied organizer and sponsor logos, registration QR, bundled Space Grotesk and DM Sans fonts, and their SIL Open Font licenses.

Sponsor logos remain the property of their owners. The QR code encodes the registration link above. Update both the URL and `assets/registration-qr.png` if the registration form changes.
