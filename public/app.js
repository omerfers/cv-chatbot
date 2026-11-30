const $ = (selector, root = document) => root.querySelector(selector);

const state = {
  cv: null,
  messages: [],
  busy: false,
  greeted: false,
};

const chatPanel = $("#chat-panel");
const chatToggle = $("#chat-toggle");
const chatInput = $("#chat-input");
const chatForm = $("#chat-form");
const chatSend = $("#chat-send");
const chatMessages = $("#chat-messages");
const chatSuggestions = $("#chat-suggestions");

/* ------------------------------------------------------------------ */
/* Tiny DOM helper                                                     */
/* ------------------------------------------------------------------ */
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, value);
    }
  }

  for (const child of children.flat()) {
    if (child === undefined || child === null) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  return node;
}

function initials(name) {
  return String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function toggleSection(listSelector, hasContent) {
  const list = $(listSelector);
  const section = list?.closest("section");
  if (section) section.hidden = !hasContent;
}

function hasVisibleSection(column) {
  return Boolean(
    column &&
      Array.from(column.querySelectorAll(":scope > section")).some(
        (section) => !section.hidden,
      ),
  );
}

function adjustLayout() {
  const main = $(".main-column");
  const side = $(".side-column");
  const layout = $(".layout");
  const mainVisible = hasVisibleSection(main);
  const sideVisible = hasVisibleSection(side);

  if (main) main.hidden = !mainVisible;
  if (side) side.hidden = !sideVisible;
  if (layout) {
    layout.classList.toggle("layout--single", sideVisible && !mainVisible);
  }
}

/* ------------------------------------------------------------------ */
/* Render the CV from /api/cv                                          */
/* ------------------------------------------------------------------ */
function renderCv(cv) {
  document.title = `${cv.name} — CV`;

  $("#monogram").textContent = initials(cv.name);
  $("#name").textContent = cv.name;
  $("#title").textContent = cv.title;
  $("#summary").textContent = cv.summary;

  const availability = $("#availability");
  availability.replaceChildren(
    h("span", { class: "availability-dot", "aria-hidden": "true" }),
    document.createTextNode(cv.availability ?? "Open to opportunities"),
  );

  const contact = $("#contact");
  contact.replaceChildren(
    h("a", {
      class: "contact-chip contact-chip--primary",
      href: `mailto:${cv.email}`,
      text: cv.email,
    }),
    ...(cv.links ?? []).map((link) =>
      h("a", {
        class: "contact-chip",
        href: link.url,
        target: "_blank",
        rel: "noreferrer",
        text: link.label,
      }),
    ),
    cv.location
      ? h("span", { class: "contact-chip contact-chip--plain", text: cv.location })
      : null,
  );

  $("#experience-list").replaceChildren(
    ...cv.experience.map((item) =>
      h(
        "article",
        { class: "entry" },
        h(
          "div",
          { class: "entry-head" },
          h(
            "div",
            { class: "entry-main" },
            h("h3", { text: item.role }),
            h("p", {
              class: "entry-org",
              text: [item.company, item.location].filter(Boolean).join(" · "),
            }),
          ),
          h("p", { class: "entry-period", text: item.period }),
        ),
        item.bullets?.length
          ? h(
              "ul",
              { class: "bullets" },
              ...item.bullets.map((bullet) => h("li", { text: bullet })),
            )
          : null,
      ),
    ),
  );

  $("#projects-list").replaceChildren(
    ...cv.projects.map((project) =>
      h(
        "article",
        { class: "entry entry--project" },
        h(
          "div",
          { class: "entry-head" },
          h("h3", { text: project.name }),
          project.link
            ? h("a", {
                class: "project-link",
                href: project.link,
                target: "_blank",
                rel: "noreferrer",
                "aria-label": `Open ${project.name}`,
                text: "View project ↗",
              })
            : null,
        ),
        h("p", { class: "project-description", text: project.description }),
        project.tags?.length
          ? h(
              "ul",
              { class: "tags" },
              ...project.tags.map((tag) => h("li", { class: "tag", text: tag })),
            )
          : null,
      ),
    ),
  );

  $("#skills-list").replaceChildren(
    ...cv.skills.map((group) =>
      h(
        "div",
        { class: "skill-group" },
        h("h3", { class: "skill-label", text: group.group }),
        h(
          "ul",
          { class: "tags" },
          ...group.items.map((item) => h("li", { class: "tag", text: item })),
        ),
      ),
    ),
  );

  $("#education-list").replaceChildren(
    ...cv.education.map((item) =>
      h(
        "article",
        { class: "edu" },
        h("h3", { class: "entry-role", text: item.degree }),
        item.school ? h("p", { class: "entry-org", text: item.school }) : null,
        item.period
          ? h("p", { class: "entry-period entry-period--inline", text: item.period })
          : null,
        item.detail ? h("p", { class: "muted", text: item.detail }) : null,
        item.courses ? h("p", { class: "coursework", text: item.courses }) : null,
      ),
    ),
  );

  $("#languages-list").replaceChildren(
    ...cv.languages.map((language) =>
      h(
        "li",
        { class: "language" },
        h("span", { text: language.name }),
        h("span", { class: "language-level", text: language.level }),
      ),
    ),
  );

  toggleSection("#experience-list", cv.experience.length > 0);
  toggleSection("#projects-list", cv.projects.length > 0);
  toggleSection("#skills-list", cv.skills.length > 0);
  toggleSection("#education-list", cv.education.length > 0);
  toggleSection("#languages-list", cv.languages.length > 0);
  adjustLayout();
}

/* ------------------------------------------------------------------ */
/* Chat widget                                                         */
/* ------------------------------------------------------------------ */
function addMessage(role, content) {
  const message = h(
    "div",
    { class: `message message--${role}` },
    h("div", { class: "bubble", text: content }),
  );
  chatMessages.append(message);
  scrollChat();
  return message;
}

function addTyping() {
  const message = h(
    "div",
    { class: "message message--assistant message--typing" },
    h(
      "div",
      { class: "bubble bubble--typing", role: "status", "aria-label": "Assistant is typing" },
      h("span", { "aria-hidden": "true" }),
      h("span", { "aria-hidden": "true" }),
      h("span", { "aria-hidden": "true" }),
    ),
  );
  chatMessages.append(message);
  scrollChat();
  return message;
}

function scrollChat() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function setBusy(busy) {
  state.busy = busy;
  chatSend.disabled = busy;
  chatPanel.setAttribute("aria-busy", String(busy));
}

function setChatMode(source) {
  const label = $("#chat-mode");
  if (source === "llm") {
    label.textContent = "AI API connected";
    label.title = "Replies are generated by the configured LLM API.";
  } else {
    label.textContent = "demo mode";
    label.title =
      "Add OPENAI_API_KEY to the environment to enable AI-generated replies.";
  }
}

async function sendMessage(rawText) {
  const text = String(rawText ?? "").trim().slice(0, 1000);
  if (!text || state.busy) return;

  addMessage("user", text);
  state.messages.push({ role: "user", content: text });
  chatSuggestions.classList.add("is-hidden");
  chatInput.value = "";
  setBusy(true);

  const typing = addTyping();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: state.messages.slice(-12) }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }

    typing.remove();
    addMessage("assistant", data.reply);
    state.messages.push({ role: "assistant", content: data.reply });
    if (data.source) setChatMode(data.source);
  } catch (error) {
    typing.remove();
    console.error("Chat request failed:", error);
    addMessage(
      "assistant",
      `Sorry, I could not answer that right now. Please try again in a moment${
        state.cv ? ` or email ${state.cv.email}` : ""
      }.`,
    );
  } finally {
    setBusy(false);
    chatInput.focus();
  }
}

