# InsightAI

A full-stack AI application built with **React + FastAPI + Claude Opus 4.8**. Ships two features out of the box: a streaming multi-turn chat assistant and a text summarizer that compresses any document into structured key points.

![InsightAI dark mode](https://img.shields.io/badge/theme-dark%20%2F%20light-6366f1?style=flat-square)
![Model](https://img.shields.io/badge/model-claude--opus--4--8-8b5cf6?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)

---

## Features

| Feature | Details |
|---|---|
| **AI Chat** | Multi-turn conversations with full history. Claude reasons with adaptive thinking before every reply. Streams tokens in real time so you never wait for a loading spinner. |
| **Text Summarizer** | Paste any length of text — articles, research papers, legal docs, meeting notes. Outputs structured summaries with word-reduction stats and a one-click copy. |
| **Dark / Light mode** | Toggle in the header, preference saved to `localStorage`. |
| **Streaming SSE** | Backend sends Server-Sent Events; the frontend renders each token as it arrives. No timeouts on long responses. |
| **Deploy-ready** | `railway.json` + `Procfile` for the backend, `vercel.json` for the frontend. One-click deploys on both platforms. |

---

## Tech Stack

```
frontend/   React 18 + Vite + TypeScript   (Vercel)
backend/    FastAPI + Uvicorn + Python 3    (Railway)
AI          Anthropic claude-opus-4-8 (adaptive thinking + streaming)
```

---

## Local Setup

### Prerequisites

- Node.js 18+
- Python 3.10+
- An Anthropic API key → [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys)

---

### 1. Clone

```bash
git clone https://github.com/pintuyadav5468/insightai.git
cd insightai
```

---

### 2. Backend

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Add your API key
cp .env.example .env
# Open .env and set ANTHROPIC_API_KEY=sk-ant-...

# Start the server
uvicorn main:app --reload --port 8000
```

The API will be live at `http://localhost:8000`. Verify with:

```bash
curl http://localhost:8000/health
# → {"status":"ok"}
```

---

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` (or whichever port Vite picks).

> The Vite dev server proxies `/api/*` to `http://localhost:8000` automatically, so no CORS config is needed locally.

---

## Project Structure

```
insightai/
├── backend/
│   ├── main.py            # FastAPI app — /api/chat, /api/summarize, /health
│   ├── requirements.txt
│   ├── Procfile           # Railway start command
│   ├── railway.json       # Railway deploy config
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.tsx                    # Shell: header, theme toggle, hero banner, tab routing
    │   ├── components/
    │   │   ├── Chat.tsx               # Streaming multi-turn chat
    │   │   └── Summarizer.tsx         # Text summarizer with stats
    │   └── index.css                  # CSS variables — dark/light themes
    ├── vite.config.ts     # Dev proxy to backend
    ├── vercel.json        # Vercel deploy config
    └── .env.example
```

---

## API Reference

### `POST /api/chat`

Send a conversation and receive a streaming SSE response.

**Request body**
```json
{
  "messages": [
    { "role": "user", "content": "Explain neural networks simply." }
  ]
}
```

**Response** — `text/event-stream`
```
data: {"text": "Neural"}
data: {"text": " networks"}
...
data: [DONE]
```

---

### `POST /api/summarize`

Summarize a block of text. Returns JSON (not streaming).

**Request body**
```json
{
  "text": "Paste your long text here..."
}
```

**Response**
```json
{
  "summary": "...",
  "input_tokens": 842,
  "output_tokens": 134
}
```

---

## Deploy to Production

### Backend → Railway

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
2. Select this repo, set the **root directory** to `backend/`
3. Add environment variables in the Railway dashboard:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ALLOWED_ORIGINS=https://your-app.vercel.app
   ```
4. Railway auto-detects Python via Nixpacks and uses `Procfile` — no extra config needed.
5. Copy the generated Railway URL (e.g. `https://insightai-backend.up.railway.app`)

---

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import this repo
2. Set the **root directory** to `frontend/`
3. Add environment variable:
   ```
   VITE_API_URL=https://insightai-backend.up.railway.app
   ```
4. Click **Deploy** — Vercel reads `vercel.json` automatically.

---

## Environment Variables

### `backend/.env`

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |
| `ALLOWED_ORIGINS` | Yes | Comma-separated list of allowed frontend origins |

### `frontend/.env`

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Production only | Full URL of your deployed backend. Empty in dev (proxy handles it). |

---

## Customisation

**Swap the model** — change `MODEL` in `backend/main.py`:
```python
MODEL = "claude-opus-4-8"   # or "claude-sonnet-4-6" for lower cost
```

**Add a new endpoint** — add a route in `backend/main.py` and a new tab in `frontend/src/App.tsx`.

**Change the accent colour** — edit `--accent` in `frontend/src/index.css`. Both themes inherit from it.

---

## License

MIT — use it, fork it, ship it.

---

Built by [Pintu Yadav](https://github.com/pintuyadav5468) · Powered by [Anthropic Claude](https://anthropic.com)
