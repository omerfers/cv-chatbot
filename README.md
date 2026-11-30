# CV + Chatbot — MIS 251 DevOps Assignment

> **Course:** MIS 251 — DevOps
> **Assignment:** Render-Based DevOps Assignment
> **Deadline:** December 3, 2026

A responsive CV webpage with an AI assistant that answers questions about the
CV, built to be deployed on [Render](https://render.com). This repository is my
submission for the MIS 251 DevOps assignment.

**Live:** <https://cv-chatbot-74y4.onrender.com>

The page uses a single CV data file, so the webpage and the chatbot always
agree. It runs in **demo mode** without an API key, and switches to real
LLM answers as soon as `OPENAI_API_KEY` is configured.

![CV page](docs/preview-desktop.png)

![Stack](https://img.shields.io/badge/Node.js-22-3c873a)
![Stack](https://img.shields.io/badge/Express-5-1b1a17)
![Deploy](https://img.shields.io/badge/Deploy-Render-b8451f)

## What is in the box

- **CV page** — editorial layout, responsive, accessible, print/PDF friendly.
- **Chat widget** — suggested questions, typing indicator, keyboard support,
  conversation kept in memory only.
- **Small backend** — Express serves the page and exposes `/api/cv` and
  `/api/chat`.
- **LLM integration** — any OpenAI-compatible chat completions API
  (OpenAI, OpenRouter, Groq, Gemini's compatible endpoint…).
- **Demo fallback** — keyword-based answers from the same CV data, so the
  project is never broken during a demo.
- **DevOps pieces** — `render.yaml` Blueprint, health check, Dockerfile,
  GitHub Actions CI, environment-based secrets, request rate limiting and
  security headers.

```
Browser ──GET /──────────────► Express ──► public/ (HTML, CSS, JS)
        ──GET /api/cv────────►         ──► src/cv-data.js
        ──POST /api/chat─────►         ──► LLM API (or demo replies)
Render  ──GET /healthz───────►         ──► { status: "ok" }
```

## Quick start

> **Do not double-click `public/index.html`.** The page uses absolute asset
> paths and talks to the `/api` backend, so opening it as a `file://` document
> shows only unstyled text. It must be served by the Node app.

```bash
cd cv-chatbot
npm install
cp .env.example .env
npm run dev
```

**macOS shortcut:** double-click **`start.command`** to start the server and
open the page. Keep the Terminal window open while using it; double-click
**`stop.command`** or press `Ctrl+C` to stop. If the server is already
running, `start.command` only opens the browser.

Open <http://localhost:3000>. If that port is already taken (for example by
Grafana), use `PORT=3100 npm run dev` and open
<http://localhost:3100>. Without an API key the chatbot uses demo replies.
Add a key to `.env` to enable the real assistant:

```bash
OPENAI_API_KEY=...
# Gemini example (free key from https://aistudio.google.com):
OPENAI_MODEL=gemini-3.1-flash-lite
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
```

For OpenAI, use `OPENAI_MODEL=gpt-4o-mini` and
`OPENAI_BASE_URL=https://api.openai.com/v1` instead.

> `.env` is git-ignored. Never commit API keys.

## Make it your CV

Everything lives in **`src/cv-data.js`**. Do not edit the CV text in
`public/index.html`: `app.js` replaces those placeholders with data from
`/api/cv` when the page loads.

| Field | What it controls |
| --- | --- |
| `name`, `title`, `summary` | Hero section and page title |
| `email`, `links`, `location` | Contact row |
| `availability` | Status text in the header |
| `experience`, `projects`, `education` | Main CV sections |
| `skills`, `languages` | Sidebar sections |
| `chat.greeting`, `chat.suggestions` | Chat widget copy |

With `npm run dev`, the server restarts automatically when this file changes;
just refresh the browser. With `npm start`, restart it manually. The chatbot
system prompt is generated from the same object, so no second copy of your CV
is needed.

## API

### `GET /healthz`

Used by Render's health check and by the UI to show the chat mode.

```json
{ "status": "ok", "service": "cv-chatbot", "uptime": 42, "chat": "demo", "commit": "local" }
```

### `GET /api/cv`

Returns the CV object from `src/cv-data.js`.

### `POST /api/chat`

```json
{
  "messages": [
    { "role": "user", "content": "What are your skills?" }
  ]
}
```

```json
{ "reply": "Languages: JavaScript, TypeScript…", "source": "demo" }
```

`source` is `"llm"` when the provider answered, `"demo"` otherwise.
Errors return `{ "error": "..." }` with `400`, `429` or `502`.

The endpoint accepts at most 12 messages, trims each to 2,000 characters, and
ignores any role other than `user` / `assistant`. It is limited to 20 requests
per minute per IP.

## Render key vs chatbot key

These are two different things:

- **Render API key** — only needed if you want to automate Render itself
  (Render CLI or Render REST API). You do **not** need one for this project.
- **LLM API key** (`OPENAI_API_KEY`) — what the chatbot uses to generate
  replies. Get it from OpenAI, OpenRouter, Groq or Google Gemini, then paste it
  into the Render service's **Environment** tab. **Render does not provide
  this key.**

Without `OPENAI_API_KEY`, the site still deploys and the chat uses the built-in
demo replies. That is fine for checking the deployment, but it is not a real
AI answer.

## Deploy to Render

### Option A — Blueprint (recommended)

1. Push this folder to a GitHub repository.
2. In Render: **New → Blueprint**, connect the repository.
3. Render reads `render.yaml`, creates the web service and asks for
   `OPENAI_API_KEY` (leave it empty to stay in demo mode).
4. Deploy. Render checks `/healthz` before routing traffic.

### Option B — Manual web service

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Build command | `npm ci --omit=dev` |
| Start command | `npm start` |
| Health check path | `/healthz` |
| Environment | `NODE_VERSION=22.12.0`, `NODE_ENV=production`, optional LLM vars |

Render provides `PORT` automatically; the server already listens on
`process.env.PORT` and `0.0.0.0`.

### Docker instead of the native runtime

The included `Dockerfile` builds a small production image:

```bash
docker build -t cv-chatbot .
docker run --rm -p 10000:10000 -e PORT=10000 cv-chatbot
```

To use it on Render, change `runtime: node` in `render.yaml` to
`runtime: docker`, then remove `buildCommand` and `startCommand` (or set
`dockerfilePath: ./Dockerfile`).

## Tests and CI

```bash
npm test
```

Tests cover the health check, CV endpoint, page delivery, demo chat, prompt
grounding, input validation and API 404s. `.github/workflows/ci.yml` runs the
tests and a Docker build on every push to `main` and on pull requests.

## Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | On Render (auto) | `3000` | HTTP port |
| `NODE_VERSION` | No | `22.12.0` | Node version used by Render (set in `render.yaml`) |
| `NODE_ENV` | Recommended | — | Enables production caching; hides error details |
| `OPENAI_API_KEY` | No | — | Enables real LLM replies |
| `OPENAI_MODEL` | No | `gemini-3.1-flash-lite` | Model name |
| `OPENAI_BASE_URL` | No | Gemini OpenAI-compatible URL | Any OpenAI-compatible endpoint |
| `RENDER_GIT_COMMIT` | Auto on Render | — | Short commit shown by `/healthz` |

## Assignment checklist

Use this as the frame, then make it yours:

- [ ] Replace the placeholder content in `src/cv-data.js` with your real CV.
- [ ] Change the page title, description and favicon if you like.
- [ ] Push the project to a public GitHub repository.
- [ ] Deploy with the Render Blueprint and confirm `/healthz` is green.
- [ ] Add a real `OPENAI_API_KEY` in Render (never in the repo) and test a few
      questions. Keep demo mode as a fallback for the presentation.
- [ ] Confirm the page works on a phone width and that `Ctrl/Cmd + P` produces
      a clean PDF.
- [ ] Take a screenshot of the deployed site and the chat in action.
- [ ] Write the short report: architecture, deployment steps, environment
      variables, CI, health check and one thing you would improve.
- [ ] Optional DevOps extras: custom domain, branch-based preview environment,
      uptime monitor on `/healthz`, or a second Docker-based service.

## Notes and limits

- Chat history is **not stored**; it lives in the browser tab only.
- The in-memory rate limiter is per instance. A multi-instance deployment
  would need Redis or another shared store.
- The CV content is sent to the LLM provider on each chat request. Use a
  provider and data policy you are comfortable with.
- Free Render services sleep after inactivity; the first request after a
  sleep can take a few seconds.

## Project structure

```
cv-chatbot/
├── public/
│   ├── index.html        # CV shell + chat widget markup
│   ├── styles.css        # Design, responsive and print styles
│   ├── app.js            # Renders the CV, drives the chat
│   └── favicon.svg
├── src/
│   ├── server.js         # Express app, routes, health check, rate limit
│   ├── chat.js           # System prompt, LLM call, demo fallback
│   └── cv-data.js        # ← edit your CV here
├── test/server.test.js
├── .github/workflows/ci.yml
├── Dockerfile
├── render.yaml
├── start.command        # macOS: double-click to run the site
├── stop.command         # macOS: double-click to stop the server
├── REPORT_TEMPLATE.md   # optional outline for the written report
└── .env.example
```
