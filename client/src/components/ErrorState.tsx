import {
  AlertCircle,
  RefreshCw,
  ServerOff,
  SearchX,
  Network,
} from "lucide-react";
import { cn } from "../lib/utils";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  type?: "error" | "offline" | "notfound" | "empty";
}

export function ErrorState({
  title,
  message,
  onRetry,
  type = "error",
}: ErrorStateProps) {
  const config = {
    error: {
      icon: AlertCircle,
      iconClass: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
      defaultTitle: "Something went wrong",
      defaultMsg: "An error occurred while fetching data.",
    },
    offline: {
      icon: ServerOff,
      iconClass: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      defaultTitle: "Database Offline",
      defaultMsg:
        "Cannot reach CognoDB. Check your credentials and connection.",
    },
    notfound: {
      icon: SearchX,
      iconClass: "text-text-muted",
      bg: "bg-bg-tertiary",
      border: "border-border-subtle",
      defaultTitle: "Not Found",
      defaultMsg: "The resource you are looking for does not exist.",
    },
    empty: {
      icon: Network,
      iconClass: "text-text-muted",
      bg: "bg-bg-tertiary",
      border: "border-border-subtle",
      defaultTitle: "No results",
      defaultMsg: "Nothing to show here yet.",
    },
  }[type];

  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-6 rounded-2xl border text-center space-y-4",
        config.bg,
        config.border,
      )}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center",
          config.bg,
        )}
      >
        <Icon className={cn("w-6 h-6", config.iconClass)} />
      </div>
      <div className="space-y-1">
        <p className="text-text-primary font-semibold">
          {title ?? config.defaultTitle}
        </p>
        <p className="text-text-muted text-sm max-w-sm">
          {message ?? config.defaultMsg}
        </p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary text-sm mt-2">
          <RefreshCw className="w-3.5 h-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  message,
}: {
  title?: string;
  message?: string;
}) {
  return <ErrorState type="empty" title={title} message={message} />;
}
