# Madam — A Birthday Universe

A personal birthday experience for Madam, dated **23 December 2026**. The letter mixes heartfelt appreciation with best-friend humour.

## Run locally

```bash
npm install
npm run dev
```

## Add your photos and music

Place your files in `public/assets/` using these exact names:

- `memory-1.jpg`
- `memory-2.jpg`
- `memory-3.jpg`
- `birthday-music.mp3`

You can use `.png` or `.webp` photos too, but update the matching paths in `src/App.tsx`. The music control starts playback only after the visitor taps it, as browsers generally block autoplay.

## Production build

```bash
npm run build
```

Deploy the `dist` directory to Cloudflare Pages. Build command: `npm run build`; output directory: `dist`.
