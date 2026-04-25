import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
    label: string;
    value: string | number;
    sub?: string;
    icon?: LucideIcon;
    accent?: boolean;
    alert?: boolean;
}

export default function StatCard({ label, value, sub, icon: Icon, accent, alert }: StatCardProps) {
    return (
        <div className={cn(
            "glass rounded-2xl p-6 flex flex-col gap-3 transition-all duration-300 glass-hover",
            accent && "border-[rgba(99,228,200,0.2)] glow-accent",
            alert && "border-red-500/20"
        )}>
            <div className="flex items-center justify-between">
                <span className="text-xs mono tracking-widest text-white/40 uppercase">{label}</span>
                {Icon && (
                    <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        accent ? "bg-[rgba(99,228,200,0.1)]" : alert ? "bg-red-500/10" : "bg-white/5"
                    )}>
                        <Icon className={cn("w-4 h-4", accent ? "text-[#63e4c8]" : alert ? "text-red-400" : "text-white/40")} />
                    </div>
                )}
            </div>
            <div>
                <div className={cn("text-3xl font-bold", accent ? "text-[#63e4c8]" : alert ? "text-red-400" : "text-white")}>
                    {value}
                </div>
                {sub && <div className="text-xs text-white/30 mt-1 mono">{sub}</div>}
            </div>
        </div>
    );
}
