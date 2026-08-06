import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  Briefcase,
  Clock,
  Zap,
  FolderGit2,
  Users,
  Network,
  GitBranch,
  Brain,
  Sparkles,
  UserSearch,
  Building2,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import {
  usePerson,
  useNetwork,
  useRecommendations,
  useCompanyNetwork,
} from "../hooks/useApi";
import { Avatar, PersonMini } from "../components/PersonCard";
import { ProfileSkeleton, GraphSkeleton } from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/ErrorState";
import {
  SkillRecommendationCard,
  MentorCard,
  UndiscoveredCard,
  RecommendationSection,
} from "../components/RecommendationCards";
import GraphVisualization from "../components/GraphVisualization";
import PathFinder from "../components/PathFinder";
import type { GraphNode, GraphLink } from "../types";

type Tab =
  "overview" | "network" | "recommendations" | "pathfinder" | "company";

const TABS: { id: Tab; label: string; icon: typeof Network }[] = [
  { id: "overview", label: "Overview", icon: Users },
  { id: "network", label: "2-Hop Network", icon: Network },
  { id: "recommendations", label: "Recommendations", icon: Brain },
  { id: "pathfinder", label: "Path Finder", icon: GitBranch },
  { id: "company", label: "Company Network", icon: Building2 },
];

