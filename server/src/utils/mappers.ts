import { Record as Neo4jRecord, Integer } from "neo4j-driver";
import {
  Person,
  Company,
  Skill,
  Project,
  PersonProfile,
  GraphNode,
  GraphLink,
  GraphData,
  PathNode,
  PathResult,
} from "../types/index";

// Safe integer conversion for Neo4j Integer type
export function toNumber(value: Integer | number | null | undefined): number {
  if (value == null) return 0;
  if (typeof value === "number") return value;
  return value.toNumber();
}

export function mapPerson(record: Neo4jRecord, alias = "p"): Person {
  const node = record.get(alias);
  const props = node.properties;
  return {
    id: props.id,
    name: props.name,
    title: props.title,
    location: props.location,
    yearsExperience: toNumber(props.yearsExperience),
  };
}

export function mapCompany(record: Neo4jRecord, alias = "c"): Company {
  const node = record.get(alias);
  const props = node.properties;
  return {
    id: props.id,
    name: props.name,
    industry: props.industry,
  };
}

export function mapSkill(record: Neo4jRecord, alias = "s"): Skill {
  const node = record.get(alias);
  const props = node.properties;
  return {
    id: props.id,
    name: props.name,
  };
}

export function mapProject(record: Neo4jRecord, alias = "proj"): Project {
  const node = record.get(alias);
  const props = node.properties;
  return {
    id: props.id,
    name: props.name,
  };
}

export function mapNodeToGraphNode(node: {
  labels: string[];
  properties: Record<string, unknown>;
  identity: { toNumber: () => number };
}): GraphNode {
  const label = node.labels[0] as "Person" | "Company" | "Skill" | "Project";
  const props = node.properties as Record<string, string | number>;

  const colorMap = {
    Person: "#6366f1",
    Company: "#f59e0b",
    Skill: "#10b981",
    Project: "#8b5cf6",
  };

  const sizeMap = {
    Person: 6,
    Company: 10,
    Skill: 4,
    Project: 7,
  };

  return {
    id: String(props.id),
    label: String(props.name),
    type: label,
    size: sizeMap[label] || 5,
    color: colorMap[label] || "#6366f1",
    extra: props,
  };
}

export function buildGraphData(
  records: Neo4jRecord[],
  pathAlias = "path",
): GraphData {
  const nodesMap = new Map<string, GraphNode>();
  const linksSet = new Set<string>();
  const links: GraphLink[] = [];

  for (const record of records) {
    const path = record.get(pathAlias);
    if (!path) continue;

    const segments = path.segments as Array<{
      start: {
        labels: string[];
        properties: Record<string, unknown>;
        identity: { toNumber: () => number };
      };
      relationship: {
        type: string;
        start: { toNumber: () => number };
        end: { toNumber: () => number };
        properties: Record<string, unknown>;
      };
      end: {
        labels: string[];
        properties: Record<string, unknown>;
        identity: { toNumber: () => number };
      };
    }>;

    for (const seg of segments) {
      const startNode = mapNodeToGraphNode(seg.start);
      const endNode = mapNodeToGraphNode(seg.end);

      if (!nodesMap.has(startNode.id)) nodesMap.set(startNode.id, startNode);
      if (!nodesMap.has(endNode.id)) nodesMap.set(endNode.id, endNode);

      const linkKey = `${startNode.id}-${seg.relationship.type}-${endNode.id}`;
      if (!linksSet.has(linkKey)) {
        linksSet.add(linkKey);
        links.push({
          source: startNode.id,
          target: endNode.id,
          type: seg.relationship.type,
        });
      }
    }
  }

  return {
    nodes: Array.from(nodesMap.values()),
    links,
  };
}

export function buildSimpleGraphData(
  personNode: Person,
  neighbors: Array<{ node: GraphNode; relType: string }>,
  centerExtra?: Record<string, unknown>,
): GraphData {
  const nodes: GraphNode[] = [
    {
      id: personNode.id,
      label: personNode.name,
      type: "Person",
      size: 10,
      color: "#6366f1",
      extra: centerExtra,
    },
  ];
  const links: GraphLink[] = [];

  for (const { node, relType } of neighbors) {
    nodes.push(node);
    links.push({ source: personNode.id, target: node.id, type: relType });
  }

  return { nodes, links };
}
