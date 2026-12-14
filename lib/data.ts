export const PROFILE = {
  name: "Arun Kallam",
  fullName: "Arun Teja Reddy Kallam",
  email: "akallam04@gmail.com",
  location: "Tempe, AZ",
  github: "https://github.com/akallam04",
  githubUser: "akallam04",
  linkedin: "https://linkedin.com/in/akallam3",
  resume: "/resume.pdf",
  site: "https://arunkallam.com",
  domain: "arunkallam.com",
  repo: "https://github.com/akallam04/arun-portfolio",
  availability: "Open to new grad SWE and AI roles. Graduating in May 2027.",
  open: "Open to new grad SWE and AI roles",
  school: "CS @ Arizona State '27",
  jobTitle: "Software Engineer",
  employer: "ProfessorDM Technologies Inc.",
} as const;

export const HOME = {
  hello: "Hi, I'm",
  first: "Arun",
  last: "Kallam",
  role: "Software Engineer at ProfessorDM",
  lede: "I build AI agents and test whether they really work.",
  status: {
    title: "Class of 2027, Arizona State",
    text: "Open to new grad SWE and AI roles. I'll bring the agents and the tests.",
    from: "Aug 2023",
    to: "May 2027",
  },
} as const;

/** School runs from mid-August 2023 to mid-May 2027. Month-level precision is all the site shows. */
export const SCHOOL = {
  start: Date.UTC(2023, 7, 15),
  end: Date.UTC(2027, 4, 15),
} as const;

export function schoolProgress(now: number) {
  return Math.min(1, Math.max(0, (now - SCHOOL.start) / (SCHOOL.end - SCHOOL.start)));
}

export type LinkIcon = "demo" | "code" | "doc" | "results" | "release" | "test";

export type ProjectLink = { label: string; href: string; icon: LinkIcon };

export type ProofCard = { label: string; value: string; text: string; short: string };

export type MainProjectId = "shopify" | "oversold" | "shortfall";

export type MainProject = {
  id: MainProjectId;
  repo: string;
  name: string;
  subtitle: string;
  built: string;
  hook: string;
  line?: string;
  links: ProjectLink[];
  demo: string;
  stageLabel: string;
  stageSummary: string;
  cards: ProofCard[];
  tech: string[];
  extra?: string[];
  cost?: string;
  guarantees?: string[];
  credit?: string;
};

export const SHOPIFY: MainProject = {
  id: "shopify",
  repo: "shopify-support-agent",
  name: "Shopify AI Support Agent",
  subtitle: "An AI agent that handles a Shopify store's support chats",
  built: "Built Jul to Oct 2026",
  hook: "It changes nothing until the customer clearly says yes.",
  line: "It answers product and policy questions with RAG and cancels orders, changes addresses and starts returns via tool calls to a 6-tool MCP server over Shopify's GraphQL API.",
  links: [
    { label: "Live demo", href: "https://shopify-support-agent.vercel.app", icon: "demo" },
    { label: "Code", href: "https://github.com/akallam04/shopify-support-agent", icon: "code" },
    {
      label: "How it's tested",
      href: "https://github.com/akallam04/shopify-support-agent#the-headline",
      icon: "test",
    },
  ],
  demo: "Try the demo",
  stageLabel: "The eval, 200 simulated chats per setting",
  stageSummary:
    "One dot per simulated chat, 200 per setting. With prompt-only rules, 42 of 200 chats had an unsafe change. With the code-enforced confirmation gate, 0 of 200 did. Safe resolution: 75.5% with prompt-only rules, 95% with the gate in code. Then the model switch: cost per resolved chat went from $0.0132 on Claude Haiku 4.5 to $0.0007 on Claude Haiku 5.5, after Haiku 5.5 passed the same eval. A second mode, Try the gate, is a simplified support chat where you pick the customer's reply.",
  cards: [
    {
      label: "With the gate in code",
      value: "0 of 200",
      text: "simulated chats had an unsafe change, down from 42 with prompt-only rules.",
      short: "chats with an unsafe change once the gate was in code, down from 42 with prompt-only rules",
    },
    {
      label: "Safe resolution",
      value: "95%",
      text: "with the gate in code, up from 75.5% with prompt-only rules.",
      short: "safe resolution, up from 75.5%",
    },
    {
      label: "Cost per resolved chat",
      value: "$0.0007",
      text: "on Claude Haiku 5.5, down from $0.0132 on Haiku 4.5. The switch came after Haiku 5.5 passed the same eval.",
      short: "per resolved chat on Claude Haiku 5.5, down from $0.0132",
    },
  ],
  tech: ["Python", "LangGraph", "FastAPI", "Claude API", "MCP", "ChromaDB", "AWS"],
  extra: ["600+ pytest and Playwright tests in CI"],
  guarantees: [
    "Nothing changes until you say yes",
    "Store policy is enforced in code",
    "Facts come from the store",
  ],
};

