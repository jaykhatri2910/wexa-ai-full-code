import { useState } from "react";
import { Users, Search } from "lucide-react";
import { usePeople } from "../hooks/useApi";
import { PersonCard } from "../components/PersonCard";
import { ListSkeleton } from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/ErrorState";

export default function PeoplePage() {
  const [query, setQuery] = useState("");
  const {
    data: people = [],
    isLoading,
    isError,
    error,
    refetch,
  } = usePeople(100);

  const filtered = query.trim()
    ? people.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.title.toLowerCase().includes(query.toLowerCase()) ||
          p.location.toLowerCase().includes(query.toLowerCase()),
      )
    : people;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-primary">People</h1>
            {!isLoading && (
              <span className="badge badge-person">{people.length}</span>
            )}
          </div>
          <p className="text-text-muted text-sm">
            Browse all professionals in the network
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            className="input pl-9"
            placeholder="Filter by name, title, location…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <ListSkeleton count={12} />
      ) : isError ? (
        <ErrorState
          type="error"
          message={(error as Error)?.message}
          onRetry={() => refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={query ? "No matches found" : "No people yet"}
          message={
            query
              ? `No professionals match "${query}"`
              : "Run the seed script to populate data"
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </div>
      )}
    </div>
  );
}
