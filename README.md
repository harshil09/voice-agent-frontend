# Meridian Clinic — Voice Agent Frontend (Playground)

Next.js call UI for Aura, Meridian Clinic’s AI voice receptionist.

**Stack:** Next.js 15 · LiveKit client · avatar video · live tool-call panel · end-of-call summary

This is the **playground** users open in a browser. It must talk to the same LiveKit Cloud project as the [Voice Agent Backend](../agent) worker.

## Features

- One-click **Start conversation** (mint LiveKit token via `/api/token`)
- Beyond Presence avatar video (when the backend has avatar enabled)
- Live tool activity chips (`tool_event` data packets)
- Call summary modal after `end_conversation`

## Prerequisites

1. A [LiveKit Cloud](https://cloud.livekit.io) project (same as the backend)
2. The **Python agent must be running** (local `python agent.py dev` or deployed)
3. Node.js 18+ and npm

## 1. Local setup

```bash
cd web
cp .env.example .env.local
```

Edit `.env.local` (never commit this file):

```bash
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_key
LIVEKIT_API_SECRET=your_secret
```

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → **Start conversation** → allow the microphone.

## 2. Environment variables

| Variable | Purpose |
|----------|---------|
| `LIVEKIT_URL` | LiveKit Cloud WebSocket URL |
| `LIVEKIT_API_KEY` | API key (server-side token minting only) |
| `LIVEKIT_API_SECRET` | API secret (server-side only — never expose in client code) |

These are used only in `src/app/api/token/route.ts` (Next.js Route Handler). They are not sent to the browser as plain secrets; the API returns a short-lived participant JWT.

## 3. Deploy the playground (public link)

### Vercel (recommended)

1. Push this frontend repo to GitHub (public).
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Framework: Next.js (auto-detected).
4. Add Environment Variables (Production + Preview):
   - `LIVEKIT_URL`
   - `LIVEKIT_API_KEY`
   - `LIVEKIT_API_SECRET`
5. Deploy.
6. Your playground URL will look like: `https://your-app.vercel.app`

### Important

- Deploying the frontend is **not enough**. The backend agent must also be deployed (or kept running) against the **same** LiveKit project, or calls will time out waiting for Aura.
- Do not put Supabase service-role keys in this frontend.

## 4. How a call works

1. Browser calls `POST /api/token` → gets `serverUrl` + `participantToken` + room name.
2. Browser joins the LiveKit room and publishes microphone audio.
3. LiveKit dispatches the Python agent into the room.
4. Agent greets (TTS ± Beyond Presence avatar); tools run as needed.
5. On end, agent publishes `call_summary`; UI shows the summary modal.

## Scripts

```bash
npm run dev      # local development
npm run build    # production build
npm run start    # serve production build
npm run lint     # ESLint
```

## Security

- Keep real keys in `.env.local` / Vercel env — never in `.env.example`.
- `.env.example` must contain placeholders only.
- The public `/api/token` endpoint can create rooms; for a public demo this is acceptable with quota monitoring. For production, add rate limiting or auth.

## License

MIT (or as specified by your assignment).
