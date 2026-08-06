import {
  Users,
  Building2,
  FolderGit2,
  Zap,
  GitBranch,
  TrendingUp,
  Network,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useStats } from "../hooks/useApi";
import { StatCard } from "../components/StatCard";
import { StatCardSkeleton } from "../components/Skeleton";
import { ErrorState } from "../components/ErrorState";
import { PersonMini } from "../components/PersonCard";
import { cn } from "../lib/utils";

export default function DashboardPage() {
  const { data: stats, isLoading, isError, error, refetch } = useStats();

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <span className="badge badge-person">Graph DB</span>
        </div>
        <p className="text-text-muted text-sm">
          Professional network powered by CognoDB — explore relationships, not
          just records.
        </p>
      </div>

      {/* Stats grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          type="offline"
          message={(error as Error)?.message}
          onRetry={() => refetch()}
        />
      ) : stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <StatCard
            title="People"
            value={stats.totalPeople}
            icon={<Users className="w-5 h-5 text-indigo-400" />}
            iconBg="bg-indigo-500/10"
            subtitle="professionals"
          />
          <StatCard
            title="Companies"
            value={stats.totalCompanies}
            icon={<Building2 className="w-5 h-5 text-amber-400" />}
            iconBg="bg-amber-500/10"
            subtitle="organisations"
          />
          <StatCard
            title="Projects"
            value={stats.totalProjects}
            icon={<FolderGit2 className="w-5 h-5 text-violet-400" />}
            iconBg="bg-violet-500/10"
            subtitle="collaborations"
          />
          <StatCard
            title="Skills"
            value={stats.totalSkills}
            icon={<Zap className="w-5 h-5 text-emerald-400" />}
            iconBg="bg-emerald-500/10"
            subtitle="competencies"
          />
          <StatCard
            title="Relationships"
            value={stats.totalRelationships}
            icon={<GitBranch className="w-5 h-5 text-accent-lighter" />}
            iconBg="bg-accent/10"
            subtitle="graph edges"
          />
        </div>
      ) : null}

      {/* Why Graph DB callout */}
      <div className="card p-6 border-accent/20 bg-gradient-to-br from-accent/5 to-indigo-500/5 space-y-3">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-accent-lighter" />
          <h2 className="text-sm font-semibold text-text-primary">
            Why Graph Database?
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: "O(1) Relationship Traversal",
              desc: "Finding 2-hop connections requires no JOINs — the graph naturally follows edges in constant time per hop.",
              color: "text-indigo-400",
            },
            {
              title: "Native Path Finding",
              desc: "shortestPath() is a first-class Cypher operation. In SQL, this needs recursive CTEs with exponential growth.",
              color: "text-violet-400",
            },
            {
              title: "Multi-dimensional Similarity",
              desc: "Recommend by shared skills + mutual connections + shared projects in a single graph traversal query.",
              color: "text-emerald-400",
            },
          ].map(({ title, desc, color }) => (
            <div key={title} className="space-y-1.5">
              <p className={cn("text-xs font-semibold", color)}>{title}</p>
              <p className="text-xs text-text-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom grid: top skills + largest networks */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Popular Skills */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-text-primary">
                  Popular Skills
                </h2>
              </div>
              <Link
                to="/skills"
                className="text-xs text-accent-lighter hover:text-accent transition-colors"
              >
                View all →
              </Link>
            </div>
            <div className="space-y-2.5">
              {stats.topSkills.map(({ skill, count }, i) => {
                const max = stats.topSkills[0]?.count ?? 1;
                const pct = Math.round((count / max) * 100);
                return (
                  <div key={skill.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-text-muted w-4 tabular-nums">
                          {i + 1}
                        </span>
                        <span className="text-text-primary font-medium">
                          {skill.name}
                        </span>
                      </div>
                      <span className="text-text-muted">{count} people</span>
                    </div>
                    <div className="h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Largest Networks */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-text-primary">
                  Largest Networks
                </h2>
              </div>
              <Link
                to="/people"
                className="text-xs text-accent-lighter hover:text-accent transition-colors"
              >
                View all →
              </Link>
            </div>
            <div className="space-y-1">
              {stats.largestNetworks.map(({ person, connectionCount }, i) => (
                <div key={person.id} className="flex items-center gap-3 group">
                  <span
                    className={cn(
                      "w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0",
                      i === 0
                        ? "bg-amber-500/20 text-amber-400"
                        : i === 1
                          ? "bg-bg-tertiary text-text-muted"
                          : i === 2
                            ? "bg-amber-900/20 text-amber-700"
                            : "bg-bg-tertiary text-text-dimmed",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <PersonMini person={person} />
                  </div>
                  <span className="badge badge-person text-[10px] flex-shrink-0">
                    {connectionCount} connections
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