export const OVERSOLD: MainProject = {
  id: "oversold",
  repo: "oversold",
  name: "Oversold",
  subtitle: "Race-condition tester for e-commerce checkouts",
  built: "Built Oct to Dec 2026",
  hook: "Tests whether a store can sell more than it has in stock.",
  links: [
    {
      label: "Walkthrough",
      href: "https://github.com/akallam04/oversold/blob/main/docs/walkthrough.md",
      icon: "doc",
    },
    { label: "Code", href: "https://github.com/akallam04/oversold", icon: "code" },
    {
      label: "Results",
      href: "https://github.com/akallam04/oversold/blob/main/results/README.md",
      icon: "results",
    },
    {
      label: "Release",
      href: "https://github.com/akallam04/oversold/releases/latest",
      icon: "release",
    },
  ],
  demo: "Watch the race",
  stageLabel: "Two oversell bugs, replayed from saved runs",
  stageSummary:
    "Two scenarios from saved runs. Last unit, two servers: a shop has 1 item left. Shopper A and Shopper B send Place order to two servers within 0.01 ms of each other, and both get Order confirmed at 127 ms, so the shared database ends with 2 orders for 1 item. As released, this happened in 30 of 30 runs on Medusa 2.19.0, 28 of 30 on 2.21.2, 29 of 30 on 2.22.0 and 30 of 30 on 2.23.1. With community fix #17420 on 2.22.0, 0 of 30. Multi-line cart: a cart needing 8 units with 6 in stock was accepted in 30 of 30 runs on each release. With community fix #16961 on 2.22.0, 0 of 30. A contributor's combined fix took both to 0 of 30 on 2.23.1, and no check failed in any of its 450 runs.",
  cards: [
    {
      label: "Jepsen-style Go harness",
      value: "4,020",
      text: "runs, all rechecked in CI. It races concurrent checkouts on local Medusa copies and checks every request and database row.",
      short: "runs, all rechecked in CI",
    },
    {
      label: "Reproduced two unfixed oversell bugs",
      value: "117 of 120",
      text: "runs where two servers sold the last unit twice with the default in-memory lock. A multi-line cart oversold in 30 of 30 runs on each of four Medusa releases.",
      short: "runs where two servers sold the last unit twice",
    },
    {
      label: "Verified three unmerged community fixes",
      value: "0 failed checks",
      text: "in 450 runs with a contributor's combined fix, shared for testing with Oversold. It stopped both bugs, while the other two fixes stopped only their own bug. All three were built from source.",
      short: "in 450 runs with a contributor's combined fix",
    },
  ],
  tech: ["Go", "PostgreSQL", "Redis", "Docker"],
  credit:
    "The bugs were reported by other people on Medusa's issue tracker, and the fixes were proposed by other developers. Oversold reproduced the bugs and tested the fixes.",
};

const SHORTFALL_COST = "$5.75 spent of a hard $20 cap";

