import neo4j from "neo4j-driver";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const URI = process.env.COGNODB_URI!;
const USER = process.env.COGNODB_USERNAME!;
const PASSWORD = process.env.COGNODB_PASSWORD!;

if (!URI || !USER || !PASSWORD) {
  console.error(
    "❌ Missing COGNODB_URI / COGNODB_USERNAME / COGNODB_PASSWORD in .env",
  );
  process.exit(1);
}

const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

// ─── Data Arrays ─────────────────────────────────────────────────────────────
const SKILLS = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Java",
  "Go",
  "Rust",
  "C++",
  "Ruby",
  "React",
  "Vue.js",
  "Angular",
  "Next.js",
  "Node.js",
  "Express",
  "FastAPI",
  "Django",
  "PostgreSQL",
  "MongoDB",
  "Neo4j",
  "Redis",
  "Elasticsearch",
  "MySQL",
  "AWS",
  "GCP",
  "Azure",
  "Docker",
  "Kubernetes",
  "Terraform",
  "CI/CD",
  "Machine Learning",
  "Deep Learning",
  "NLP",
  "Computer Vision",
  "Data Engineering",
  "System Design",
  "GraphQL",
  "REST APIs",
  "Microservices",
  "WebSockets",
  "Product Management",
  "Technical Leadership",
];

const COMPANIES = [
  { name: "Stripe", industry: "Fintech" },
  { name: "Vercel", industry: "DevTools" },
  { name: "Notion", industry: "Productivity" },
  { name: "Linear", industry: "DevTools" },
  { name: "Figma", industry: "Design" },
  { name: "Anthropic", industry: "AI/ML" },
  { name: "OpenAI", industry: "AI/ML" },
  { name: "Datadog", industry: "Observability" },
  { name: "PlanetScale", industry: "Database" },
  { name: "Supabase", industry: "Database" },
  { name: "Cloudflare", industry: "Infrastructure" },
  { name: "HashiCorp", industry: "DevOps" },
  { name: "Confluent", industry: "Data Streaming" },
  { name: "dbt Labs", industry: "Data Engineering" },
  { name: "Retool", industry: "DevTools" },
  { name: "Temporal", industry: "Orchestration" },
  { name: "Grafana Labs", industry: "Observability" },
  { name: "PostHog", industry: "Analytics" },
  { name: "Render", industry: "Cloud" },
  { name: "Railway", industry: "Cloud" },
  { name: "Neon", industry: "Database" },
  { name: "Turso", industry: "Database" },
  { name: "Upstash", industry: "Database" },
  { name: "Inngest", industry: "Orchestration" },
  { name: "Resend", industry: "Communication" },
];

const PROJECTS = [
  "GraphSync Engine",
  "Neural Search Platform",
  "Real-time Collaboration Suite",
  "Zero-Trust Auth Gateway",
  "Event Streaming Pipeline",
  "AI Code Reviewer",
  "Multi-tenant CRM",
  "Payment Reconciliation System",
  "Edge Config Platform",
  "Distributed Cache Layer",
  "Observability Dashboard",
  "Developer CLI Toolkit",
  "Serverless Function Runtime",
  "Data Lakehouse Migration",
  "Vector Embedding Service",
  "API Rate Limiter",
  "Feature Flag Service",
  "Schema Registry",
  "Chaos Engineering Platform",
  "Internal Developer Portal",
  "RBAC Permission Engine",
  "PDF Processing Pipeline",
  "Email Template Engine",
  "Webhook Relay Service",
  "Time-Series Analytics Engine",
  "Federated Graph Gateway",
  "Service Mesh Controller",
  "Cost Optimizer Bot",
  "Mobile SDK Framework",
  "A/B Testing Platform",
];

const FIRST_NAMES = [
  "Aria",
  "Liam",
  "Sofia",
  "Noah",
  "Mia",
  "Ethan",
  "Zara",
  "Lucas",
  "Aisha",
  "Owen",
  "Priya",
  "Caleb",
  "Nour",
  "Felix",
  "Yuki",
  "Marcus",
  "Elena",
  "Jordan",
  "Hana",
  "Rishi",
  "Camille",
  "Tobias",
  "Leila",
  "Miles",
  "Seren",
  "Darius",
  "Amara",
  "Soren",
  "Ingrid",
  "Cyrus",
  "Fiona",
  "Rohan",
  "Astrid",
  "Declan",
  "Miriam",
  "Kiran",
  "Selene",
  "Anya",
  "Dmitri",
  "Layla",
  "Connor",
  "Zoe",
  "Rafael",
  "Nadia",
  "Axel",
  "Talia",
  "Hugo",
  "Lyra",
  "Silas",
  "Penelope",
  "Omar",
  "Vivienne",
  "Dante",
  "Freya",
  "Caspian",
  "Amelie",
  "Kieran",
  "Serena",
  "Emre",
  "Chiara",
  "Ezra",
  "Simone",
  "Nico",
  "Valentina",
  "Bastian",
  "Isolde",
  "Tariq",
  "Margot",
  "Finn",
  "Sakura",
  "Leon",
  "Thea",
  "Jude",
  "Nalini",
  "Aleksei",
  "Paloma",
  "Remy",
  "Indira",
  "Cruz",
  "Odette",
  "Emilio",
  "Rhiannon",
  "Dorian",
  "Xiomara",
  "Beckett",
  "Linnea",
  "Idris",
  "Viveka",
  "Leandro",
  "Bronte",
  "Sasha",
  "Ines",
  "Theron",
  "Zephyrine",
  "Caius",
  "Ellara",
  "Naveen",
  "Tamsin",
  "Zaid",
  "Rosalind",
];

