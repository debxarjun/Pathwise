# Pathwise

Pathwise is a private career workspace for resume reviews, application tracking, interview practice, and cover letter drafts.

## Run locally

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
npm run preview
```

## Privacy and AI

Resume text, job descriptions, application notes, and drafts are stored in browser local storage. The resume comparison is a transparent keyword overlap heuristic, not an ATS score or hiring prediction. AI feedback is optional: a user may supply an Anthropic API key for the current browser tab. Only the text submitted for that AI action is sent directly to Anthropic. No Pathwise server or secret key is involved.