function ensureGreeting() {
  if (state.greeted || !state.cv) return;
  addMessage("assistant", state.cv.chat.greeting);
  state.greeted = true;
}

function openChat() {
  chatPanel.classList.add("is-open");
  chatPanel.inert = false;
  chatPanel.setAttribute("aria-hidden", "false");
  chatToggle.setAttribute("aria-expanded", "true");
  ensureGreeting();
  window.setTimeout(() => chatInput.focus(), 220);
}

function closeChat() {
  chatPanel.classList.remove("is-open");
  chatPanel.inert = true;
  chatPanel.setAttribute("aria-hidden", "true");
  chatToggle.setAttribute("aria-expanded", "false");
  chatToggle.focus();
}

function setupChat(cv) {
  chatSuggestions.replaceChildren(
    ...cv.chat.suggestions.map((suggestion) => {
      const button = h("button", {
        type: "button",
        class: "suggestion",
        text: suggestion,
      });
      button.addEventListener("click", () => sendMessage(suggestion));
      return button;
    }),
  );
}

chatToggle.addEventListener("click", () => {
  if (chatPanel.classList.contains("is-open")) closeChat();
  else openChat();
});

$("#chat-close").addEventListener("click", closeChat);

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(chatInput.value);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && chatPanel.classList.contains("is-open")) {
    closeChat();
  }
});

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */
async function init() {
  try {
    const [cvResponse, healthResponse] = await Promise.all([
      fetch("/api/cv"),
      fetch("/healthz").catch(() => null),
    ]);

    if (!cvResponse.ok) throw new Error(`CV request failed (${cvResponse.status})`);
    state.cv = await cvResponse.json();

    renderCv(state.cv);
    setupChat(state.cv);

    if (healthResponse?.ok) {
      const health = await healthResponse.json().catch(() => null);
      if (health?.chat) setChatMode(health.chat);
    }

    if (chatPanel.classList.contains("is-open")) ensureGreeting();

    // Deep link for demos and screenshots: /?chat=open
    if (new URLSearchParams(window.location.search).get("chat") === "open") {
      openChat();
    }
  } catch (error) {
    console.error("Could not load CV:", error);
    $("#summary").textContent =
      "The CV could not be loaded. Check that the server is running and refresh the page.";
    $("#availability").textContent = "Data unavailable";
    chatInput.disabled = true;
    chatSend.disabled = true;
  }
}

init();
