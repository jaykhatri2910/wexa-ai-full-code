import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  Users,
  Building2,
  Zap,
  FolderGit2,
  Loader2,
} from "lucide-react";
import { useSearch } from "../hooks/useApi";
import { PersonCard } from "../components/PersonCard";
import { EmptyState } from "../components/ErrorState";
import { cn } from "../lib/utils";

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState(params.get("q") ?? "");
  const [debouncedQ, setDebouncedQ] = useState(params.get("q") ?? "");

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(input);
      if (input.trim()) setParams({ q: input.trim() });
      else setParams({});
    }, 350);
    return () => clearTimeout(t);
  }, [input, setParams]);

  const { data, isLoading, isFetching } = useSearch(debouncedQ);
  const hasResults =
    data &&
    data.people.length +
      data.companies.length +
      data.skills.length +
      data.projects.length >
      0;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-text-primary">Search</h1>
        <p className="text-text-muted text-sm">
          Search across people, companies, skills, and projects
        </p>
      </div>

      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
        <input
          autoFocus
          className="input pl-11 py-3 text-base"
          placeholder="Search the network…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        {(isLoading || isFetching) && (
          <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted animate-spin" />
        )}
      </div>

      {/* Results */}
      {debouncedQ.length < 2 && (
        <div className="text-center py-16 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-bg-tertiary border border-border-subtle flex items-center justify-center">
            <Search className="w-5 h-5 text-text-muted" />
          </div>
          <p className="text-text-muted text-sm">
            Type at least 2 characters to search
          </p>
        </div>
      )}

      {debouncedQ.length >= 2 && !isLoading && !hasResults && (
        <EmptyState
          title="No results found"
          message={`Nothing matched "${debouncedQ}" — try a different term`}
        />
      )}

      {hasResults && (
        <div className="space-y-8 animate-fade-in">
          {/* People */}
          {data!.people.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-semibold text-text-primary">
                  People
                </h2>
                <span className="badge badge-person text-[10px]">
                  {data!.people.length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data!.people.map((p) => (
                  <PersonCard key={p.id} person={p} />
                ))}
              </div>
            </section>
          )}

          {/* Companies */}
          {data!.companies.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-text-primary">
                  Companies
                </h2>
                <span className="badge badge-company text-[10px]">
                  {data!.companies.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {data!.companies.map((c) => (
                  <span key={c.id} className="badge badge-company px-3 py-1.5">
                    {c.name} · {c.industry}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Skills */}
          {data!.skills.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-text-primary">
                  Skills
                </h2>
                <span className="badge badge-skill text-[10px]">
                  {data!.skills.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {data!.skills.map((s) => (
                  <span key={s.id} className="badge badge-skill px-3 py-1.5">
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {data!.projects.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-violet-400" />
                <h2 className="text-sm font-semibold text-text-primary">
                  Projects
                </h2>
                <span className="badge badge-project text-[10px]">
                  {data!.projects.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {data!.projects.map((p) => (
                  <span key={p.id} className="badge badge-project px-3 py-1.5">
                    {p.name}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
