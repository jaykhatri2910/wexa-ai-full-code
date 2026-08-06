import { getSession } from "../database/driver";
import {
  Person,
  Company,
  Skill,
  Project,
  PersonProfile,
  SearchResult,
  GraphNode,
} from "../types/index";
import { toNumber, mapNodeToGraphNode } from "../utils/mappers";

// ─── Helper to safely extract node properties ───────────────────────────────
function extractPerson(node: { properties: Record<string, unknown> }): Person {
  const p = node.properties as Record<string, unknown>;
  return {
    id: p.id as string,
    name: p.name as string,
    title: p.title as string,
    location: p.location as string,
    yearsExperience: toNumber(p.yearsExperience as number),
  };
}

function extractCompany(node: {
  properties: Record<string, unknown>;
}): Company {
  const p = node.properties as Record<string, unknown>;
  return {
    id: p.id as string,
    name: p.name as string,
    industry: p.industry as string,
  };
}

function extractSkill(node: { properties: Record<string, unknown> }): Skill {
  const p = node.properties as Record<string, unknown>;
  return { id: p.id as string, name: p.name as string };
}

function extractProject(node: {
  properties: Record<string, unknown>;
}): Project {
  const p = node.properties as Record<string, unknown>;
  return { id: p.id as string, name: p.name as string };
}

// ─── Person Repository ───────────────────────────────────────────────────────
export class PersonRepository {
  /** Get all people (paginated) */
  async findAll(limit = 50, skip = 0): Promise<Person[]> {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (p:Person)
         RETURN p
         ORDER BY p.name
         SKIP $skip LIMIT $limit`,
        { limit, skip },
      );
      return result.records.map((r) => extractPerson(r.get("p")));
    } finally {
      await session.close();
    }
  }

  /** Find person by ID */
  async findById(id: string): Promise<PersonProfile | null> {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (p:Person {id: $id})
         OPTIONAL MATCH (p)-[:WORKS_AT]->(c:Company)
         OPTIONAL MATCH (p)-[:HAS_SKILL]->(s:Skill)
         OPTIONAL MATCH (p)-[:WORKED_ON]->(proj:Project)
         OPTIONAL MATCH (p)-[:KNOWS]->(conn:Person)
         OPTIONAL MATCH (p)-[:MENTORS]->(mentee:Person)
         OPTIONAL MATCH (mentor:Person)-[:MENTORS]->(p)
         RETURN p, c,
                collect(DISTINCT s) AS skills,
                collect(DISTINCT proj) AS projects,
                collect(DISTINCT conn) AS connections,
                collect(DISTINCT mentee) AS mentees,
                collect(DISTINCT mentor) AS mentors`,
        { id },
      );

      if (result.records.length === 0) return null;

      const rec = result.records[0];
      const person = extractPerson(rec.get("p"));
      const companyNode = rec.get("c");