const LAST_NAMES = [
  "Nakamura",
  "Okafor",
  "Petrov",
  "Sharma",
  "Voss",
  "Lindqvist",
  "Mbeki",
  "Ferrante",
  "Chandra",
  "Hoffmann",
  "Kwon",
  "Marques",
  "Zelenko",
  "Singh",
  "Moreau",
  "Bashir",
  "Tanaka",
  "Osei",
  "Reyes",
  "Brennan",
  "Kowalski",
  "Al-Hassan",
  "Dubois",
  "Yilmaz",
  "Cavalcanti",
  "Nkosi",
  "Watanabe",
  "Castellanos",
  "Gupta",
  "Johansson",
];

const TITLES = [
  "Senior Software Engineer",
  "Staff Engineer",
  "Principal Engineer",
  "Engineering Manager",
  "Senior Frontend Engineer",
  "Senior Backend Engineer",
  "Fullstack Engineer",
  "DevOps Engineer",
  "Site Reliability Engineer",
  "Platform Engineer",
  "Data Engineer",
  "ML Engineer",
  "AI Research Engineer",
  "Product Designer",
  "Senior Product Manager",
  "Technical Program Manager",
  "Cloud Architect",
  "Security Engineer",
  "Developer Advocate",
  "Head of Engineering",
  "CTO",
  "VP of Engineering",
];

const LOCATIONS = [
  "San Francisco, CA",
  "New York, NY",
  "Seattle, WA",
  "Austin, TX",
  "Boston, MA",
  "Toronto, Canada",
  "London, UK",
  "Berlin, Germany",
  "Amsterdam, Netherlands",
  "Singapore",
  "Bangalore, India",
  "Tel Aviv, Israel",
  "Paris, France",
  "Stockholm, Sweden",
  "Sydney, Australia",
  "Warsaw, Poland",
  "Lisbon, Portugal",
  "Dubai, UAE",
];

