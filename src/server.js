import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";
import { cv } from "./cv-data.js";
import { generateReply } from "./chat.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "..", "public");
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

export const app = express();

app.disable("x-powered-by");
// Render terminates TLS in front of the app, so trust its forwarded IP header.
app.set("trust proxy", 1);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "base-uri 'self'",
      "connect-src 'self'",
      "font-src 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "img-src 'self' data:",
      "script-src 'self'",
      "style-src 'self'",
    ].join("; "),
  );
  next();
});

app.use(express.json({ limit: "32kb" }));

// Small request log for the API only — handy when reading Render logs.
app.use((req, res, next) => {
  if (!req.path.startsWith("/api/")) return next();
  const startedAt = performance.now();
  res.on("finish", () => {
    const ms = Math.round(performance.now() - startedAt);
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${ms}ms)`);
  });
  next();
});

/* ------------------------------------------------------------------ */
/* Simple in-memory rate limit: 20 chat requests per minute per IP.    */
/* Good enough for one small Render instance; use a shared store if    */
/* you ever scale to multiple instances.                               */
/* ------------------------------------------------------------------ */
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const requestLog = new Map();

function isRateLimited(key) {
  const now = Date.now();
  const recent = (requestLog.get(key) ?? []).filter(
    (timestamp) => now - timestamp < RATE_WINDOW_MS,
  );

  if (recent.length >= RATE_LIMIT) {
    requestLog.set(key, recent);
    return true;
  }

  recent.push(now);
  requestLog.set(key, recent);
  return false;
}

const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, timestamps] of requestLog) {
    if (timestamps.every((timestamp) => now - timestamp >= RATE_WINDOW_MS)) {
      requestLog.delete(key);
    }
  }
}, RATE_WINDOW_MS);
cleanup.unref();

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

app.get("/healthz", (req, res) => {
  res.json({
    status: "ok",
    service: "cv-chatbot",
    uptime: Math.round(process.uptime()),
    chat: process.env.OPENAI_API_KEY ? "llm" : "demo",
    commit: process.env.RENDER_GIT_COMMIT?.slice(0, 7) ?? "local",
  });
});

app.get("/api/cv", (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=300");
  res.json(cv);
});

app.post("/api/chat", async (req, res, next) => {
  const messages = sanitizeMessages(req.body?.messages);

  if (!messages) {
    return res.status(400).json({
      error: "Send a JSON body with a non-empty `messages` array.",
    });
  }

  if (isRateLimited(req.ip)) {
    res.setHeader("Retry-After", "60");
    return res.status(429).json({
      error: "Too many messages. Please wait a minute and try again.",
    });
  }

  try {
    const result = await generateReply(messages, cv, process.env);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.use(
  express.static(publicDir, {
    maxAge: isProduction ? "1h" : 0,
    setHeaders(res, filePath) {
      if (filePath.endsWith(".html")) {
        res.setHeader("Cache-Control", "no-cache");
      }
    },
  }),
);

// Any non-API GET falls back to the single-page CV.
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(publicDir, "index.html"));
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }

  if (error?.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }

  console.error(`[chat] ${error?.message ?? error}`);

  res.status(502).json({
    error: "The assistant is unavailable right now. Please try again.",
    ...(isProduction ? {} : { detail: String(error?.message ?? error) }),
  });
});

function sanitizeMessages(input) {
  if (!Array.isArray(input)) return null;

  const messages = input
    .filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string",
    )
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, 2000),
    }))
    .filter((message) => message.content.length > 0);

  if (messages.length === 0 || messages.at(-1).role !== "user") return null;
  return messages.slice(-12);
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  // No host argument: Node binds dual-stack (IPv4 + IPv6), so both
  // http://127.0.0.1 and http://localhost work in every browser.
  app.listen(PORT, () => {
    console.log(`CV chatbot listening on http://localhost:${PORT}`);
    console.log(
      `Chat mode: ${process.env.OPENAI_API_KEY ? "LLM API" : "demo (no OPENAI_API_KEY)"}`,
    );
  });
}