export const SHORTFALL: MainProject = {
  id: "shortfall",
  repo: "shortfall",
  name: "Shortfall",
  subtitle: "LLM agent benchmark for e-commerce race bugs",
  built: "Built Oct to Nov 2026",
  hook: "Can a cheap AI agent reproduce real checkout bugs, and can we trust what it says?",
  line: "A Claude agent reads MedusaJS code and writes race tests that Oversold runs, credited only if the community fix clears the failure.",
  links: [
    {
      label: "Walkthrough",
      href: "https://github.com/akallam04/shortfall/blob/main/WALKTHROUGH.md",
      icon: "doc",
    },
    { label: "Code", href: "https://github.com/akallam04/shortfall", icon: "code" },
    {
      label: "Results",
      href: "https://github.com/akallam04/shortfall/blob/main/RESULTS.md",
      icon: "results",
    },
    {
      label: "Release",
      href: "https://github.com/akallam04/shortfall/releases/latest",
      icon: "release",
    },
  ],
  demo: "Run the credit check",
  stageLabel: "How a test earns credit",
  stageSummary:
    "The credit check: the agent's test runs on the shop as released, where the rule is broken, and on the shop with the community's fix, where the rule held. Only a test that does both counts as reproduced. Trials that reproduced all 3 bug scenarios: test grid with no AI, 10 of 10. Claude Haiku 5.5, 3 of 10. Haiku when it couldn't stop early, 7 of 10. Claude Sonnet 5.5, 9 of 10. The follow-ups were set in advance, and neither gap passed the planned test.",
  cards: [
    {
      label: "Each race scenario",
      value: "7 of 10",
      text: "With no bug report, Claude Haiku 5.5 reproduced each race scenario in 7 of 10 trials for under 2 cents per trial.",
      short: "trials where Claude Haiku 5.5 reproduced each race scenario with no bug report, for under 2 cents per trial",
    },
    {
      label: "All 3 bug scenarios",
      value: "10 of 10",
      text: "trials for a no-AI test grid. Claude Haiku 5.5 covered all 3 bug scenarios in only 3 of 10.",
      short: "trials where a no-AI test grid covered all 3 bug scenarios. Haiku 5.5 did it in 3 of 10.",
    },
    {
      label: "All public",
      value: "16,994 runs",
      text: "CI rebuilds every result from them.",
      short: "all public. CI rebuilds every result from them.",
    },
  ],
  tech: ["Python", "Claude API", "Docker"],
  extra: ["Prompt caching", "Retries", "Crash-safe resume", SHORTFALL_COST],
  cost: SHORTFALL_COST,
};

export const MAIN_PROJECTS: MainProject[] = [SHOPIFY, OVERSOLD, SHORTFALL];

export type MoreProject = {
  id: string;
  repo: string;
  name: string;
  line: string;
  tech: string[];
  code: string;
  live?: { label: string; href: string };
  wide?: boolean;
};

const AUTODATA_TAGLINE = "Fine-tuning data that has to earn its place.";
const AUTODATA_KEEP = "It keeps a question only if a small model struggles and a large model solves it.";

export const OPENAUTODATA = {
  id: "openautodata",
  repo: "ritvikreddygangula/Open-AutoData",
  name: "OpenAutodata",
  badge: "Built at sunhacks, Oct 2026",
  event: "Hacktoberfest Hack Day Tempe x sunhacks",
  tagline: AUTODATA_TAGLINE,
  line: `An open-weight take on Meta FAIR's AutoData loop. ${AUTODATA_KEEP}`,
  phoneLine: `${AUTODATA_TAGLINE} ${AUTODATA_KEEP}`,
  kept: "Kept questions: small model 27.8, large model 84.2 (judge score out of 100)",
  small: 27.8,
  large: 84.2,
  team: "Built with a team of four.",
  part: "My part: Snowflake data lead, agent design, code reviews",
  tech: ["Python", "LangGraph", "Snowflake", "OpenRouter"],
  code: "https://github.com/ritvikreddygangula/Open-AutoData",
  live: { label: "Live demo", href: "https://open-auto-data.vercel.app" },
  steps: ["Challenger", "Verifier", "Small model", "Large model", "Judge", "Gate"],
} as const;

export const MORE_PROJECTS: MoreProject[] = [
  {
    id: "cefr",
    repo: "cefr-qlora-benchmark",
    name: "CEFR QLoRA Benchmark",
    line: "Does a QLoRA fine-tuned Llama 3 8B beat the GPT-4o-mini call my Feedback API makes?",
    tech: ["PyTorch", "QLoRA", "Hugging Face"],
    code: "https://github.com/akallam04/cefr-qlora-benchmark",
    live: { label: "Model", href: "https://huggingface.co/akallam04/Llama-3-8B-cefr-qlora" },
    wide: true,
  },
  {
    id: "goalsetter",
    repo: "goalsetter-plus",
    name: "Goalsetter+",
    line: "Goal tracker with AI-powered SMART goal suggestions and a hand-built SVG analytics dashboard.",
    tech: ["React", "Node.js", "MongoDB Atlas"],
    code: "https://github.com/akallam04/goalsetter-plus",
    live: { label: "Live", href: "https://goalsetter-plus.vercel.app" },
  },
  {
    id: "feedback-api",
    repo: "LLM-Multilingual-Feedback-API",
    name: "LLM Multilingual Feedback API",
    line: "FastAPI service giving language learners corrections, with errors explained in their native language.",
    tech: ["Python", "FastAPI", "Docker"],
    code: "https://github.com/akallam04/LLM-Multilingual-Feedback-API",
  },
  {
    id: "nba",
    repo: "nba-dashboard",
    name: "NBA Teams Dashboard",
    line: "Editorial-style dashboard for all 30 NBA franchises, with team pages and live search.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    code: "https://github.com/akallam04/nba-dashboard",
    live: { label: "Live", href: "https://nba-teams-dashboard.vercel.app" },
  },
  {
    id: "sales",
    repo: "sales-insights-dashboard",
    name: "Sales Insights Dashboard",
    line: "Interactive analytics dashboard over 94,073 AtliQ Hardware transactions, backed by MySQL.",
    tech: ["Python", "MySQL", "Streamlit"],
    code: "https://github.com/akallam04/sales-insights-dashboard",
    live: { label: "Live", href: "https://sales-insights-dashboard.streamlit.app" },
  },
];

