import { Link } from "react-router-dom";
import { MapPin, Briefcase, Clock, ArrowRight } from "lucide-react";
import type { Person } from "../types";
import { getInitials, getAvatarColor, cn } from "../lib/utils";

interface PersonCardProps {
  person: Person;
  company?: string;
  className?: string;
  showLink?: boolean;
  compact?: boolean;
  badge?: string;
  badgeColor?: string;
}

export function Avatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const gradient = getAvatarColor(name);
  const sizeMap = {
    sm: "w-8 h-8 text-xs rounded-lg",
    md: "w-11 h-11 text-sm rounded-xl",
    lg: "w-16 h-16 text-lg rounded-2xl",
    xl: "w-20 h-20 text-2xl rounded-2xl",
  };
  return (
    <div
      className={cn(
        "flex-shrink-0 flex items-center justify-center font-bold text-white bg-gradient-to-br",
        gradient,
        sizeMap[size],
      )}
    >
      {getInitials(name)}
    </div>
  );
}

export function PersonCard({
  person,
  company,
  className,
  showLink = true,
  compact = false,
  badge,
  badgeColor,
}: PersonCardProps) {
  const card = (
    <div
      className={cn(
        "card p-5 space-y-4",
        showLink && "card-hover cursor-pointer",
        compact && "p-4 space-y-3",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <Avatar name={person.name} size={compact ? "sm" : "md"} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p
              className={cn(
                "font-semibold text-text-primary truncate",
                compact ? "text-sm" : "",
              )}
            >
              {person.name}
            </p>
            {badge && (
              <span
                className={cn(
                  "badge text-[10px]",
                  badgeColor ?? "badge-person",
                )}
              >
                {badge}
              </span>
            )}
          </div>
          <p
            className={cn(
              "text-text-muted truncate mt-0.5",
              compact ? "text-xs" : "text-sm",
            )}
          >
            {person.title}
          </p>
        </div>
        {showLink && (
          <ArrowRight className="w-4 h-4 text-text-dimmed flex-shrink-0 mt-0.5 group-hover:text-accent transition-colors" />
        )}
      </div>

      {/* Meta */}
      {!compact && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {person.location && (
            <span className="flex items-center gap-1.5 text-xs text-text-muted">
              <MapPin className="w-3 h-3" />
              {person.location}
            </span>
          )}
          {company && (
            <span className="flex items-center gap-1.5 text-xs text-text-muted">
              <Briefcase className="w-3 h-3" />
              {company}
            </span>
          )}
          <span className="flex items-center gap-1.5 text-xs text-text-muted">
            <Clock className="w-3 h-3" />
            {person.yearsExperience}y exp
          </span>
        </div>
      )}
    </div>
  );

  if (showLink) {
    return (
      <Link to={`/person/${person.id}`} className="group block">
        {card}
      </Link>
    );
  }
  return card;
}

export function PersonMini({ person }: { person: Person }) {
  return (
    <Link
      to={`/person/${person.id}`}
      className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-bg-hover transition-colors group"
    >
      <Avatar name={person.name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text-primary truncate group-hover:text-accent-lighter transition-colors">
          {person.name}
        </p>
        <p className="text-xs text-text-muted truncate">{person.title}</p>
      </div>
    </Link>
  );
}
