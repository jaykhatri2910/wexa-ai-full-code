import { Zap } from "lucide-react";
import { useSkills } from "../hooks/useApi";
import { ListSkeleton } from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/ErrorState";

export default function SkillsPage() {
  const { data: skills = [], isLoading, isError, error, refetch } = useSkills();
  const max = skills[0]?.usageCount ?? 1;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-text-primary">Skills</h1>
          {!isLoading && (
            <span className="badge badge-skill">{skills.length}</span>
          )}
        </div>
        <p className="text-text-muted text-sm">
          All competencies across the professional network
        </p>
      </div>

      {isLoading ? (
        <ListSkeleton count={8} />
      ) : isError ? (
        <ErrorState
          type="error"
          message={(error as Error)?.message}
          onRetry={() => refetch()}
        />
      ) : skills.length === 0 ? (
        <EmptyState
          title="No skills"
          message="Run the seed script to populate data"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map((skill) => {
            const pct = Math.round(((skill.usageCount ?? 0) / max) * 100);
            return (
              <div key={skill.id} className="card card-hover p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary text-sm">
                      {skill.name}
                    </p>
                    <p className="text-xs text-text-muted">
                      {skill.usageCount} professionals
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