export type Job = {
  id: "professordm" | "byld" | "foodforest" | "prodigy";
  role: string;
  company: string;
  place: string;
  dates: string;
  start: string;
  /** Compact card under "Earlier". */
  earlier?: boolean;
  /** Resume bullets (LinkedIn lines for the earlier roles). Text between ** marks is bold, as on the resume. */
  lines: string[];
};

/** Newest first. The resume has ProfessorDM and BYLD; LinkedIn also keeps Food Forest AI and Prodigy InfoTech. */
export const EXPERIENCE: Job[] = [
  {
    id: "professordm",
    role: "Software Engineer",
    company: "ProfessorDM Technologies Inc.",
    place: "Tempe, AZ",
    dates: "Aug 2026 to Present",
    start: "Aug 2026 to Present",
    lines: [
      "Built the consumer app as its sole developer (**7 merged PRs**) for an LLM platform that drafts RAG-grounded replies to a creator's Instagram DMs, in Next.js, React, TypeScript and Supabase, so followers can search approved answers.",
      "Wrote the publish rules for AI-drafted answers (6 checks, such as creator approval, no open safety flag and no follower details), used in 3 teammates' tickets, and enforced the read side with 3 PostgreSQL row-level security policies.",
      "Implemented answer search (Unicode word-prefix matching, topic ranking) and an AI-assisted label on every answer, and wrote **38 Vitest tests**, including one that fails if a follower field is ever read, run in CI on every PR.",
    ],
  },
  {
    id: "byld",
    role: "Web Development Intern",
    company: "BYLD Commerce",
    place: "Lehi, UT",
    dates: "Jun 2026 to Aug 2026",
    start: "Jun 2026",
    lines: [
      "Built a Python build tool that turns one HTML/CSS/JavaScript codebase into **14 deployable files** and detects changes, since Squarespace has no build step, so each release re-pastes only the changed files.",
      "Architected a framework-free JavaScript UI with a 4-state scroll story and an SVG state machine that pauses off-screen.",
      "Debugged **4 platform-level conflicts** (CSS cascade overrides, fixed-position overlays, anchor navigation, header-class collisions) to deploy it to BYLD's Squarespace account, and maintained client Shopify stores.",
    ],
  },
  {
    id: "foodforest",
    role: "Junior Data Analyst",
    company: "Food Forest AI",
    place: "Philadelphia, PA",
    dates: "Jun 2025 to Jul 2025",
    start: "Jun 2025",
    earlier: true,
    lines: [
      "Built web-scraping and ETL pipelines that collect and normalize company data for an AI-powered B2B search engine.",
    ],
  },
  {
    id: "prodigy",
    role: "Full-Stack Web Development Intern",
    company: "Prodigy InfoTech",
    place: "Mumbai, India",
    dates: "Sep 2024 to Oct 2024",
    start: "Sep 2024",
    earlier: true,
    lines: ["Built an Employee Management System with admin-only CRUD and a MongoDB aggregation dashboard."],
  },
];

/** The 14 deployable files BYLD's build tool makes: header, footer and custom CSS, plus 11 section blocks. */
export const BYLD_TILES = ["Header", "Footer", "Custom CSS"] as const;
export const BYLD_SECTIONS = 11;
export const FOOD_FOREST_STEPS = ["Scrape", "Normalize", "Search"] as const;

export function plainLine(line: string) {
  return line.replace(/\*\*/g, "");
}

