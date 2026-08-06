# Professional Network Explorer

> A production-quality web application demonstrating why **graph databases** are superior to relational databases for exploring professional relationships, recommendations, and career networks.

Built for the **Wexa AI CognoDB Assignment** — showcasing graph traversal, Cypher queries, and modern full-stack architecture.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (Browser)                    │
│  React 19 · TypeScript · Vite · TailwindCSS · shadcn/ui │
│  React Query · React Router · React Force Graph 2D      │
└───────────────────────────┬─────────────────────────────┘
                            │ HTTP (REST)
┌───────────────────────────▼─────────────────────────────┐
│                   EXPRESS API SERVER                    │
│          Node.js · TypeScript · ts-node-dev             │
│    routes → controllers → services → repositories       │
└───────────────────────────┬─────────────────────────────┘
                            │ Bolt Protocol (Neo4j Driver)
┌───────────────────────────▼─────────────────────────────┐
│              CognoDB Cloud (Neo4j-compatible)           │
│                    openCypher queries                   │
└─────────────────────────────────────────────────────────┘
```

---

## Graph Data Model

```
(Person)-[:WORKS_AT]→(Company)
(Person)-[:HAS_SKILL]→(Skill)
(Person)-[:WORKED_ON]→(Project)
(Person)-[:KNOWS]→(Person)
(Person)-[:MENTORS]→(Person)
```

### Node Properties

| Node    | Properties                                          |
|---------|-----------------------------------------------------|
| Person  | id, name, title, location, yearsExperience          |
| Company | id, name, industry                                  |
| Skill   | id, name                                            |
| Project | id, name                                            |

### Seed Data

- **100** Person nodes
- **25** Company nodes (Stripe, Vercel, Anthropic, OpenAI, etc.)
- **40** Skill nodes (TypeScript, React, Kubernetes, ML, etc.)
- **30** Project nodes
- **~1,500+** relationships

---

## Why Graph Database?

| Challenge                     | Relational DB                        | Graph DB (CognoDB)              |
|-------------------------------|--------------------------------------|---------------------------------|
| 2-hop connections             | 2 self-JOINs on millions of rows     | Simple path traversal `*1..2`   |
| Shortest path                 | Recursive CTE, exponential blowup    | `shortestPath()` — native       |
| Multi-dimensional similarity  | 3+ JOINs, GROUP BY, UNION            | Single traversal, score inline  |
| Hidden co-worker discovery    | Complex NOT EXISTS with self-JOINs   | Pattern + negative pattern      |
| Company network traversal     | 4-way JOIN across employee tables    | 2-hop graph traversal           |

---

## Cypher Queries Explained

### Query 1 — 2-Hop Network
```cypher
MATCH (center:Person {id: $personId})
MATCH path = (center)-[:KNOWS|MENTORS*1..2]-(other:Person)
WHERE other.id <> $personId
RETURN DISTINCT other, min(length(path)) AS dist
```
Finds all people within 2 relationship hops without any JOINs.

### Query 2 — Shortest Path
```cypher
MATCH (a:Person {id: $fromId}), (b:Person {id: $toId})
MATCH path = shortestPath((a)-[*..6]-(b))
RETURN [n IN nodes(path) | {id: n.id, name: n.name, type: head(labels(n))}] AS pathNodes,
       [r IN relationships(path) | type(r)] AS relTypes,
       length(path) AS pathLength
```
Finds the shortest chain of connections between any two professionals.

### Query 3 — Skill Recommendations
```cypher
MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Person)
WHERE other.id <> $personId AND NOT (p)-[:KNOWS]->(other)
WITH p, other, collect(DISTINCT s) AS sharedSkills, count(DISTINCT s) AS skillScore
OPTIONAL MATCH (p)-[:KNOWS]->(mutual:Person)<-[:KNOWS]-(other)
WITH p, other, sharedSkills, skillScore, collect(DISTINCT mutual) AS mutualConnections, count(DISTINCT mutual) AS connScore
OPTIONAL MATCH (p)-[:WORKED_ON]->(proj:Project)<-[:WORKED_ON]-(other)
WITH other, sharedSkills, mutualConnections, collect(DISTINCT proj) AS sharedProjects,
     (skillScore * 3 + connScore * 2 + projScore * 4) AS totalScore
