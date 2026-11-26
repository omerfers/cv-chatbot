
export const cv = {
  name: "Ömer Faruk Ersakay",
  title: "Management Information Systems Student",
  location: "Istanbul, Türkiye",
  availability: "Open to internships · Summer 2027",
  email: "omersakay001@gmail.com",
  links: [
    { label: "GitHub", url: "https://github.com/yourusername" },
    { label: "LinkedIn", url: "https://linkedin.com/in/yourusername" },
  ],
  summary:
    "I am a management information systems student who enjoys turning ideas into clean, reliable products. I like building local-first tools that work offline, adapt across web, desktop and mobile, and keep the interface out of the way.",

  experience: [
    {
      role: "Software Development Intern",
      company: "Six Seven Tech Company",
      period: "Jun 2026 — Aug 2026",
      location: "Istanbul, Türkiye",
      bullets: [
        "Built an internal dashboard with React and TypeScript that replaced a manual spreadsheet workflow.",
        "Added a REST endpoint and caching layer in Node.js, reducing average response time from 800 ms to 180 ms.",
        "Wrote integration tests and documented the deployment steps so the team could ship on Fridays without fear.",
      ],
    }
    
    
  ],

  projects: [
    {
      name: "CV Chatbot",
      description:
        "This project: a responsive CV website with an AI assistant that answers questions using only the CV content. Deployed on Render with a health check, environment-based secrets and a CI pipeline.",
      tags: ["Node.js", "Express", "OpenAI API", "Docker", "Render"],
      link: "https://github.com/yourusername/cv-chatbot",
    },
    {
      name: "Campus Marketplace",
      description:
        "A second-hand marketplace for students with listings, filters and image uploads. Built as a team project; I owned the React frontend and the Supabase data model.",
      tags: ["React", "TypeScript", "Supabase", "Tailwind CSS"],
      link: "https://github.com/yourusername/campus-marketplace",
    },
    {
      name: "Weather Dashboard",
      description:
        "A small vanilla JavaScript dashboard that compares a five-day forecast across three cities, with graceful error states when the weather API is unavailable.",
      tags: ["JavaScript", "REST API", "CSS"],
      link: "https://github.com/yourusername/weather-dashboard",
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
        "EPUB / PDF rendering",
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
      degree: "",
      school: "Your University",
      period: "2024 — 2028 (expected)",
      detail: "GPA 3.20 / 4.00 ",
      courses:
        "Data Structures, Algorithms, Databases, Operating Systems, Computer Networks, Web Development",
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
      "Hi! I'm the assistant for this CV. Ask me about experience, projects, skills or how to get in touch.",
    suggestions: [
      "What is your experience?",
      "Which projects are you proud of?",
      "What are your skills?",
      "How can I contact you?",
    ],
  },
};