export type SkillTarget =
  | "shopify"
  | "oversold"
  | "shortfall"
  | "openautodata"
  | "cefr"
  | "goalsetter"
  | "feedback-api"
  | "nba"
  | "sales"
  | "site"
  | "professordm"
  | "byld"
  | "foodforest"
  | "prodigy"
  | "coursework";

export type SkillTargetInfo = {
  id: SkillTarget;
  name: string;
  kind: "project" | "work" | "school";
  href: string;
  note: string;
  /** Opens in a new tab with its own link label. */
  external?: { label: string };
};

export const SKILL_TARGETS: SkillTargetInfo[] = [
  { id: "shopify", name: "Shopify AI Support Agent", kind: "project", href: "#shopify", note: SHOPIFY.subtitle + "." },
  { id: "oversold", name: "Oversold", kind: "project", href: "#oversold", note: OVERSOLD.subtitle + "." },
  { id: "shortfall", name: "Shortfall", kind: "project", href: "#shortfall", note: SHORTFALL.subtitle + "." },
  {
    id: "openautodata",
    name: "OpenAutodata",
    kind: "project",
    href: "#openautodata",
    note: "Fine-tuning data that has to earn its place. Built at sunhacks.",
  },
  {
    id: "cefr",
    name: "CEFR QLoRA Benchmark",
    kind: "project",
    href: "#cefr",
    note: "Does a QLoRA fine-tuned Llama 3 8B beat GPT-4o-mini?",
  },
  { id: "goalsetter", name: "Goalsetter+", kind: "project", href: "#goalsetter", note: "Goal tracker with AI-powered SMART goal suggestions." },
  {
    id: "feedback-api",
    name: "LLM Multilingual Feedback API",
    kind: "project",
    href: "#feedback-api",
    note: "FastAPI service that explains a learner's errors in their native language.",
  },
  { id: "nba", name: "NBA Teams Dashboard", kind: "project", href: "#nba", note: "Dashboard for all 30 NBA franchises, with live search." },
  { id: "sales", name: "Sales Insights Dashboard", kind: "project", href: "#sales", note: "Analytics dashboard over 94,073 transactions, backed by MySQL." },
  {
    id: "site",
    name: "This site",
    kind: "project",
    href: "https://github.com/akallam04/arun-portfolio",
    note: "This portfolio, in Next.js, React and TypeScript.",
    external: { label: "See the code" },
  },
  { id: "professordm", name: "ProfessorDM", kind: "work", href: "#experience", note: "Software Engineer, Aug 2026 to Present." },
  { id: "byld", name: "BYLD Commerce", kind: "work", href: "#experience", note: "Web Development Intern, Jun 2026 to Aug 2026." },
  { id: "foodforest", name: "Food Forest AI", kind: "work", href: "#experience", note: "Junior Data Analyst, Jun 2025 to Jul 2025." },
  { id: "prodigy", name: "Prodigy InfoTech", kind: "work", href: "#experience", note: "Full-Stack Web Development Intern, Sep 2024 to Oct 2024." },
  { id: "coursework", name: "ASU coursework", kind: "school", href: "#education", note: "B.S. in Computer Science coursework at Arizona State." },
];

export type Skill = { name: string; targets: SkillTarget[] };

const ALL_PROJECTS: SkillTarget[] = ["shopify", "oversold", "shortfall", "openautodata", "cefr", "goalsetter", "feedback-api", "nba", "sales", "site"];

/**
 * Groups and skills exactly as the resume lists them. A skill links only where the resume, the LinkedIn
 * lines, a project's tags or README, or this site's own code shows it.
 */
