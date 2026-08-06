import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GitBranch, ArrowRight, Loader2, ChevronRight } from "lucide-react";
import { usePeople, usePath } from "../hooks/useApi";
import { cn } from "../lib/utils";
import type { Person } from "../types";

const NODE_TYPE_COLORS: Record<string, string> = {
  Person: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  Company: "bg-amber-500/10  text-amber-400  border-amber-500/20",
  Skill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Project: "bg-violet-500/10 text-violet-400 border-violet-500/20",
};

const REL_COLORS: Record<string, string> = {
  KNOWS: "text-indigo-400",
  MENTORS: "text-violet-400",
  WORKS_AT: "text-amber-400",
  HAS_SKILL: "text-emerald-400",
  WORKED_ON: "text-pink-400",
};

interface PathFinderProps {
  defaultFromId?: string;
}

export default function PathFinder({ defaultFromId }: PathFinderProps) {
  const navigate = useNavigate();
  const { data: people = [] } = usePeople(100);

  const [fromId, setFromId] = useState(defaultFromId ?? "");
  const [toId, setToId] = useState("");
  const [search, setSearch] = useState({ from: "", to: "" });
  const [ready, setReady] = useState(false);

  const {
    data: path,
    isLoading,
    isError,
    error,
    refetch,
  } = usePath(fromId, toId);

  const filtered = (term: string): Person[] =>
    people
      .filter(
        (p) =>
          p.name.toLowerCase().includes(term.toLowerCase()) ||
          p.title.toLowerCase().includes(term.toLowerCase()),
      )
      .slice(0, 6);

  const fromPerson = people.find((p) => p.id === fromId);
  const toPerson = people.find((p) => p.id === toId);

  const handleFind = () => {
    if (fromId && toId && fromId !== toId) setReady(true);
  };

  return (
    <div className="space-y-4">
      {/* Pickers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* From */}
        <div className="space-y-2">
          <label className="text-xs text-text-muted font-medium">From</label>
          <div className="relative">
            <input
              className="input pr-8"
              placeholder="Search person…"
              value={search.from}
              onChange={(e) => {
                setSearch((s) => ({ ...s, from: e.target.value }));
                setReady(false);
              }}
            />
            {search.from.length >= 2 && !fromId && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-bg-card border border-border-muted rounded-xl shadow-card z-20 overflow-hidden">
                {filtered(search.from).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setFromId(p.id);
                      setSearch((s) => ({ ...s, from: p.name }));
                      setReady(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-bg-hover transition-colors"
                  >
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-text-muted">{p.title}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
          {fromPerson && (
            <p className="text-xs text-emerald-400 flex items-center gap-1">
              ✓ {fromPerson.name}
            </p>
          )}
        </div>

        {/* To */}
        <div className="space-y-2">
          <label className="text-xs text-text-muted font-medium">To</label>
          <div className="relative">
            <input
              className="input"
              placeholder="Search person…"
              value={search.to}
              onChange={(e) => {
                setSearch((s) => ({ ...s, to: e.target.value }));
                setReady(false);
              }}
            />
            {search.to.length >= 2 && !toId && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-bg-card border border-border-muted rounded-xl shadow-card z-20 overflow-hidden">
                {filtered(search.to)
                  .filter((p) => p.id !== fromId)
                  .map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setToId(p.id);
                        setSearch((s) => ({ ...s, to: p.name }));
                        setReady(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-bg-hover transition-colors"
                    >
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-text-muted">{p.title}</p>
                    </button>
                  ))}
              </div>
            )}
          </div>
          {toPerson && (
            <p className="text-xs text-emerald-400">✓ {toPerson.name}</p>
          )}
        </div>
      </div>

      <button
        onClick={handleFind}
        disabled={!fromId || !toId || fromId === toId || isLoading}
        className="btn-primary w-full justify-center disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Finding path…
          </>
        ) : (
          <>
            <GitBranch className="w-4 h-4" /> Find Shortest Path
          </>
        )}
      </button>

      {/* Result */}
      {ready && !isLoading && (
        <div className="animate-slide-up">
          {isError && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {(error as Error)?.message ?? "Could not find path"}
            </div>
          )}

          {!isError && path === null && (
            <div className="p-4 rounded-xl bg-bg-tertiary border border-border-subtle text-center">
              <p className="text-text-muted text-sm">
                No path found between these two people
              </p>
              <p className="text-text-dimmed text-xs mt-1">
                They may not be connected within 6 hops
              </p>
            </div>
          )}

          {!isError && path && (
            <div className="p-4 rounded-xl bg-bg-tertiary border border-border-subtle space-y-3">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-accent-lighter" />
                <span className="text-sm font-semibold text-text-primary">
                  Path found — {path.length} hop{path.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {path.nodes.map((node, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <button
                      onClick={() =>
                        node.type === "Person" && navigate(`/person/${node.id}`)
                      }
                      className={cn(
                        "badge border text-xs font-medium transition-all duration-200",
                        NODE_TYPE_COLORS[node.type] ?? "badge-person",
                        node.type === "Person" &&
                          "hover:scale-105 cursor-pointer",
                      )}
                    >
                      {node.name}
                    </button>
                    {i < path.nodes.length - 1 && (
                      <div className="flex items-center gap-1">
                        <span
                          className={cn(
                            "text-[10px] font-mono",
                            REL_COLORS[path.relationships[i]?.type] ??
                              "text-text-muted",
                          )}
                        >
                          {path.relationships[i]?.type}
                        </span>
                        <ChevronRight className="w-3 h-3 text-text-dimmed" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
