import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function getAvatarColor(name: string): string {
  const colors = [
    "from-violet-600 to-indigo-600",
    "from-indigo-600 to-cyan-600",
    "from-emerald-600 to-teal-600",
    "from-amber-600 to-orange-600",
    "from-pink-600 to-rose-600",
    "from-cyan-600 to-blue-600",
    "from-fuchsia-600 to-violet-600",
  ];
  const idx =
    name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length;
  return colors[idx];
}

export function getNodeColor(type: string): string {
  const map: Record<string, string> = {
    Person: "#6366f1",
    Company: "#f59e0b",
    Skill: "#10b981",
    Project: "#8b5cf6",
  };
  return map[type] || "#6366f1";
}

export function pluralize(
  count: number,
  singular: string,
  plural?: string,
): string {
  return count === 1
    ? `${count} ${singular}`
    : `${count} ${plural ?? singular + "s"}`;
}

export function truncate(str: string, maxLen = 40): string {
  return str.length > maxLen ? str.slice(0, maxLen) + "…" : str;
}