export const SKILL_GROUPS: { name: string; skills: Skill[] }[] = [
  {
    name: "Languages",
    skills: [
      { name: "Python", targets: ["shopify", "shortfall", "openautodata", "cefr", "feedback-api", "sales", "byld", "foodforest"] },
      { name: "TypeScript", targets: ["nba", "site", "professordm"] },
      { name: "Go", targets: ["oversold"] },
      { name: "Java", targets: ["coursework"] },
      { name: "C/C++", targets: ["coursework"] },
      { name: "JavaScript", targets: ["shopify", "goalsetter", "byld", "prodigy"] },
      { name: "SQL", targets: ["openautodata", "sales", "foodforest"] },
      { name: "HTML/CSS", targets: ["nba", "site", "byld"] },
    ],
  },
  {
    name: "AI/LLM",
    skills: [
      { name: "LLM agents", targets: ["shopify", "shortfall", "openautodata"] },
      { name: "tool calling", targets: ["shopify"] },
      { name: "MCP", targets: ["shopify"] },
      { name: "RAG", targets: ["shopify"] },
      { name: "LangGraph", targets: ["shopify", "openautodata"] },
      { name: "ChromaDB", targets: ["shopify"] },
      { name: "LLM evals", targets: ["shopify", "shortfall", "cefr", "feedback-api"] },
      { name: "guardrails", targets: ["shopify", "professordm"] },
      { name: "Claude API", targets: ["shopify", "shortfall", "goalsetter", "feedback-api", "site"] },
      { name: "Claude Code", targets: ["site"] },
    ],
  },
  {
    name: "Frameworks & Data",
    skills: [
      { name: "FastAPI", targets: ["shopify", "feedback-api"] },
      { name: "REST APIs", targets: ["feedback-api", "site"] },
      { name: "GraphQL", targets: ["shopify"] },
      { name: "Next.js", targets: ["nba", "site", "professordm"] },
      { name: "React", targets: ["goalsetter", "nba", "site", "professordm", "prodigy"] },
      { name: "Supabase", targets: ["professordm"] },
      { name: "PostgreSQL (row-level security)", targets: ["oversold", "professordm"] },
      { name: "Redis", targets: ["oversold"] },
    ],
  },
  {
    name: "DevOps & Testing",
    skills: [
      { name: "AWS Lambda", targets: ["shopify"] },
      { name: "Docker", targets: ["shopify", "oversold", "shortfall", "feedback-api"] },
      { name: "Vercel", targets: ["shopify", "openautodata", "goalsetter", "nba", "site"] },
      { name: "GitHub Actions CI", targets: ["shopify", "oversold", "shortfall", "feedback-api", "nba"] },
      { name: "Git", targets: [...ALL_PROJECTS, "professordm"] },
      { name: "pytest", targets: ["shopify", "openautodata"] },
      { name: "Vitest", targets: ["professordm"] },
      { name: "Playwright", targets: ["shopify", "nba"] },
      { name: "concurrency testing", targets: ["oversold", "shortfall"] },
    ],
  },
];

export const ABOUT = {
  card: {
    monogram: "AK",
    name: "Arun Teja Reddy Kallam",
    goesBy: "Goes by Arun",
    nameLine: "Arun Teja Reddy Kallam, goes by Arun",
    place: "Tempe, Arizona",
  },
  body: "I study Computer Science at Arizona State University. I like building AI agents, and I like proving they work even more: simulated customers, saved runs, and checks that run in CI.",
  ways: [
    {
      icon: "gate",
      title: "Rules live in code",
      text: "If a rule matters, I enforce it in code, not just in a prompt. My Shopify agent changes nothing without a clear yes.",
      link: { label: "See the Shopify agent", href: "#shopify" },
    },
    {
      icon: "stamp",
      title: "Credit where it's due",
      text: "Oversold reproduced bugs other people reported, and it says so up front.",
      link: { label: "See Oversold", href: "#oversold" },
    },
    {
      icon: "balance",
      title: "Baselines first",
      text: "I test AI against simple baselines and publish every run, even when the baseline wins, like in Shortfall.",
      link: { label: "See Shortfall", href: "#shortfall" },
    },
  ],
} as const;

export const EDUCATION = {
  school: "Arizona State University",
  degree: "B.S. in Computer Science",
  place: "Tempe, Arizona",
  dates: "Aug 2023 to May 2027",
  gpa: "4.0",
  honors: "Dean's List",
  graduation: "May 2027",
} as const;

/** All 14 courses by theme. In each group the resume's courses come first, in the resume's order. */
export const COURSEWORK: { name: string; courses: string[] }[] = [
  {
    name: "Software development",
    courses: [
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "Software Engineering",
      "Principles of Programming Languages",
      "Principles of Mobile Application Development",
      "Human-Computer Interaction",
    ],
  },
  {
    name: "AI and ML",
    courses: ["Intro to AI", "Foundations of Machine Learning", "Probability & Statistics", "Applied Linear Algebra"],
  },
  {
    name: "Systems and data",
    courses: ["Operating Systems", "Database Management", "Information Assurance", "Foundations of Data Visualization"],
  },
];

export const BEYOND_CLASS = {
  title: "Beyond class",
  text: "Hacktoberfest Hack Day Tempe x sunhacks, Oct 2026. Built OpenAutodata with a team of four. I led the Snowflake data work.",
} as const;
