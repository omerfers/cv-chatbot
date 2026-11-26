# Render-Based DevOps Assignment — Report

> Replace the prompts in brackets. Keep the report short (2–3 pages) and
> specific: what you built, how it is deployed, and what you learned.

**Name:** [Your full name]
**Student ID:** [Number]
**Repository:** [GitHub URL]
**Live URL:** [https://….onrender.com]

## 1. What I built

[One short paragraph: a CV webpage with a chat assistant that answers questions
about the CV. Mention the target user and the main features.]

## 2. Architecture

[Describe the request flow and include this diagram, updated if your version
differs.]

```
Browser
  ├── GET /            → Express → public/ (HTML, CSS, JS)
  ├── GET /api/cv      → Express → src/cv-data.js
  └── POST /api/chat   → Express → LLM API
Render health check
  └── GET /healthz     → { status: "ok" }
```

**Key decisions:** [Why a single service instead of separate frontend/backend?
Why this provider? Why a demo fallback?]

## 3. API integration

- Endpoint: `POST /api/chat`
- Provider / model: [OpenAI / OpenRouter / Groq / …] — [model]
- Secret handling: `OPENAI_API_KEY` is set in Render's Environment tab and is
  never committed.
- Guardrails: [CV-only system prompt, input length limits, 12-message history
  cap, 20 requests/minute rate limit, generic error messages.]
- Demo fallback: [Explain how it behaves without a key.]

## 4. Deployment on Render

1. [Push the repository to GitHub.]
2. [Create a Blueprint / web service.]
3. [Build command, start command, health check path.]
4. [Environment variables set.]
5. [First deploy result and any issue you fixed.]

**Health check:** [Paste the JSON from `/healthz` or a screenshot.]
**Cold start:** [What happens on the free plan after inactivity?]

## 5. DevOps practices

| Practice | Where it appears |
| --- | --- |
| Infrastructure as code | `render.yaml` |
| Secret management | Render environment variables |
| Health checks | `/healthz` + Render health check path |
| CI | `.github/workflows/ci.yml` (tests + Docker build) |
| Containerization | `Dockerfile` (non-root user, production deps, health check) |
| Observability | Request log lines and health metadata |
| Security | CSP and other headers, input validation, rate limiting |

## 6. Demo

[Add 2–3 screenshots: the deployed CV, the chat answering a question, and the
Render dashboard showing a healthy deploy. Briefly describe what each shows.]

## 7. Problems and lessons

[What broke? Examples: wrong port binding, missing environment variable, cold
start, CSP blocking a resource, rate-limit edge case. How did you diagnose and
fix it?]

## 8. What I would improve next

[Three concrete ideas: persistent chat history, shared rate-limit store,
custom domain, preview environments, monitoring, tests for the LLM path…]
