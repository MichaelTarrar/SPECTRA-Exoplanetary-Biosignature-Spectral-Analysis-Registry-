import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getBiosignatureColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-yellow-400";
  if (score >= 40) return "text-orange-400";
  return "text-red-400";
}

export function getBiosignatureBadge(score: number): string {
  if (score >= 80) return "CRITICAL";
  if (score >= 60) return "HIGH";
  if (score >= 40) return "MODERATE";
  return "LOW";
}

export function getQualityColor(flag: string): string {
  const map: Record<string, string> = {
    EXCELLENT: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    GOOD: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    MODERATE: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    POOR: "bg-red-500/20 text-red-300 border-red-500/30",
  };
  return map[flag] || map.GOOD;
}
