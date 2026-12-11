# Reevizit Professional Application

A React + TypeScript + Vite application for independent professionals applying to work with Reevizit.

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Submission endpoint

The client submits a multipart form to `POST /api/submit`. Configure a secure server-side Vercel Function before using the form in production. Do not expose email provider or storage secrets in frontend variables. Uploaded files are limited in the UI to five files of 10MB each; the API must independently validate file type, size, rate limits, and content before storing or forwarding them.

## Deployment

Import this GitHub repository into Vercel. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
