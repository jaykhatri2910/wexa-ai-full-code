import { Link } from "react-router-dom";
import {
  Brain,
  Users,
  FolderGit2,
  Sparkles,
  Star,
  ArrowRight,
} from "lucide-react";
import type {
  SkillRecommendation,
  MentorRecommendation,
  UndiscoveredConnection,
} from "../types";
import { Avatar } from "./PersonCard";
import { cn } from "../lib/utils";

// ─── Skill-based recommendation card ─────────────────────────────────────────
export function SkillRecommendationCard({ rec }: { rec: SkillRecommendation }) {
  return (
    <Link
      to={`/person/${rec.person.id}`}
      className="group card card-hover p-5 block space-y-4"
    >
      <div className="flex items-start gap-3">
        <Avatar name={rec.person.name} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-text-primary text-sm truncate group-hover:text-accent-lighter transition-colors">
              {rec.person.name}
            </p>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/10 border border-accent/20 flex-shrink-0">
              <Star className="w-2.5 h-2.5 text-accent-lighter" />
              <span className="text-[10px] font-medium text-accent-lighter">
                {rec.score}
              </span>
            </div>
          </div>
          <p className="text-xs text-text-muted truncate mt-0.5">
            {rec.person.title}
          </p>
        </div>
      </div>

      {/* Reasons */}
      <div className="flex flex-wrap gap-1.5">
        {rec.reasons.map((r, i) => (
          <span key={i} className="badge badge-person text-[10px]">
            {r}
          </span>
        ))}
      </div>

      {/* Shared skills preview */}
      {rec.sharedSkills.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {rec.sharedSkills.slice(0, 4).map((s) => (
            <span key={s.id} className="badge badge-skill text-[10px]">
              {s.name}
            </span>
          ))}
          {rec.sharedSkills.length > 4 && (
            <span className="badge bg-bg-hover text-text-muted text-[10px]">
              +{rec.sharedSkills.length - 4}
            </span>
          )}
        </div>
      )}
    </Link>
  );
}

// ─── Mentor recommendation card ───────────────────────────────────────────────
export function MentorCard({ rec }: { rec: MentorRecommendation }) {
  return (
    <Link
      to={`/person/${rec.mentor.id}`}
      className="group card card-hover p-5 block space-y-3"
    >
      <div className="flex items-start gap-3">
        <div className="relative">
          <Avatar name={rec.mentor.name} size="md" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full flex items-center justify-center">
            <Sparkles className="w-2.5 h-2.5 text-white" />
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-text-primary text-sm truncate group-hover:text-accent-lighter transition-colors">
            {rec.mentor.name}
          </p>
          <p className="text-xs text-text-muted truncate">{rec.mentor.title}</p>
          <p className="text-xs text-text-dimmed mt-0.5">
            {rec.mentor.yearsExperience}y experience
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1">
        {rec.reasons.map((r, i) => (
          <span key={i} className="badge badge-project text-[10px]">
            {r}
          </span>
        ))}
      </div>
    </Link>
  );
}

// ─── Undiscovered connection card ─────────────────────────────────────────────
export function UndiscoveredCard({ conn }: { conn: UndiscoveredConnection }) {
  return (
    <Link
      to={`/person/${conn.person.id}`}
      className="group flex items-start gap-3 p-3 rounded-xl hover:bg-bg-hover transition-colors"
    >
      <Avatar name={conn.person.name} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate group-hover:text-accent-lighter transition-colors">
          {conn.person.name}
        </p>
        <p className="text-xs text-text-muted truncate">{conn.person.title}</p>
        <div className="flex flex-wrap gap-1 mt-1">
          {conn.sharedProjects.slice(0, 2).map((p) => (
            <span key={p.id} className="badge badge-project text-[10px]">
              {p.name}
            </span>
          ))}
        </div>
      </div>
      <ArrowRight className="w-3.5 h-3.5 text-text-dimmed flex-shrink-0 mt-1" />
    </Link>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
export function RecommendationSection({
  title,
  description,
  icon: Icon,
  children,
  count,
}: {
  title: string;
  description: string;
  icon: typeof Brain;
  children: React.ReactNode;
  count: number;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-accent-lighter" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
            <span className="badge badge-person text-[10px]">{count}</span>
          </div>
          <p className="text-xs text-text-muted mt-0.5">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