ORDER BY totalScore DESC LIMIT 10
```
Multi-dimensional similarity score combining skills, connections, and projects in one pass.

### Query 4 — Mentor Recommendations
```cypher
MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(mentor:Person)
WHERE mentor.id <> $personId
  AND mentor.yearsExperience > p.yearsExperience
  AND NOT (mentor)-[:MENTORS]->(p)
WITH p, mentor, collect(DISTINCT s) AS sharedDomain, count(DISTINCT s) AS skillOverlap
OPTIONAL MATCH (mentor)-[:MENTORS]->(mentee:Person)
WITH mentor, sharedDomain, skillOverlap, count(DISTINCT mentee) AS menteeCount,
     (mentor.yearsExperience - p.yearsExperience) AS expGap
ORDER BY (skillOverlap * 3 + menteeCount * 2 + expGap) DESC LIMIT 8
```
Finds proven mentors with domain overlap and experience advantage.

### Query 5 — Company Network
```cypher
MATCH (p:Person {id: $personId})-[:WORKS_AT]->(c1:Company)
MATCH (c1)<-[:WORKS_AT]-(colleague:Person)
WHERE colleague.id <> $personId
OPTIONAL MATCH (colleague)-[:WORKS_AT]->(c2:Company)
OPTIONAL MATCH (c2)<-[:WORKS_AT]-(extended:Person)
RETURN colleague, c1, extended, c2
```
Traverses company relationships to reveal the full corporate network.

### Query 6 — Hidden Connections
```cypher
MATCH (p:Person {id: $personId})-[:WORKED_ON]->(proj:Project)<-[:WORKED_ON]-(coworker:Person)
WHERE coworker.id <> $personId
  AND NOT (p)-[:KNOWS]-(coworker)
  AND NOT (p)-[:MENTORS]-(coworker)
RETURN coworker, collect(DISTINCT proj) AS sharedProjects
ORDER BY size(sharedProjects) DESC LIMIT 10
```
Finds people who worked on the same project but never directly connected — the "hidden network" query.

---

## Project Structure

```
wexa-ai-assignment/
├── client/                       # React 19 frontend
│   └── src/
│       ├── components/           # Reusable UI components
│       │   ├── Layout.tsx        # Sidebar + main layout
│       │   ├── GraphVisualization.tsx  # Force-directed graph
│       │   ├── PathFinder.tsx    # Shortest path UI
│       │   ├── PersonCard.tsx    # Person card + avatar
│       │   ├── RecommendationCards.tsx
│       │   ├── StatCard.tsx
│       │   ├── Skeleton.tsx
│       │   └── ErrorState.tsx
│       ├── pages/                # Route-level pages
│       │   ├── DashboardPage.tsx
│       │   ├── PeoplePage.tsx
│       │   ├── CompaniesPage.tsx
│       │   ├── SkillsPage.tsx
│       │   ├── ProjectsPage.tsx
│       │   ├── PersonPage.tsx    # 5-tab profile page
│       │   ├── SearchPage.tsx
│       │   └── NotFoundPage.tsx
│       ├── hooks/useApi.ts       # React Query hooks
│       ├── lib/api.ts            # Axios API client
│       ├── lib/utils.ts          # Utilities
│       └── types/index.ts        # TypeScript types
│
├── server/                       # Express backend
│   └── src/
│       ├── database/driver.ts    # Neo4j driver singleton
│       ├── repositories/         # Raw Cypher queries
│       │   ├── person.repository.ts  # All 6 Cypher queries
│       │   └── stats.repository.ts
│       ├── services/             # Business logic
│       │   └── person.service.ts
│       ├── controllers/          # HTTP handlers
│       │   └── person.controller.ts
│       ├── routes/               # Express routers
│       │   └── api.routes.ts
│       ├── utils/mappers.ts      # Neo4j record mappers
│       ├── types/index.ts        # TypeScript types
│       └── index.ts              # App entry point
│
├── scripts/
│   └── seed.ts                   # Database seed script
│
├── .env.example                  # Environment template
├── package.json                  # Root (concurrent dev)
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- A CognoDB Cloud account

