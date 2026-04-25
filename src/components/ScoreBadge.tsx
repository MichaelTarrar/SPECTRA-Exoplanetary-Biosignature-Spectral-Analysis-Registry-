import { cn, getBiosignatureBadge, getBiosignatureColor } from "@/lib/utils";

export default function ScoreBadge({ score }: { score: number }) {
    const label = getBiosignatureBadge(score);
    const color = getBiosignatureColor(score);
    const bgMap: Record<string, string> = {
        CRITICAL: "bg-emerald-500/10 border-emerald-500/30",
        HIGH: "bg-yellow-500/10 border-yellow-500/30",
        MODERATE: "bg-orange-500/10 border-orange-500/30",
        LOW: "bg-red-500/10 border-red-500/30",
    };
    return (
        <span className={cn("mono text-xs px-2 py-0.5 rounded border font-bold tracking-widest", bgMap[label], color)}>
            {label} {score.toFixed(1)}%
        </span>
    );
}
