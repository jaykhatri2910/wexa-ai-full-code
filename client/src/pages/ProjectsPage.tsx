import { FolderGit2, Users } from "lucide-react";
import { useProjects } from "../hooks/useApi";
import { ListSkeleton } from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/ErrorState";

export default function ProjectsPage() {
  const {
    data: projects = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useProjects();

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-text-primary">Projects</h1>
          {!isLoading && (
            <span className="badge badge-project">{projects.length}</span>
          )}
        </div>
        <p className="text-text-muted text-sm">
          All collaborative projects in the network
        </p>
      </div>

      {isLoading ? (
        <ListSkeleton count={9} />
      ) : isError ? (
        <ErrorState
          type="error"
          message={(error as Error)?.message}
          onRetry={() => refetch()}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects"
          message="Run the seed script to populate data"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="card card-hover p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                  <FolderGit2 className="w-4.5 h-4.5 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text-primary text-sm leading-snug">
                    {project.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <Users className="w-3.5 h-3.5" />
                <span>
                  <span className="font-semibold text-text-secondary">
                    {project.contributorCount}
                  </span>{" "}
                  contributor{project.contributorCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
