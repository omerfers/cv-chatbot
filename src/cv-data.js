
export const cv = {
  name: "Ömer Faruk Ersakay",
  title: "Management Information Systems Student",
  location: "Istanbul, Türkiye",
  availability: "Open to internships",
  email: "omersakay001@gmail.com",
  links: [{ label: "GitHub", url: "https://github.com/omerfers" }],
  summary:
    "I am a Management Information Systems student who enjoys building clean, reliable products and learning by shipping real projects.",

  experience: [],

  projects: [],

  skills: [
    {
      group: "Frontend",
      items: ["React", "Next.js", "Tailwind CSS", "Accessible UI"],
    },
    {
      group: "Local-first",
      items: [
        "IndexedDB",
        "Offline persistence",
        "Full-text search",
        "Annotations",
      ],
    },
    {
      group: "Platforms",
      items: ["Electron", "Capacitor", "PWA", "Android packaging"],
    },
    {
      group: "Integrations",
      items: [
        "REST APIs",
        "Translation services",
        "Dictionary APIs",
        "Audio previews",
      ],
    },
    {
      group: "DevOps",
      items: ["Docker", "GitHub Actions", "Shell scripting", "Git"],
    },
    {
      group: "Visualization",
      items: ["Grafana panel plugins", "Grafana data sources", "Dashboards"],
    },
  ],

  education: [
    {
      degree: "Management Information Systems",
      school: "Boğaziçi University",
      period: "2024 — 2028 (expected)",
      detail: "GPA 3.20 / 4.00",
      courses: "",
    },
  ],

  languages: [
    { name: "Turkish", level: "Native" },
    { name: "English", level: "Advanced (C1)" },
  ],

  /**
   * Copy used by the chat widget. Feel free to rewrite the greeting and the
   * suggested questions to match your own CV.
   */
  chat: {
    greeting:
      "Hi! I'm the assistant for this CV. Ask me about skills, education or how to get in touch.",
    suggestions: [
      "What are your skills?",
      "Where do you study?",
      "How can I contact you?",
    ],
  },
};
