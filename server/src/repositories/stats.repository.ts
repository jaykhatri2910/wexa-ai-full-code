import { getSession } from "../database/driver";
import { toNumber } from "../utils/mappers";
import { DashboardStats } from "../types/index";

function extractPerson(node: { properties: Record<string, unknown> }) {
  const p = node.properties as Record<string, unknown>;
  return {
    id: p.id as string,
    name: p.name as string,
    title: p.title as string,
    location: p.location as string,
    yearsExperience: toNumber(p.yearsExperience as number),
  };
}

function extractSkill(node: { properties: Record<string, unknown> }) {
  const p = node.properties as Record<string, unknown>;
  return { id: p.id as string, name: p.name as string };
}

export class StatsRepository {
  async getDashboardStats(): Promise<DashboardStats> {
    const session = getSession();
    try {
      const countResult = await session.run(
        `MATCH (p:Person) WITH count(p) AS people
         MATCH (c:Company) WITH people, count(c) AS companies
         MATCH (proj:Project) WITH people, companies, count(proj) AS projects
         MATCH (s:Skill) WITH people, companies, projects, count(s) AS skills
         MATCH ()-[r]->()
         RETURN people, companies, projects, skills, count(r) AS relationships`,
      );

      const counts = countResult.records[0];

      // Top skills by usage
      const skillsResult = await session.run(
        `MATCH (s:Skill)<-[:HAS_SKILL]-(p:Person)
         RETURN s, count(p) AS cnt
         ORDER BY cnt DESC
         LIMIT 8`,
      );

      const topSkills = skillsResult.records.map((rec) => ({
        skill: extractSkill(rec.get("s")),
        count: toNumber(rec.get("cnt")),
      }));

      // Largest networks
      const networkResult = await session.run(
        `MATCH (p:Person)-[:KNOWS|MENTORS]-(other:Person)
         RETURN p, count(DISTINCT other) AS connections
         ORDER BY connections DESC
         LIMIT 5`,
      );

      const largestNetworks = networkResult.records.map((rec) => ({
        person: extractPerson(rec.get("p")),
        connectionCount: toNumber(rec.get("connections")),
      }));

      return {
        totalPeople: toNumber(counts.get("people")),
        totalCompanies: toNumber(counts.get("companies")),
        totalProjects: toNumber(counts.get("projects")),
        totalSkills: toNumber(counts.get("skills")),
        totalRelationships: toNumber(counts.get("relationships")),
        topSkills,
        largestNetworks,
      };
    } finally {
      await session.close();
    }
  }
}

export const statsRepository = new StatsRepository();
