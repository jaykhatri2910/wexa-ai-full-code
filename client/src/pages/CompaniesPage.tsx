import { Building2, Users } from "lucide-react";
import { useCompanies } from "../hooks/useApi";
import { ListSkeleton } from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/ErrorState";
import { cn } from "../lib/utils";

const INDUSTRY_COLORS: Record<string, string> = {
  Fintech: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "AI/ML": "bg-violet-500/10  text-violet-400  border-violet-500/20",
  DevTools: "bg-indigo-500/10  text-indigo-400  border-indigo-500/20",
  Database: "bg-cyan-500/10    text-cyan-400    border-cyan-500/20",
  Cloud: "bg-sky-500/10     text-sky-400     border-sky-500/20",
  Productivity: "bg-amber-500/10   text-amber-400   border-amber-500/20",
  Infrastructure: "bg-orange-500/10  text-orange-400  border-orange-500/20",
  Observability: "bg-rose-500/10    text-rose-400    border-rose-500/20",
  "Data Engineering": "bg-teal-500/10    text-teal-400    border-teal-500/20",
};

export default function CompaniesPage() {
  const {
    data: companies = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useCompanies();

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-text-primary">Companies</h1>
          {!isLoading && (
            <span className="badge badge-company">{companies.length}</span>
          )}
        </div>
        <p className="text-text-muted text-sm">
          All organisations in the professional network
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
      ) : companies.length === 0 ? (
        <EmptyState
          title="No companies"
          message="Run the seed script to populate data"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((company) => (
            <div key={company.id} className="card card-hover p-5 space-y-4">
              {/* Header */}
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text-primary truncate">
                    {company.name}
                  </p>
                  <span
                    className={cn(
                      "badge border text-[10px] mt-1",
                      INDUSTRY_COLORS[company.industry] ?? "badge-company",
                    )}
                  >
                    {company.industry}
                  </span>
                </div>
              </div>
              {/* Employee count */}
              <div className="flex items-center gap-2 p-3 bg-bg-tertiary rounded-xl">
                <Users className="w-3.5 h-3.5 text-text-muted" />
                <span className="text-sm text-text-secondary">
                  <span className="font-semibold text-text-primary">
                    {company.employeeCount}
                  </span>{" "}
                  employee{company.employeeCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
