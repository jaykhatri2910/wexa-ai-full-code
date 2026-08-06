export interface Person {
  id: string;
  name: string;
  title: string;
  location: string;
  yearsExperience: number;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  employeeCount?: number;
}

export interface Skill {
  id: string;
  name: string;
  usageCount?: number;
}

export interface Project {
  id: string;
  name: string;
  contributorCount?: number;
}

export interface PersonProfile extends Person {
  company?: Company;
  skills: Skill[];
  projects: Project[];
  connections: Person[];
  mentors: Person[];
  mentees: Person[];
}

export interface SkillRecommendation {
  person: Person;
  score: number;
  reasons: string[];
  sharedSkills: Skill[];
  mutualConnections: Person[];
  sharedProjects: Project[];
}

export interface MentorRecommendation {
  mentor: Person;
  score: number;
  sharedDomain: Skill[];
  reasons: string[];
}

export interface UndiscoveredConnection {
  person: Person;
  sharedProjects: Project[];
  reason: string;
}

export interface Recommendations {
  skillBased: SkillRecommendation[];
  mentors: MentorRecommendation[];
  undiscovered: UndiscoveredConnection[];
}

export interface PathNode {
  id: string;
  name: string;
  type: string;
  title?: string;
}

export interface PathResult {
  nodes: PathNode[];
  relationships: Array<{ type: string }>;
  length: number;
}

export interface NetworkResult {
  people: Person[];
  graphNodes: GraphNode[];
  graphLinks: GraphLink[];
}

export interface GraphNode {
  id: string;
  label: string;
  type: "Person" | "Company" | "Skill" | "Project";
  size?: number;
  color?: string;
  extra?: Record<string, unknown>;
}

export interface GraphLink {
  source: string;
  target: string;
  type: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface DashboardStats {
  totalPeople: number;
  totalCompanies: number;
  totalProjects: number;
  totalSkills: number;
  totalRelationships: number;
  topSkills: Array<{ skill: Skill; count: number }>;
  largestNetworks: Array<{ person: Person; connectionCount: number }>;
}

export interface SearchResult {
  people: Person[];
  companies: Company[];
  skills: Skill[];
  projects: Project[];
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}
