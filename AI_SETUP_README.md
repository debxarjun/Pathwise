# Pathwise — Connecting the AI Backend

This site now supports real AI-powered features using Anthropic's Claude API, called
directly from your browser (no server of your own required).

## What's real vs. demo mode

Without an API key connected, the Resume Analyzer, Cover Letter Generator, Job Match
Engine, and AI Career Coach all fall back to clearly-labeled demo placeholders so the
site stays fully usable. Once you connect a key, those same features call Claude
directly and use your resume's actual extracted text content.

## How to connect your own key

1. Deploy this folder to Netlify (drag the whole folder in — `index.html` AND the
   `vendor/` folder need to be uploaded together; the vendor folder contains the
   PDF-reading library and must sit next to index.html, not inside a subfolder of
   its own on the Netlify root).
2. Open the live site, sign in, and click **AI Settings** in the dashboard sidebar
   (or the "🔑 Connect AI" badge in the top bar).
3. Get a key from https://console.anthropic.com (API Keys section) and add a small
   amount of billing credit — usage is typically fractions of a cent per resume scan.
4. Paste the key (starts with `sk-ant-...`) into the AI Settings page and click
   **Save & Test Key**.
5. The badge turns green ("🟢 AI Connected") and the Resume Analyzer, Cover Letter
   Generator, Job Match Engine, and AI Coach all start using real Claude responses.

## Important security note

This is a static site with no backend of your own, so the API key lives only in
your browser tab's memory (cleared on reload) and every AI request goes directly
from your browser to `api.anthropic.com`. That means:

- Anyone using that browser tab while you're signed in could use your key.
- The key is never sent to Netlify, to us, or stored anywhere persistent.
- For a real multi-user product, you'd want a small backend proxy that holds the
  key server-side instead — this setup is best suited for personal use, demos,
  or single-operator deployments.
- Consider setting a spending limit on the key in the Anthropic console.

## Why pdf.js is a local folder instead of a CDN link

PDF text extraction uses Mozilla's pdf.js library. It's included as local files
(`vendor/pdf.min.mjs` and `vendor/pdf.worker.min.mjs`) rather than loaded from a
CDN, so the feature can't break due to a third-party CDN's CORS policy or uptime —
it's served same-origin alongside your own `index.html`.