// ─── Utils ────────────────────────────────────────────────────────────────────
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function pickN<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}
function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ─── Generate data ─────────────────────────────────────────────────────────────
const skills = SKILLS.map((name, i) => ({
  id: `skill-${String(i + 1).padStart(3, "0")}`,
  name,
}));
const companies = COMPANIES.map((c, i) => ({
  id: `company-${String(i + 1).padStart(3, "0")}`,
  ...c,
}));
const projects = PROJECTS.map((name, i) => ({
  id: `project-${String(i + 1).padStart(3, "0")}`,
  name,
}));
const people = Array.from({ length: 100 }, (_, i) => ({
  id: `person-${String(i + 1).padStart(3, "0")}`,
  name: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${pick(LAST_NAMES)}`,
  title: pick(TITLES),
  location: pick(LOCATIONS),
  yearsExperience: randInt(1, 18),
}));

// ─── Relationship batches ──────────────────────────────────────────────────────
const worksAt: { pid: string; cid: string }[] = people.map((p) => ({
  pid: p.id,
  cid: pick(companies).id,
}));

const hasSkill: { pid: string; sid: string }[] = [];
for (const p of people) {
  for (const s of pickN(skills, randInt(3, 7)))
    hasSkill.push({ pid: p.id, sid: s.id });
}

const workedOn: { pid: string; projId: string }[] = [];
for (const p of people) {
  for (const proj of pickN(projects, randInt(1, 4)))
    workedOn.push({ pid: p.id, projId: proj.id });
}

const knows: { aid: string; bid: string }[] = [];
for (const p of people) {
  for (const other of pickN(
    people.filter((x) => x.id !== p.id),
    randInt(3, 10),
  )) {
    knows.push({ aid: p.id, bid: other.id });
  }
}

const mentors: { mid: string; tid: string }[] = [];
const seniors = people.filter((p) => p.yearsExperience >= 8);
const juniors = people.filter((p) => p.yearsExperience < 5);
for (const s of seniors) {
  for (const j of pickN(juniors, randInt(0, 3)))
    mentors.push({ mid: s.id, tid: j.id });
}

// ─── Main ──────────────────────────────────────────────────────────────────────
async function seed() {
  const session = driver.session({ defaultAccessMode: neo4j.session.WRITE });
  const shouldClear = process.argv.includes("--clear");

  try {
    console.log(
      "\n🌱 Starting Professional Network Explorer seed (batched)…\n",
    );

    if (shouldClear) {
      console.log("🗑  Clearing existing data…");
      await session.run("MATCH (n) DETACH DELETE n");
      console.log("✅ Database cleared\n");
    }

    // Constraints
    console.log("📐 Creating constraints…");
    for (const q of [
      "CREATE CONSTRAINT person_id  IF NOT EXISTS FOR (p:Person)  REQUIRE p.id IS UNIQUE",
      "CREATE CONSTRAINT company_id IF NOT EXISTS FOR (c:Company) REQUIRE c.id IS UNIQUE",
      "CREATE CONSTRAINT skill_id   IF NOT EXISTS FOR (s:Skill)   REQUIRE s.id IS UNIQUE",
      "CREATE CONSTRAINT project_id IF NOT EXISTS FOR (j:Project) REQUIRE j.id IS UNIQUE",
    ]) {
      try {
        await session.run(q);
      } catch {
        /* already exists */
      }
    }
    console.log("✅ Constraints ready\n");

    // ── Nodes (batched UNWIND) ────────────────────────────────────────────────
    console.log(`👤 Creating ${people.length} people…`);
    await session.run(
      `UNWIND $batch AS row
       MERGE (p:Person {id: row.id})
       SET p.name = row.name, p.title = row.title,
           p.location = row.location, p.yearsExperience = row.yearsExperience`,
      { batch: people },
    );
    console.log("✅ People done\n");

    console.log(`🏢 Creating ${companies.length} companies…`);
    await session.run(
      `UNWIND $batch AS row
       MERGE (c:Company {id: row.id})
       SET c.name = row.name, c.industry = row.industry`,
      { batch: companies },
    );
    console.log("✅ Companies done\n");

    console.log(`🛠  Creating ${skills.length} skills…`);
    await session.run(
      `UNWIND $batch AS row
       MERGE (s:Skill {id: row.id}) SET s.name = row.name`,
      { batch: skills },
    );
    console.log("✅ Skills done\n");

    console.log(`📁 Creating ${projects.length} projects…`);
    await session.run(
      `UNWIND $batch AS row
       MERGE (proj:Project {id: row.id}) SET proj.name = row.name`,
      { batch: projects },
    );
    console.log("✅ Projects done\n");

    // ── Relationships (batched UNWIND) ────────────────────────────────────────
    console.log(`🔗 Creating ${worksAt.length} WORKS_AT relationships…`);
    await session.run(
      `UNWIND $batch AS row
       MATCH (p:Person {id: row.pid}), (c:Company {id: row.cid})
       MERGE (p)-[:WORKS_AT]->(c)`,
      { batch: worksAt },
    );
    console.log("✅ WORKS_AT done\n");

    console.log(`🔗 Creating ${hasSkill.length} HAS_SKILL relationships…`);
    await session.run(
      `UNWIND $batch AS row
       MATCH (p:Person {id: row.pid}), (s:Skill {id: row.sid})
       MERGE (p)-[:HAS_SKILL]->(s)`,
      { batch: hasSkill },
    );
    console.log("✅ HAS_SKILL done\n");

    console.log(`🔗 Creating ${workedOn.length} WORKED_ON relationships…`);
    await session.run(
      `UNWIND $batch AS row
       MATCH (p:Person {id: row.pid}), (proj:Project {id: row.projId})
       MERGE (p)-[:WORKED_ON]->(proj)`,
      { batch: workedOn },
    );
    console.log("✅ WORKED_ON done\n");

    console.log(`🔗 Creating ${knows.length} KNOWS relationships…`);
    await session.run(
      `UNWIND $batch AS row
       MATCH (a:Person {id: row.aid}), (b:Person {id: row.bid})
       MERGE (a)-[:KNOWS]->(b)`,
      { batch: knows },
    );
    console.log("✅ KNOWS done\n");

    console.log(`🔗 Creating ${mentors.length} MENTORS relationships…`);
    await session.run(
      `UNWIND $batch AS row
       MATCH (m:Person {id: row.mid}), (t:Person {id: row.tid})
       MERGE (m)-[:MENTORS]->(t)`,
      { batch: mentors },
    );
    console.log("✅ MENTORS done\n");

    // ── Summary ───────────────────────────────────────────────────────────────
    const r = await session.run(
      `MATCH (p:Person) WITH count(p) AS ppl
       MATCH (c:Company) WITH ppl, count(c) AS cos
       MATCH (s:Skill)   WITH ppl, cos, count(s) AS sks
       MATCH (j:Project) WITH ppl, cos, sks, count(j) AS projs
       MATCH ()-[rel]->()
       RETURN ppl, cos, sks, projs, count(rel) AS rels`,
    );
    const row = r.records[0];
    console.log("═══════════════════════════════════════════");
    console.log("🎉 Seed complete!");
    console.log(`   👤 People:        ${row.get("ppl")}`);
    console.log(`   🏢 Companies:     ${row.get("cos")}`);
    console.log(`   🛠  Skills:        ${row.get("sks")}`);
    console.log(`   📁 Projects:      ${row.get("projs")}`);
    console.log(`   🔗 Relationships: ${row.get("rels")}`);
    console.log("═══════════════════════════════════════════\n");
  } catch (err) {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  } finally {
    await session.close();
    await driver.close();
  }
}

seed();
