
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

  projects: [
    {
      name: "CV Chatbot",
      description:
        "A CV website with an AI assistant that answers questions using only the CV content. Built with Node.js and Express, deployed on Render with a health check and CI.",
      tags: ["Node.js", "Express", "Render", "GitHub Actions"],
      link: "https://github.com/omerfers/cv-chatbot",
    },
  ],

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
      school: "",
      period: "",
      detail: "",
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
      "Hi! I'm the assistant for this CV. Ask me about skills, the project or how to get in touch.",
    suggestions: [
      "What are your skills?",
      "What is this project?",
      "How can I contact you?",
    ],
  },
};
