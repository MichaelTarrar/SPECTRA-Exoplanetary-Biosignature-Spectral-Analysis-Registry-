"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, Plus, Trash2, Edit, Eye, AlertTriangle, ChevronUp, ChevronDown } from "lucide-react";
import ScoreBadge from "@/components/ScoreBadge";
import { getQualityColor } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";

interface Observation {
    id: number;
    exoplanetName: string;
    hostStarDesignation: string;
    observationTimestamp: string;
    telescopeId: string;
    biosignatureScore: number;
    dataQualityFlag: string;
    alertTriggered: boolean;
    instrumentUsed: string;
}

type SortKey = "biosignatureScore" | "observationTimestamp" | "exoplanetName";

export default function ObservationsPage() {
    const [observations, setObservations] = useState<Observation[]>([]);
    const [search, setSearch] = useState("");
    const [quality, setQuality] = useState("");
    const [alert, setAlert] = useState("");
    const [minScore, setMinScore] = useState(0);
    const [sortKey, setSortKey] = useState<SortKey>("observationTimestamp");
    const [sortAsc, setSortAsc] = useState(false);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (quality) params.set("quality", quality);
        if (alert) params.set("alert", alert);
        if (minScore > 0) params.set("minScore", String(minScore));
        const res = await fetch(`/api/observations?${params}`);
        const data = await res.json();
        setObservations(data);
        setLoading(false);
    }, [search, quality, alert, minScore]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleDelete = async (id: number) => {
        if (!confirm("Delete this observation? This cannot be undone.")) return;
        setDeletingId(id);
        await fetch(`/api/observations/${id}`, { method: "DELETE" });
        toast.success("Observation deleted");
        setDeletingId(null);
        fetchData();
    };

    const handleSort = (key: SortKey) => {
        if (sortKey === key) setSortAsc(!sortAsc);
        else { setSortKey(key); setSortAsc(false); }
    };

    const sorted = [...observations].sort((a, b) => {
        let va: string | number = a[sortKey];
        let vb: string | number = b[sortKey];
        if (sortKey === "observationTimestamp") {
            va = new Date(a.observationTimestamp).getTime();
            vb = new Date(b.observationTimestamp).getTime();
        }
        if (va < vb) return sortAsc ? -1 : 1;
        if (va > vb) return sortAsc ? 1 : -1;
        return 0;
    });

    const SortIcon = ({ k }: { k: SortKey }) => (
        sortKey === k
            ? (sortAsc ? <ChevronUp className="w-3 h-3 inline ml-1" /> : <ChevronDown className="w-3 h-3 inline ml-1" />)
            : <ChevronDown className="w-3 h-3 inline ml-1 opacity-20" />
    );

    return (
        <div className="space-y-6 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-1">DATABASE</div>
                    <h1 className="text-3xl font-bold text-white">All Observations</h1>
                </div>
                <Link
                    href="/observations/new"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[rgba(99,228,200,0.1)] border border-[rgba(99,228,200,0.3)] text-[#63e4c8] font-medium hover:bg-[rgba(99,228,200,0.2)] transition-all"
                >
                    <Plus className="w-4 h-4" /> New Observation
                </Link>
            </div>

            {/* Filters */}
            <div className="glass rounded-2xl p-4 flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[180px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search exoplanet, star, telescope..."
                        className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[rgba(99,228,200,0.4)] transition-colors"
                    />
                </div>
                <select
                    value={quality}
                    onChange={(e) => setQuality(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm text-white/70 focus:outline-none focus:border-[rgba(99,228,200,0.4)]"
                >
                    <option value="">All Quality</option>
                    {["EXCELLENT", "GOOD", "MODERATE", "POOR"].map((q) => (
                        <option key={q} value={q}>{q}</option>
                    ))}
                </select>
                <select
                    value={alert}
                    onChange={(e) => setAlert(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm text-white/70 focus:outline-none focus:border-[rgba(99,228,200,0.4)]"
                >
                    <option value="">All Alerts</option>
                    <option value="true">Alert Triggered</option>
                    <option value="false">No Alert</option>
                </select>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-white/40 mono">Min Score:</span>
                    <input
                        type="number" min={0} max={100} value={minScore}
                        onChange={(e) => setMinScore(Number(e.target.value))}
                        className="w-16 bg-white/5 border border-white/10 rounded-lg py-2 px-2 text-sm text-white text-center focus:outline-none focus:border-[rgba(99,228,200,0.4)]"
                    />
                </div>
                <span className="text-xs text-white/30 mono">{observations.length} records</span>
            </div>

            {/* Table */}
            <div className="glass rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-white/5">
                                {[
                                    { label: "Exoplanet", key: "exoplanetName" as SortKey },
                                    { label: "Host Star" },
                                    { label: "Telescope" },
                                    { label: "Observed", key: "observationTimestamp" as SortKey },
                                    { label: "Bio-Score", key: "biosignatureScore" as SortKey },
                                    { label: "Quality" },
                                    { label: "Alert" },
                                    { label: "Actions" },
                                ].map((col) => (
                                    <th
                                        key={col.label}
                                        onClick={() => col.key && handleSort(col.key)}
                                        className={`px-4 py-3 text-left mono text-xs text-white/30 uppercase tracking-widest ${col.key ? "cursor-pointer hover:text-white/60 select-none" : ""}`}
                                    >
                                        {col.label}
                                        {col.key && <SortIcon k={col.key} />}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-16 text-white/20 mono">
                                        Loading observations...
                                    </td>
                                </tr>
                            ) : sorted.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-16 text-white/20">
                                        No observations match your filters.
                                    </td>
                                </tr>
                            ) : (
                                sorted.map((obs) => (
                                    <tr key={obs.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-4 py-3 font-bold text-white">{obs.exoplanetName}</td>
                                        <td className="px-4 py-3 text-white/50 mono text-xs">{obs.hostStarDesignation}</td>
                                        <td className="px-4 py-3 text-white/50 mono text-xs">{obs.telescopeId}</td>
                                        <td className="px-4 py-3 text-white/40 mono text-xs">
                                            {format(new Date(obs.observationTimestamp), "MMM d, yyyy")}
                                        </td>
                                        <td className="px-4 py-3">
                                            <ScoreBadge score={obs.biosignatureScore} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`mono text-xs px-2 py-0.5 rounded border ${getQualityColor(obs.dataQualityFlag)}`}>
                                                {obs.dataQualityFlag}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {obs.alertTriggered && (
                                                <AlertTriangle className="w-4 h-4 text-red-400 alert-dot" />
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Link href={`/observations/${obs.id}`} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors">
                                                    <Eye className="w-3.5 h-3.5" />
                                                </Link>
                                                <Link href={`/observations/${obs.id}/edit`} className="p-1.5 rounded-lg hover:bg-[rgba(99,228,200,0.1)] text-white/40 hover:text-[#63e4c8] transition-colors">
                                                    <Edit className="w-3.5 h-3.5" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(obs.id)}
                                                    disabled={deletingId === obs.id}
                                                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