### 1. Create a CognoDB Cloud Account

1. Go to [https://cognodb.com](https://cognodb.com) and sign up
2. Create a new database instance
3. Note your connection URI (Bolt format: `bolt://...`), username, and password

### 2. Clone and Configure

```bash
git clone <repo-url>
cd wexa-ai-assignment

# Copy environment template
cp .env.example .env

# Fill in your CognoDB credentials
nano .env
```

Your `.env` file:
```env
COGNODB_URI=bolt://your-cognodb-host:7687
COGNODB_USERNAME=neo4j
COGNODB_PASSWORD=your-password-here
PORT=3001
NODE_ENV=development
```

### 3. Install Dependencies

```bash
npm run install:all
```

This installs dependencies for root, server, client, and scripts.

### 4. Seed the Database

```bash
npm run seed
```

This creates:
- 100 Person nodes
- 25 Company nodes
- 40 Skill nodes
- 30 Project nodes
- ~1,500+ relationships

To clear and re-seed:
```bash
npm run seed:clear
```

### 5. Run the Application

```bash
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

---

## API Endpoints

| Method | Endpoint                              | Description                          |
|--------|---------------------------------------|--------------------------------------|
| GET    | `/api/health`                         | Database connectivity check          |
| GET    | `/api/stats`                          | Dashboard statistics                 |
| GET    | `/api/search?q=`                      | Full-text search across all nodes    |
| GET    | `/api/people`                         | List all people                      |
| GET    | `/api/companies`                      | List all companies                   |
| GET    | `/api/skills`                         | List all skills                      |
| GET    | `/api/projects`                       | List all projects                    |
| GET    | `/api/person/:id`                     | Full person profile                  |
| GET    | `/api/person/:id/network`             | 2-hop network (Cypher Query 1)       |
| GET    | `/api/person/:id/recommendations`     | Skill + mentor + hidden recs         |
| GET    | `/api/person/:id/path/:targetId`      | Shortest path (Cypher Query 2)       |
| GET    | `/api/person/:id/company-network`     | Company network (Cypher Query 5)     |

---

## Screenshots

> Add screenshots of:
> - Dashboard with stats grid and graph DB callout
> - Person profile — Overview tab
> - 2-Hop Network graph visualization
> - Recommendations panel
> - Path Finder showing relationship chain
> - Company Network graph

---

## Tech Stack

| Layer    | Technology                                    |
|----------|-----------------------------------------------|
| Frontend | React 19, TypeScript, Vite, TailwindCSS       |
| UI       | shadcn/ui-style components, Lucide Icons      |
| Graph    | React Force Graph 2D                          |
| State    | TanStack Query (React Query v5)               |
| Routing  | React Router v7                               |
| Backend  | Node.js, Express, TypeScript, ts-node-dev     |
| Database | CognoDB (Neo4j-compatible), openCypher        |
| Driver   | Official neo4j-driver v5                      |

---

## Evaluation Highlights

- **Graph Data Modeling** — 5-node, 5-relationship schema with realistic constraints and indexes
- **Cypher Queries** — 6 advanced queries demonstrating traversal, path-finding, and scoring
- **User Experience** — Premium dark SaaS UI with animated graph visualization and 5-tab profiles
- **Code Quality** — Clean architecture: repositories → services → controllers
- **Architecture** — Fully typed TypeScript, React Query caching, parameterized queries only
- **Originality** — Inline Cypher query callouts in the UI explain *why* graph beats SQL

---

*Made with ❤️ for the Wexa AI CognoDB Assignment*
