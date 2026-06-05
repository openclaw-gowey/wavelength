# Wavelength P2P

A 2-player browser game inspired by Wavelength. WebRTC P2P for gameplay, a tiny WebSocket server for signaling.

## Run

```bash
docker compose up --build
```

Open http://localhost:8080 — first tab creates a room, share the URL with a friend on a different browser/device, second tab joins.

## Dev

- Signaling: `cd signaling && npm install && npm run dev`
- Web: `cd web && npm install && npm run dev` (Vite on :5173, proxies `/ws` to :8080)
