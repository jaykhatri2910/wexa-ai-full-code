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
}

export interface Skill {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  name: string;
}

export interface PersonProfile extends Person {
  company?: Company;
  skills: Skill[];
  projects: Project[];
  connections: Person[];
  mentors: Person[];
  mentees: Person[];
}

export interface Recommendation {
  person: Person;
  score: number;
  reasons: string[];
  sharedSkills: Skill[];
  mutualConnections: Person[];
  sharedProjects: Project[];
}

export interface PathNode {
  id: string;
  type: "Person" | "Company" | "Skill" | "Project";
  name: string;
  title?: string;
}

export interface PathRelationship {
  type: string;
  direction: "outgoing" | "incoming";
}

export interface PathResult {
  nodes: PathNode[];
  relationships: PathRelationship[];
  length: number;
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

export interface ApiError {
  success: false;
  error: string;
  message: string;
}
