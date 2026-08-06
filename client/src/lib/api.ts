import axios from "axios";
import type {
  ApiResponse,
  DashboardStats,
  SearchResult,
  Person,
  PersonProfile,
  NetworkResult,
  Recommendations,
  PathResult,
  Company,
  Skill,
  Project,
} from "../types/index";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Response interceptor to unwrap data
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message || err.message || "Network error";
    return Promise.reject(new Error(message));
  },
);

async function get<T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<T> {
  const res = await api.get<ApiResponse<T>>(url, { params });
  return res.data.data;
}

// ─── API functions ────────────────────────────────────────────────────────────
export const apiClient = {
  health: () => api.get("/health").then((r) => r.data),

  stats: () => get<DashboardStats>("/stats"),

  search: (q: string) => get<SearchResult>("/search", { q }),

  people: (limit = 50, skip = 0) => get<Person[]>("/people", { limit, skip }),

  companies: () => get<(Company & { employeeCount: number })[]>("/companies"),

  skills: () => get<(Skill & { usageCount: number })[]>("/skills"),

  projects: () => get<(Project & { contributorCount: number })[]>("/projects"),

  person: (id: string) => get<PersonProfile>(`/person/${id}`),

  network: (id: string) => get<NetworkResult>(`/person/${id}/network`),

  recommendations: (id: string) =>
    get<Recommendations>(`/person/${id}/recommendations`),

  path: (fromId: string, toId: string) =>
    get<PathResult | null>(`/person/${fromId}/path/${toId}`),

  companyNetwork: (id: string) =>
    get<NetworkResult>(`/person/${id}/company-network`),
};
