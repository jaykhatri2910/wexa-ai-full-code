import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../lib/api";

export const useStats = () =>
  useQuery({
    queryKey: ["stats"],
    queryFn: () => apiClient.stats(),
    staleTime: 60_000,
  });

export const usePeople = (limit = 50, skip = 0) =>
  useQuery({
    queryKey: ["people", limit, skip],
    queryFn: () => apiClient.people(limit, skip),
  });

export const useCompanies = () =>
  useQuery({
    queryKey: ["companies"],
    queryFn: () => apiClient.companies(),
    staleTime: 120_000,
  });

export const useSkills = () =>
  useQuery({
    queryKey: ["skills"],
    queryFn: () => apiClient.skills(),
    staleTime: 120_000,
  });

export const useProjects = () =>
  useQuery({
    queryKey: ["projects"],
    queryFn: () => apiClient.projects(),
    staleTime: 120_000,
  });

export const usePerson = (id: string) =>
  useQuery({
    queryKey: ["person", id],
    queryFn: () => apiClient.person(id),
    enabled: !!id,
  });

export const useNetwork = (id: string) =>
  useQuery({
    queryKey: ["network", id],
    queryFn: () => apiClient.network(id),
    enabled: !!id,
  });

export const useRecommendations = (id: string) =>
  useQuery({
    queryKey: ["recommendations", id],
    queryFn: () => apiClient.recommendations(id),
    enabled: !!id,
  });

export const usePath = (fromId: string, toId: string) =>
  useQuery({
    queryKey: ["path", fromId, toId],
    queryFn: () => apiClient.path(fromId, toId),
    enabled: !!fromId && !!toId && fromId !== toId,
    retry: false,
  });

export const useCompanyNetwork = (id: string) =>
  useQuery({
    queryKey: ["company-network", id],
    queryFn: () => apiClient.companyNetwork(id),
    enabled: !!id,
  });

export const useSearch = (query: string) =>
  useQuery({
    queryKey: ["search", query],
    queryFn: () => apiClient.search(query),
    enabled: query.trim().length >= 2,
    staleTime: 30_000,
  });

export const useHealth = () =>
  useQuery({
    queryKey: ["health"],
    queryFn: () => apiClient.health(),
    refetchInterval: 30_000,
    retry: 1,
  });