      return {
        ...person,
        company: companyNode ? extractCompany(companyNode) : undefined,
        skills: (
          rec.get("skills") as Array<{ properties: Record<string, unknown> }>
        ).map(extractSkill),
        projects: (
          rec.get("projects") as Array<{ properties: Record<string, unknown> }>
        ).map(extractProject),
        connections: (
          rec.get("connections") as Array<{
            properties: Record<string, unknown>;
          }>
        ).map(extractPerson),
        mentors: (
          rec.get("mentors") as Array<{ properties: Record<string, unknown> }>
        ).map(extractPerson),
        mentees: (
          rec.get("mentees") as Array<{ properties: Record<string, unknown> }>
        ).map(extractPerson),
      };
    } finally {
      await session.close();
    }
  }

  /** Search people, companies, skills, projects */
  async search(query: string): Promise<SearchResult> {
    const session = getSession();
    try {
      const q = `(?i).*${query}.*`;
      const result = await session.run(
        `OPTIONAL MATCH (p:Person)
         WHERE p.name =~ $q OR p.title =~ $q OR p.location =~ $q
         WITH collect(DISTINCT p)[0..10] AS people

         OPTIONAL MATCH (c:Company)
         WHERE c.name =~ $q OR c.industry =~ $q
         WITH people, collect(DISTINCT c)[0..10] AS companies

         OPTIONAL MATCH (s:Skill)
         WHERE s.name =~ $q
         WITH people, companies, collect(DISTINCT s)[0..10] AS skills

         OPTIONAL MATCH (proj:Project)
         WHERE proj.name =~ $q
         WITH people, companies, skills, collect(DISTINCT proj)[0..10] AS projects

         RETURN people, companies, skills, projects`,
        { q },
      );

      if (result.records.length === 0) {
        return { people: [], companies: [], skills: [], projects: [] };
      }

      const rec = result.records[0];
      return {
        people: (
          rec.get("people") as Array<{ properties: Record<string, unknown> }>
        ).map(extractPerson),
        companies: (
          rec.get("companies") as Array<{ properties: Record<string, unknown> }>
        ).map(extractCompany),
        skills: (
          rec.get("skills") as Array<{ properties: Record<string, unknown> }>
        ).map(extractSkill),
        projects: (
          rec.get("projects") as Array<{ properties: Record<string, unknown> }>
        ).map(extractProject),
      };
    } finally {
      await session.close();
    }
  }

  // ─── CYPHER QUERY 1: Find all people within 2 hops ─────────────────────────
  async findNetworkWithin2Hops(personId: string): Promise<{
    people: Person[];
    graphNodes: GraphNode[];
    graphLinks: Array<{ source: string; target: string; type: string }>;
  }> {
    const session = getSession();
    try {
      const result = await session.run(
        `// QUERY 1: Graph traversal — find all people within 2 relationship hops
         // This showcases graph's power: no JOIN chains needed, just traverse edges
         MATCH (center:Person {id: $personId})
         MATCH path = (center)-[:KNOWS|MENTORS*1..2]-(other:Person)
         WHERE other.id <> $personId
         WITH center, other, 
              min(length(path)) AS dist,
              collect(DISTINCT [n IN nodes(path) | n]) AS pathNodes
         RETURN DISTINCT
           other,
           dist,
           center`,
        { personId },
      );

      const people: Person[] = [];
      const seenIds = new Set<string>();

      for (const rec of result.records) {
        const other = extractPerson(rec.get("other"));
        if (!seenIds.has(other.id)) {
          seenIds.add(other.id);
          people.push(other);
        }
      }

      // Build graph data
      const graphResult = await session.run(
        `MATCH (center:Person {id: $personId})
         MATCH path = (center)-[:KNOWS|MENTORS*1..2]-(other:Person)
         WHERE other.id <> $personId
         RETURN DISTINCT startNode(relationships(path)[0]) AS s,
                         endNode(relationships(path)[0]) AS e,
                         type(relationships(path)[0]) AS relType`,
        { personId },
      );

      const nodesMap = new Map<string, GraphNode>();
      const links: Array<{ source: string; target: string; type: string }> = [];
      const linkSet = new Set<string>();

      // Add center node
      const centerResult = await session.run(
        `MATCH (p:Person {id: $personId}) RETURN p`,
        { personId },
      );
      if (centerResult.records.length > 0) {
        const centerNode = centerResult.records[0].get("p");
        const gn = mapNodeToGraphNode(centerNode);
        gn.size = 14;
        gn.color = "#a78bfa";
        nodesMap.set(gn.id, gn);
      }

      for (const person of people) {
        if (!nodesMap.has(person.id)) {
          nodesMap.set(person.id, {
            id: person.id,
            label: person.name,
            type: "Person",
            size: 6,
            color: "#6366f1",
            extra: person as unknown as Record<string, unknown>,
          });
        }
      }

      for (const rec of graphResult.records) {
        const s = rec.get("s") as { properties: Record<string, unknown> };
        const e = rec.get("e") as { properties: Record<string, unknown> };
        const relType = rec.get("relType") as string;
        const srcId = s.properties.id as string;
        const tgtId = e.properties.id as string;
        const linkKey = `${srcId}-${tgtId}-${relType}`;
        if (!linkSet.has(linkKey)) {
          linkSet.add(linkKey);
          links.push({ source: srcId, target: tgtId, type: relType });
        }
      }

      return {
        people,
        graphNodes: Array.from(nodesMap.values()),
        graphLinks: links,
      };
    } finally {
      await session.close();
    }
  }

  // ─── CYPHER QUERY 2: Shortest path between two professionals ───────────────
  async findShortestPath(
    fromId: string,
    toId: string,
  ): Promise<{
    nodes: Array<{ id: string; name: string; type: string; title?: string }>;
    relationships: Array<{ type: string }>;
    length: number;
  } | null> {
    const session = getSession();
    try {
      const result = await session.run(
        `// QUERY 2: Shortest path — demonstrates graph's native path-finding capability
         // In SQL this would require recursive CTEs with exponential complexity
         MATCH (a:Person {id: $fromId}), (b:Person {id: $toId})
         MATCH path = shortestPath((a)-[*..6]-(b))
         RETURN
           [n IN nodes(path) | {
             id: coalesce(n.id, ''),
             name: n.name,
             type: head(labels(n)),
             title: n.title
           }] AS pathNodes,
           [r IN relationships(path) | type(r)] AS relTypes,
           length(path) AS pathLength`,
        { fromId, toId },
      );

      if (result.records.length === 0) return null;

      const rec = result.records[0];
      const pathNodes = rec.get("pathNodes") as Array<{
        id: string;
        name: string;
        type: string;
        title?: string;
      }>;
      const relTypes = rec.get("relTypes") as string[];
      const pathLength = toNumber(rec.get("pathLength"));

      return {
        nodes: pathNodes,
        relationships: relTypes.map((t) => ({ type: t })),
        length: pathLength,
      };
    } finally {
      await session.close();
    }
  }

  // ─── CYPHER QUERY 3: Skill-based recommendations ───────────────────────────
  async getSkillRecommendations(personId: string): Promise<
    Array<{
      person: Person;
      score: number;
      sharedSkills: Skill[];
      mutualConnections: Person[];
      sharedProjects: Project[];
      reasons: string[];
    }>
  > {
    const session = getSession();
    try {
      const result = await session.run(
        `// QUERY 3: Recommend people based on mutual skills
         // Graph enables multi-dimensional similarity scoring in one traversal
         MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Person)
         WHERE other.id <> $personId
           AND NOT (p)-[:KNOWS]->(other)

         WITH p, other, collect(DISTINCT s) AS sharedSkills, count(DISTINCT s) AS skillScore

         // Mutual connections scoring
         OPTIONAL MATCH (p)-[:KNOWS]->(mutual:Person)<-[:KNOWS]-(other)
         WITH p, other, sharedSkills, skillScore,
              collect(DISTINCT mutual) AS mutualConnections,
              count(DISTINCT mutual) AS connScore

         // Shared project scoring
         OPTIONAL MATCH (p)-[:WORKED_ON]->(proj:Project)<-[:WORKED_ON]-(other)
         WITH p, other, sharedSkills, skillScore, mutualConnections, connScore,
              collect(DISTINCT proj) AS sharedProjects,
              count(DISTINCT proj) AS projScore

         WITH other, sharedSkills, mutualConnections, sharedProjects,
              (skillScore * 3 + connScore * 2 + projScore * 4) AS totalScore

         ORDER BY totalScore DESC
         LIMIT 10

         RETURN other, sharedSkills, mutualConnections, sharedProjects, totalScore`,
        { personId },
      );

      return result.records.map((rec) => {
        const person = extractPerson(rec.get("other"));
        const sharedSkills = (
          rec.get("sharedSkills") as Array<{
            properties: Record<string, unknown>;
          }>
        ).map(extractSkill);
        const mutualConnections = (
          rec.get("mutualConnections") as Array<{
            properties: Record<string, unknown>;
          }>
        ).map(extractPerson);
        const sharedProjects = (
          rec.get("sharedProjects") as Array<{
            properties: Record<string, unknown>;
          }>
        ).map(extractProject);
        const score = toNumber(rec.get("totalScore"));

        const reasons: string[] = [];
        if (sharedSkills.length > 0)
          reasons.push(`${sharedSkills.length} shared skills`);
        if (mutualConnections.length > 0)
          reasons.push(`${mutualConnections.length} mutual connections`);
        if (sharedProjects.length > 0)
          reasons.push(`${sharedProjects.length} shared projects`);

        return {
          person,
          score,
          sharedSkills,
          mutualConnections,
          sharedProjects,
          reasons,
        };
      });
    } finally {
      await session.close();
    }
  }

  // ─── CYPHER QUERY 4: Mentor recommendations ────────────────────────────────
  async getMentorRecommendations(personId: string): Promise<
    Array<{
      mentor: Person;
      score: number;
      sharedDomain: Skill[];
      reasons: string[];
    }>
  > {
    const session = getSession();
    try {
      const result = await session.run(
        `// QUERY 4: Find suitable mentors based on experience and skill overlap
         // Graph naturally models mentor-mentee hierarchies with MENTORS relationship
         MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(mentor:Person)
         WHERE mentor.id <> $personId
           AND mentor.yearsExperience > p.yearsExperience
           AND NOT (mentor)-[:MENTORS]->(p)

         WITH p, mentor, collect(DISTINCT s) AS sharedDomain, count(DISTINCT s) AS skillOverlap

         // Prefer mentors who already mentor others (proven mentors)
         OPTIONAL MATCH (mentor)-[:MENTORS]->(mentee:Person)
         WITH mentor, sharedDomain, skillOverlap, count(DISTINCT mentee) AS menteeCount,
              (mentor.yearsExperience - p.yearsExperience) AS expGap

         WITH mentor, sharedDomain,
              (skillOverlap * 3 + menteeCount * 2 + CASE WHEN expGap > 5 THEN 5 ELSE expGap END) AS score

         ORDER BY score DESC
         LIMIT 8

         RETURN mentor, sharedDomain, score`,
        { personId },
      );

      return result.records.map((rec) => {
        const mentor = extractPerson(rec.get("mentor"));
        const sharedDomain = (
          rec.get("sharedDomain") as Array<{
            properties: Record<string, unknown>;
          }>
        ).map(extractSkill);
        const score = toNumber(rec.get("score"));

        const reasons: string[] = [
          `${mentor.yearsExperience} years of experience`,
        ];
        if (sharedDomain.length > 0)
          reasons.push(
            `Expertise in ${sharedDomain
              .slice(0, 2)
              .map((s) => s.name)
              .join(", ")}`,
          );

        return { mentor, sharedDomain, score, reasons };
      });
    } finally {
      await session.close();
    }
  }

  // ─── CYPHER QUERY 5: Company network traversal ─────────────────────────────
  async getCompanyNetwork(personId: string): Promise<{
    people: Person[];
    graphNodes: Array<{
      id: string;
      label: string;
      type: string;
      size: number;
      color: string;
    }>;
    graphLinks: Array<{ source: string; target: string; type: string }>;
  }> {
    const session = getSession();
    try {
      const result = await session.run(
        `// QUERY 5: Find professionals connected through companies (multi-company paths)
         // SQL equivalent would require multiple self-joins on employee tables
         MATCH (p:Person {id: $personId})-[:WORKS_AT]->(c1:Company)
         MATCH (c1)<-[:WORKS_AT]-(colleague:Person)
         WHERE colleague.id <> $personId
         OPTIONAL MATCH (colleague)-[:WORKS_AT]->(c2:Company)
         OPTIONAL MATCH (c2)<-[:WORKS_AT]-(extended:Person)
         WHERE extended.id <> $personId AND extended.id <> colleague.id

         WITH p, c1, colleague, c2, extended
         RETURN
           collect(DISTINCT {person: colleague, company: c1}) AS directColleagues,
           collect(DISTINCT {person: extended, company: c2}) AS extendedNetwork,
           collect(DISTINCT c1) AS companies1,
           collect(DISTINCT c2) AS companies2`,
        { personId },
      );

      if (result.records.length === 0) {
        return { people: [], graphNodes: [], graphLinks: [] };
      }

      const rec = result.records[0];
      const direct = rec.get("directColleagues") as Array<{
        person: { properties: Record<string, unknown> };
        company: { properties: Record<string, unknown> };
      }>;
      const extended = rec.get("extendedNetwork") as Array<{
        person: { properties: Record<string, unknown> };
        company: { properties: Record<string, unknown> };
      }>;

      const people: Person[] = [];
      const seenIds = new Set<string>();
      const graphNodes: Array<{
        id: string;
        label: string;
        type: string;
        size: number;
        color: string;
      }> = [];
      const graphLinks: Array<{
        source: string;
        target: string;
        type: string;
      }> = [];
      const linkSet = new Set<string>();
      const companyNodes = new Map<
        string,
        { id: string; label: string; type: string; size: number; color: string }
      >();

      // Center node
      const centerResult = await session.run(
        `MATCH (p:Person {id: $personId}) RETURN p`,
        { personId },
      );
      if (centerResult.records.length > 0) {
        const cp = centerResult.records[0].get("p") as {
          properties: Record<string, unknown>;
        };
        const centerPerson = extractPerson(cp);
        graphNodes.push({
          id: centerPerson.id,
          label: centerPerson.name,
          type: "Person",
          size: 14,
          color: "#a78bfa",
        });
      }

      for (const { person: pNode, company: cNode } of direct) {
        if (!pNode || !cNode) continue;
        const person = extractPerson(pNode);
        const company = extractCompany(cNode);

        if (!seenIds.has(person.id)) {
          seenIds.add(person.id);
          people.push(person);
          graphNodes.push({
            id: person.id,
            label: person.name,
            type: "Person",
            size: 6,
            color: "#6366f1",
          });
        }

        if (!companyNodes.has(company.id)) {
          companyNodes.set(company.id, {
            id: company.id,
            label: company.name,
            type: "Company",
            size: 10,
            color: "#f59e0b",
          });
        }

        const lk = `${personId}-WORKS_AT-${company.id}`;
        if (!linkSet.has(lk)) {
          linkSet.add(lk);
          graphLinks.push({
            source: personId,
            target: company.id,
            type: "WORKS_AT",
          });
        }
        const lk2 = `${person.id}-WORKS_AT-${company.id}`;
        if (!linkSet.has(lk2)) {
          linkSet.add(lk2);
          graphLinks.push({
            source: person.id,
            target: company.id,
            type: "WORKS_AT",
          });
        }
      }

      for (const { person: pNode, company: cNode } of extended) {
        if (!pNode || !cNode) continue;
        const person = extractPerson(pNode);
        const company = extractCompany(cNode);

        if (!seenIds.has(person.id)) {
          seenIds.add(person.id);
          people.push(person);
          graphNodes.push({
            id: person.id,
            label: person.name,
            type: "Person",
            size: 5,
            color: "#818cf8",
          });
        }

        if (!companyNodes.has(company.id)) {
          companyNodes.set(company.id, {
            id: company.id,
            label: company.name,
            type: "Company",
            size: 10,
            color: "#f59e0b",
          });
        }

        const lk = `${person.id}-WORKS_AT-${company.id}`;
        if (!linkSet.has(lk)) {
          linkSet.add(lk);
          graphLinks.push({
            source: person.id,
            target: company.id,
            type: "WORKS_AT",
          });
        }
      }

      graphNodes.push(...Array.from(companyNodes.values()));

      return { people, graphNodes, graphLinks };
    } finally {
      await session.close();
    }
  }

  // ─── CYPHER QUERY 6: People who worked together but never directly connected ─
  async getUndiscoveredConnections(personId: string): Promise<
    Array<{
      person: Person;
      sharedProjects: Project[];
      reason: string;
    }>
  > {
    const session = getSession();
    try {
      const result = await session.run(
        `// QUERY 6: Find people who worked together but never directly know each other
         // This "hidden network" query is trivial in graph but complex in SQL
         MATCH (p:Person {id: $personId})-[:WORKED_ON]->(proj:Project)<-[:WORKED_ON]-(coworker:Person)
         WHERE coworker.id <> $personId
           AND NOT (p)-[:KNOWS]-(coworker)
           AND NOT (p)-[:MENTORS]-(coworker)
           AND NOT (coworker)-[:MENTORS]-(p)

         WITH coworker, collect(DISTINCT proj) AS sharedProjects
         RETURN coworker, sharedProjects
         ORDER BY size(sharedProjects) DESC
         LIMIT 10`,
        { personId },
      );

      return result.records.map((rec) => {
        const person = extractPerson(rec.get("coworker"));
        const sharedProjects = (
          rec.get("sharedProjects") as Array<{
            properties: Record<string, unknown>;
          }>
        ).map(extractProject);
        return {
          person,
          sharedProjects,
          reason: `Worked together on ${sharedProjects.map((p) => p.name).join(", ")} but never connected`,
        };
      });
    } finally {
      await session.close();
    }
  }

  /** Get all companies */
  async getAllCompanies(): Promise<Array<Company & { employeeCount: number }>> {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (c:Company)
         OPTIONAL MATCH (p:Person)-[:WORKS_AT]->(c)
         RETURN c, count(p) AS employeeCount
         ORDER BY employeeCount DESC`,
      );
      return result.records.map((rec) => ({
        ...extractCompany(rec.get("c")),
        employeeCount: toNumber(rec.get("employeeCount")),
      }));
    } finally {
      await session.close();
    }
  }

  /** Get all skills with usage count */
  async getAllSkills(): Promise<Array<Skill & { usageCount: number }>> {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (s:Skill)
         OPTIONAL MATCH (p:Person)-[:HAS_SKILL]->(s)
         RETURN s, count(p) AS usageCount
         ORDER BY usageCount DESC`,
      );
      return result.records.map((rec) => ({
        ...extractSkill(rec.get("s")),
        usageCount: toNumber(rec.get("usageCount")),
      }));
    } finally {
      await session.close();
    }
  }

  /** Get all projects with contributor count */
  async getAllProjects(): Promise<
    Array<Project & { contributorCount: number }>
  > {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (proj:Project)
         OPTIONAL MATCH (p:Person)-[:WORKED_ON]->(proj)
         RETURN proj, count(p) AS contributorCount
         ORDER BY contributorCount DESC`,
      );
      return result.records.map((rec) => ({
        ...extractProject(rec.get("proj")),
        contributorCount: toNumber(rec.get("contributorCount")),
      }));
    } finally {
      await session.close();
    }
  }
}

export const personRepository = new PersonRepository();
