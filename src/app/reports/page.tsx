"use client";
import { useEffect, useState } from "react";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell,
    RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from "recharts";
import { toast } from "sonner";
import StatCard from "@/components/StatCard";
import { BarChart2, Zap, Activity, Telescope } from "lucide-react";

const QUALITY_COLORS: Record<string, string> = {
    EXCELLENT: "#10b981",
    GOOD: "#3b82f6",
    MODERATE: "#f59e0b",
    POOR: "#ef4444",
};

interface ReportData {
    totalObservations: number;
    totalAlerts: number;
    avgScore: string;
    maxScore: string;
    avgOxygen: string;
    avgMethane: string;
    byQuality: Array<{ dataQualityFlag: string; _count: number }>;
    byTelescope: Array<{ telescopeId: string; _count: number; _avg: { biosignatureScore: number } }>;
    topScorers: Array<{
        id: number;
        exoplanetName: string;
        biosignatureScore: number;
        telescopeId: string;
        alertTriggered: boolean;
    }>;
}

const CustomTooltip = ({
    active,
    payload,
    label,
}: {
    active?: boolean;
    payload?: { value: number }[];
    label?: string;
}) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[#020408]/95 border border-white/10 rounded-xl px-4 py-2 text-sm mono">
                <p className="text-[#63e4c8]">{label}</p>
                <p className="text-white">{payload[0].value}</p>
            </div>
        );
    }
    return null;
};

export default function ReportsPage() {
    const [data, setData] = useState<ReportData | null>(null);
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const fetchReports = async () => {
        const params = new URLSearchParams();
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        const res = await fetch(`/api/reports?${params}`);
        if (!res.ok) { toast.error("Failed to load reports"); return; }
        setData(await res.json());
    };

    useEffect(() => { fetchReports(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const qualityData = data?.byQuality.map((q) => ({
        name: q.dataQualityFlag,
        value: q._count,
    })) ?? [];

    const telescopeData = data?.byTelescope.map((t) => ({
        name: t.telescopeId.replace("JWST-", "").replace("-0", " #"),
        count: t._count,
        avgScore: parseFloat((t._avg.biosignatureScore ?? 0).toFixed(1)),
    })) ?? [];

    const radarData = [
        { subject: "Bio Score", value: parseFloat(data?.avgScore ?? "0") },
        { subject: "O₂ (ppm)", value: parseFloat(data?.avgOxygen ?? "0") * 3 },
        { subject: "CH₄ (ppm)", value: parseFloat(data?.avgMethane ?? "0") * 30 },
        { subject: "Alerts", value: (data?.totalAlerts ?? 0) * 10 },
        { subject: "Coverage", value: (data?.totalObservations ?? 0) * 20 },
    ];

    return (
        <div className="space-y-8 animate-fade-up">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-1">ANALYTICS</div>
                    <h1 className="text-3xl font-bold text-white">Mission Reports</h1>
                </div>
                <div className="glass rounded-2xl p-3 flex items-center gap-3 flex-wrap">
                    <span className="text-xs mono text-white/40">DATE RANGE:</span>
                    <input
                        type="date" value={from} onChange={(e) => setFrom(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white mono focus:outline-none focus:border-[rgba(99,228,200,0.4)]"
                    />
                    <span className="text-white/20">—</span>
                    <input
                        type="date" value={to} onChange={(e) => setTo(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white mono focus:outline-none focus:border-[rgba(99,228,200,0.4)]"
                    />
                    <button
                        onClick={fetchReports}
                        className="px-4 py-1.5 rounded-lg bg-[rgba(99,228,200,0.1)] border border-[rgba(99,228,200,0.2)] text-[#63e4c8] text-xs mono hover:bg-[rgba(99,228,200,0.2)] transition-all"
                    >
                        APPLY
                    </button>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Observations" value={data?.totalObservations ?? "—"} icon={Telescope} accent />
                <StatCard label="Priority Alerts" value={data?.totalAlerts ?? "—"} icon={Zap} alert />
                <StatCard label="Avg Bio-Score" value={data?.avgScore ? `${data.avgScore}%` : "—"} icon={Activity} />
                <StatCard label="Peak Score" value={data?.maxScore ? `${data.maxScore}%` : "—"} icon={BarChart2} />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Observations by Telescope */}
                <div className="glass rounded-2xl p-6">
                    <h3 className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-5 uppercase">Observations by Telescope</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={telescopeData} margin={{ left: -10 }}>
                            <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10, fontFamily: "Space Mono" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="count" fill="#63e4c8" opacity={0.7} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Quality Distribution */}
                <div className="glass rounded-2xl p-6">
                    <h3 className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-5 uppercase">Data Quality Distribution</h3>
                    <div className="flex items-center gap-6">
                        <ResponsiveContainer width="60%" height={220}>
                            <PieChart>
                                <Pie data={qualityData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                                    {qualityData.map((entry) => (
                                        <Cell key={entry.name} fill={QUALITY_COLORS[entry.name] ?? "#888"} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="space-y-2">
                            {qualityData.map((entry) => (
                                <div key={entry.name} className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: QUALITY_COLORS[entry.name] }} />
                                    <span className="mono text-xs text-white/60">{entry.name}</span>
                                    <span className="mono text-xs text-white/30">{entry.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Avg Score by Telescope */}
                <div className="glass rounded-2xl p-6">
                    <h3 className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-5 uppercase">Avg Biosignature Score by Telescope</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={telescopeData} margin={{ left: -10 }}>
                            <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10, fontFamily: "Space Mono" }} axisLine={false} tickLine={false} />
                            <YAxis domain={[0, 100]} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="avgScore" fill="#a78bfa" opacity={0.7} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Radar */}
                <div className="glass rounded-2xl p-6">
                    <h3 className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-5 uppercase">Mission Overview Radar</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="rgba(255,255,255,0.07)" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10, fontFamily: "Space Mono" }} />
                            <Radar name="Overview" dataKey="value" stroke="#63e4c8" fill="#63e4c8" fillOpacity={0.1} strokeWidth={1.5} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Top Scorers Table */}
            <div className="glass rounded-2xl p-6">
                <h3 className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-5 uppercase">Top Biosignature Candidates (Score ≥ 70%)</h3>
                <div className="space-y-2">
                    {(data?.topScorers ?? []).map((obs, i) => (
                        <div key={obs.id} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
                            <span className="mono text-white/20 text-sm w-6">{i + 1}</span>
                            <div className="flex-1">
                                <div className="font-bold text-white">{obs.exoplanetName}</div>
                                <div className="text-xs mono text-white/30">{obs.telescopeId}</div>
                            </div>
                            <div className="flex items-center gap-2">
                                {obs.alertTriggered && <span className="w-2 h-2 rounded-full bg-red-500 alert-dot" />}
                                <div
                                    className="mono text-sm font-bold"
                                    style={{
                                        color:
                                            obs.biosignatureScore >= 80
                                                ? "#10b981"
                                                : obs.biosignatureScore >= 60
                                                    ? "#f59e0b"
                                                    : "#f97316",
                                    }}
                                >
                                    {obs.biosignatureScore.toFixed(1)}%
                                </div>
                            </div>
                        </div>
                    ))}
                    {!data?.topScorers?.length && (
                        <p className="text-center py-8 text-white/20 text-sm mono">No high-confidence observations yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
