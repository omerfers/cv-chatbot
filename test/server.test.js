import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { app } from "../src/server.js";

let server;
let baseUrl;

before(async () => {
  // Force demo mode so tests never call a real LLM provider.
  delete process.env.OPENAI_API_KEY;

  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

test("GET /healthz reports a healthy service", async () => {
  const response = await fetch(`${baseUrl}/healthz`);
  assert.equal(response.status, 200);

  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.service, "cv-chatbot");
  assert.equal(body.chat, "demo");
});

test("GET /api/cv returns the CV data", async () => {
  const response = await fetch(`${baseUrl}/api/cv`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /application\/json/);

  const body = await response.json();
  assert.equal(typeof body.name, "string");
  assert.ok(Array.isArray(body.experience));
  assert.ok(Array.isArray(body.projects));
  assert.ok(body.chat.suggestions.length > 0);
});

test("GET / serves the CV page", async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);

  const html = await response.text();
  assert.match(html, /Ask the CV/);
  assert.match(html, /app\.js/);
});

test("POST /api/chat answers in demo mode without an API key", async () => {
  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "user", content: "What are your skills?" }],
    }),
  });

  assert.equal(response.status, 200);

  const body = await response.json();
  assert.equal(body.source, "demo");
  assert.match(body.reply, /React/);
  assert.match(body.reply, /Grafana/);
});

test("POST /api/chat rejects an empty message list", async () => {
  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [] }),
  });

  assert.equal(response.status, 400);
});

test("POST /api/chat requires the last message to be from the user", async () => {
  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "assistant", content: "Hello!" }],
    }),
  });

  assert.equal(response.status, 400);
});

test("unknown API routes return JSON 404", async () => {
  const response = await fetch(`${baseUrl}/api/nope`);
  assert.equal(response.status, 404);

  const body = await response.json();
  assert.equal(body.error, "Not found.");
});
