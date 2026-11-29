// Static catalogue of tech roles — browsable grid on /careers and the goal dropdown on /onboarding.
import type { RoleInfo } from "./types";

export const ROLES: RoleInfo[] = [
  { title: "AI/ML Engineer", oneLiner: "Build and deploy machine-learning models inside real products.",
    coreSkills: ["Python", "Statistics", "Linear Algebra", "ML fundamentals", "scikit-learn", "Deep Learning"] },
  { title: "Data Scientist", oneLiner: "Find answers in data with statistics, experiments and models.",
    coreSkills: ["Python", "pandas", "Statistics", "SQL", "Data visualisation", "ML fundamentals"] },
  { title: "Data Analyst", oneLiner: "Turn business data into reports and dashboards that drive decisions.",
    coreSkills: ["SQL", "Excel", "Python", "Statistics", "Power BI / Tableau"] },
  { title: "Full Stack Developer", oneLiner: "Build complete web apps — UI, APIs and databases.",
    coreSkills: ["HTML/CSS", "JavaScript", "React", "Node.js", "REST APIs", "Databases", "Git"] },
  { title: "Frontend Developer", oneLiner: "Craft fast, accessible, beautiful user interfaces for the web.",
    coreSkills: ["HTML/CSS", "JavaScript", "TypeScript", "React", "Responsive design", "Git"] },
  { title: "Backend Developer", oneLiner: "Design the APIs, databases and services that power apps.",
    coreSkills: ["Java / Node.js / Python", "REST APIs", "SQL", "System design basics", "Git"] },
  { title: "Mobile App Developer", oneLiner: "Build Android and iOS apps people use every day.",
    coreSkills: ["Kotlin / Swift or Flutter", "UI design", "REST APIs", "Local storage", "Git"] },
  { title: "Cloud Engineer", oneLiner: "Run and scale applications on AWS, Azure or GCP.",
    coreSkills: ["Linux", "Networking", "AWS / Azure / GCP", "Docker", "Scripting"] },
  { title: "DevOps Engineer", oneLiner: "Automate building, testing and shipping software reliably.",
    coreSkills: ["Linux", "Git", "CI/CD", "Docker", "Kubernetes", "Scripting"] },
  { title: "Cybersecurity Analyst", oneLiner: "Protect systems and data from attacks and find vulnerabilities.",
    coreSkills: ["Networking", "Linux", "Security fundamentals", "Web security (OWASP)", "Scripting"] },
  { title: "UI/UX Designer", oneLiner: "Research users and design intuitive product experiences.",
    coreSkills: ["User research", "Wireframing", "Figma", "Visual design", "Prototyping"] },
  { title: "Game Developer", oneLiner: "Build games and interactive experiences with game engines.",
    coreSkills: ["C# / C++", "Unity / Unreal", "Game physics basics", "Maths for games", "Git"] },
];

export const ROLE_TITLES = ROLES.map((r) => r.title);

export function findRole(title: string | null | undefined): RoleInfo | undefined {
  if (!title) return undefined;
  const t = title.toLowerCase();
  return ROLES.find((r) => r.title.toLowerCase() === t);
}