export default function PersonPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>("overview");

  const { data: person, isLoading, isError, error, refetch } = usePerson(id!);

  if (isLoading) return <ProfileSkeleton />;
  if (isError)
    return (
      <ErrorState
        type={
          ((error as Error)?.message ?? "").includes("not found")
            ? "notfound"
            : "error"
        }
        message={(error as Error)?.message}
        onRetry={() => refetch()}
      />
    );
  if (!person) return <EmptyState title="Person not found" />;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Back */}
      <Link to="/people" className="btn-ghost inline-flex text-sm -ml-2">
        <ArrowLeft className="w-4 h-4" />
        Back to People
      </Link>

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <Avatar name={person.name} size="xl" />
          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <h1 className="text-2xl font-bold text-text-primary">
                {person.name}
              </h1>
              <p className="text-text-secondary mt-0.5">{person.title}</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {person.location && (
                <span className="flex items-center gap-1.5 text-sm text-text-muted">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  {person.location}
                </span>
              )}
              {person.company && (
                <span className="flex items-center gap-1.5 text-sm text-text-muted">
                  <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                  {person.company.name}
                  <span className="badge badge-company text-[10px]">
                    {person.company.industry}
                  </span>
                </span>
              )}
              <span className="flex items-center gap-1.5 text-sm text-text-muted">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                {person.yearsExperience} years experience
              </span>
            </div>

            {/* Quick stats */}
            <div className="flex flex-wrap gap-3 pt-1">
              {[
                {
                  label: "Skills",
                  value: person.skills.length,
                  color: "text-emerald-400",
                },
                {
                  label: "Projects",
                  value: person.projects.length,
                  color: "text-violet-400",
                },
                {
                  label: "Connections",
                  value: person.connections.length,
                  color: "text-indigo-400",
                },
                {
                  label: "Mentors",
                  value: person.mentors.length,
                  color: "text-accent-lighter",
                },
                {
                  label: "Mentees",
                  value: person.mentees.length,
                  color: "text-pink-400",
                },
              ].map(({ label, value, color }) => (
                <div
                  key={label}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-tertiary rounded-xl border border-border-subtle"
                >
                  <span className={`text-sm font-bold tabular-nums ${color}`}>
                    {value}
                  </span>
                  <span className="text-xs text-text-muted">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-bg-secondary rounded-xl border border-border-subtle overflow-x-auto no-scrollbar">
        {TABS.map(({ id: tabId, label, icon: Icon }) => (
          <button
            key={tabId}
            onClick={() => setTab(tabId)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 ${
              tab === tabId
                ? "bg-bg-card text-text-primary shadow-card border border-border-subtle"
                : "text-text-muted hover:text-text-primary"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {tab === "overview" && <OverviewTab person={person} />}
        {tab === "network" && <NetworkTab personId={id!} />}
        {tab === "recommendations" && <RecommendationsTab personId={id!} />}
        {tab === "pathfinder" && <PathFinderTab personId={id!} />}
        {tab === "company" && <CompanyNetworkTab personId={id!} />}
      </div>
    </div>
  );
}

// ─── Overview tab ─────────────────────────────────────────────────────────────
function OverviewTab({
  person,
}: {
  person: ReturnType<typeof usePerson>["data"];
}) {
  if (!person) return null;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Skills */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-text-primary">Skills</h2>
          <span className="badge badge-skill text-[10px]">
            {person.skills.length}
          </span>
        </div>
        {person.skills.length === 0 ? (
          <p className="text-text-muted text-xs">No skills listed</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {person.skills.map((s) => (
              <span key={s.id} className="badge badge-skill">
                {s.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Projects */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <FolderGit2 className="w-4 h-4 text-violet-400" />
          <h2 className="text-sm font-semibold text-text-primary">Projects</h2>
          <span className="badge badge-project text-[10px]">
            {person.projects.length}
          </span>
        </div>
        {person.projects.length === 0 ? (
          <p className="text-text-muted text-xs">No projects listed</p>
        ) : (
          <div className="space-y-1.5">
            {person.projects.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2 p-2 rounded-lg bg-bg-tertiary"
              >
                <FolderGit2 className="w-3 h-3 text-violet-400 flex-shrink-0" />
                <span className="text-xs text-text-secondary">{p.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Connections */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-text-primary">
            Connections
          </h2>
          <span className="badge badge-person text-[10px]">
            {person.connections.length}
          </span>
        </div>
        {person.connections.length === 0 ? (
          <p className="text-text-muted text-xs">No direct connections</p>
        ) : (
          <div className="space-y-0.5 max-h-48 overflow-y-auto no-scrollbar">
            {person.connections.map((c) => (
              <PersonMini key={c.id} person={c} />
            ))}
          </div>
        )}
      </div>

      {/* Mentors */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent-lighter" />
          <h2 className="text-sm font-semibold text-text-primary">
            Mentors & Mentees
          </h2>
        </div>
        <div className="space-y-3">
          {person.mentors.length > 0 && (
            <div>
              <p className="text-[10px] text-text-muted uppercase tracking-wider mb-1.5">
                Mentors
              </p>
              <div className="space-y-0.5">
                {person.mentors.map((m) => (
                  <PersonMini key={m.id} person={m} />
                ))}
              </div>
            </div>
          )}
          {person.mentees.length > 0 && (
            <div>
              <p className="text-[10px] text-text-muted uppercase tracking-wider mb-1.5">
                Mentees
              </p>
              <div className="space-y-0.5">
                {person.mentees.map((m) => (
                  <PersonMini key={m.id} person={m} />
                ))}
              </div>
            </div>
          )}
          {person.mentors.length === 0 && person.mentees.length === 0 && (
            <p className="text-text-muted text-xs">No mentor relationships</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── 2-Hop Network tab ────────────────────────────────────────────────────────
function NetworkTab({ personId }: { personId: string }) {
  const { data, isLoading, isError, error, refetch } = useNetwork(personId);

  if (isLoading) return <GraphSkeleton />;
  if (isError)
    return (
      <ErrorState
        type="error"
        message={(error as Error)?.message}
        onRetry={() => refetch()}
      />
    );
  if (!data || data.graphNodes.length === 0)
    return (
      <EmptyState
        title="No network data"
        message="This person has no known connections within 2 hops"
      />
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">
            2-Hop Network Graph
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            {data.people.length} people reachable via KNOWS/MENTORS
            relationships within 2 hops
          </p>
        </div>
        <span className="badge badge-person">{data.people.length} nodes</span>
      </div>
      <GraphVisualization
        nodes={data.graphNodes as GraphNode[]}
        links={data.graphLinks as GraphLink[]}
        height={480}
      />
      <div className="p-4 bg-bg-tertiary rounded-xl border border-border-subtle">
        <p className="text-xs font-mono text-text-muted leading-relaxed">
          <span className="text-accent-lighter">
            // Cypher Query 1 — 2-hop traversal
          </span>
          <br />
          <span className="text-indigo-400">MATCH</span> (center:Person {"{"}id:
          $personId{"}"}) <br />
          <span className="text-indigo-400">MATCH</span> path =
          (center)-[:KNOWS|MENTORS*1..2]-(other:Person) <br />
          <span className="text-indigo-400">WHERE</span> other.id &lt;&gt;
          $personId <br />
          <span className="text-indigo-400">RETURN DISTINCT</span> other,
          min(length(path)) <span className="text-indigo-400">AS</span> dist
        </p>
      </div>
    </div>
  );
}

// ─── Recommendations tab ──────────────────────────────────────────────────────
function RecommendationsTab({ personId }: { personId: string }) {
  const { data, isLoading, isError, error, refetch } =
    useRecommendations(personId);

  if (isLoading)
    return (
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card p-5 space-y-3 animate-pulse">
            <div className="h-4 w-32 bg-bg-tertiary rounded" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[0, 1].map((j) => (
                <div key={j} className="h-24 bg-bg-tertiary rounded-xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  if (isError)
    return (
      <ErrorState
        type="error"
        message={(error as Error)?.message}
        onRetry={() => refetch()}
      />
    );
  if (!data) return <EmptyState />;

  const totalRecs =
    data.skillBased.length + data.mentors.length + data.undiscovered.length;

  return (
    <div className="space-y-8">
      {totalRecs === 0 && (
        <EmptyState
          title="No recommendations yet"
          message="Connect with more people to unlock recommendations"
        />
      )}

      {/* Skill-based */}
      {data.skillBased.length > 0 && (
        <RecommendationSection
          title="Skill-Based Matches"
          description="People sharing skills, mutual connections, or projects — scored by relevance"
          icon={Zap}
          count={data.skillBased.length}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.skillBased.map((rec) => (
              <SkillRecommendationCard key={rec.person.id} rec={rec} />
            ))}
          </div>
        </RecommendationSection>
      )}

      {/* Mentors */}
      {data.mentors.length > 0 && (
        <RecommendationSection
          title="Recommended Mentors"
          description="Experienced professionals with matching expertise who can guide your growth"
          icon={Sparkles}
          count={data.mentors.length}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.mentors.map((rec) => (
              <MentorCard key={rec.mentor.id} rec={rec} />
            ))}
          </div>
        </RecommendationSection>
      )}

      {/* Undiscovered */}
      {data.undiscovered.length > 0 && (
        <RecommendationSection
          title="Hidden Connections"
          description="Worked together on projects but never directly connected — bridge the gap"
          icon={UserSearch}
          count={data.undiscovered.length}
        >
          <div className="card p-3 space-y-0.5">
            {data.undiscovered.map((conn) => (
              <UndiscoveredCard key={conn.person.id} conn={conn} />
            ))}
          </div>
        </RecommendationSection>
      )}
    </div>
  );
}

// ─── Path Finder tab ──────────────────────────────────────────────────────────
function PathFinderTab({ personId }: { personId: string }) {
  return (
    <div className="card p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-accent-lighter" />
          Shortest Path Finder
        </h2>
        <p className="text-xs text-text-muted">
          Find the shortest relationship chain between any two professionals
          using Cypher's{" "}
          <code className="text-accent-lighter font-mono">shortestPath()</code>
        </p>
      </div>
      <PathFinder defaultFromId={personId} />
      <div className="p-4 bg-bg-tertiary rounded-xl border border-border-subtle">
        <p className="text-xs font-mono text-text-muted leading-relaxed">
          <span className="text-accent-lighter">
            // Cypher Query 2 — Shortest path
          </span>
          <br />
          <span className="text-indigo-400">MATCH</span> (a:Person {"{"}id:
          $fromId{"}"}), (b:Person {"{"}id: $toId{"}"}) <br />
          <span className="text-indigo-400">MATCH</span> path =
          shortestPath((a)-[*..6]-(b)) <br />
          <span className="text-indigo-400">RETURN</span> [n{" "}
          <span className="text-indigo-400">IN</span> nodes(path) | n.name]{" "}
          <span className="text-indigo-400">AS</span> pathNodes, length(path){" "}
          <span className="text-indigo-400">AS</span> hops
        </p>
      </div>
    </div>
  );
}

// ─── Company Network tab ──────────────────────────────────────────────────────
function CompanyNetworkTab({ personId }: { personId: string }) {
  const { data, isLoading, isError, error, refetch } =
    useCompanyNetwork(personId);

  if (isLoading) return <GraphSkeleton />;
  if (isError)
    return (
      <ErrorState
        type="error"
        message={(error as Error)?.message}
        onRetry={() => refetch()}
      />
    );
  if (!data || data.graphNodes.length === 0)
    return (
      <EmptyState
        title="No company network"
        message="This person has no company connections to display"
      />
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">
            Company Network Graph
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            {data.people.length} professionals connected through shared
            companies
          </p>
        </div>
        <span className="badge badge-company">
          {data.graphNodes.filter((n) => n.type === "Company").length} companies
        </span>
      </div>
      <GraphVisualization
        nodes={data.graphNodes as GraphNode[]}
        links={data.graphLinks as GraphLink[]}
        height={480}
      />
      <div className="p-4 bg-bg-tertiary rounded-xl border border-border-subtle">
        <p className="text-xs font-mono text-text-muted leading-relaxed">
          <span className="text-accent-lighter">
            // Cypher Query 5 — Multi-company network traversal
          </span>
          <br />
          <span className="text-indigo-400">MATCH</span> (p:Person {"{"}id:
          $personId{"}"})-[:WORKS_AT]-&gt;(c1:Company) <br />
          <span className="text-indigo-400">MATCH</span>{" "}
          (c1)&lt;-[:WORKS_AT]-(colleague:Person) <br />
          <span className="text-indigo-400">OPTIONAL MATCH</span>{" "}
          (colleague)-[:WORKS_AT]-&gt;(c2:Company) <br />
          <span className="text-indigo-400">OPTIONAL MATCH</span>{" "}
          (c2)&lt;-[:WORKS_AT]-(extended:Person) <br />
          <span className="text-indigo-400">RETURN</span> colleague, c1,
          extended, c2
        </p>
      </div>
    </div>
  );
}
