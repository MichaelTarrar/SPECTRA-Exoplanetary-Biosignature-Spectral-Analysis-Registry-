import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getBiosignatureColor, getBiosignatureBadge, getQualityColor } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft, Edit, AlertTriangle, Calendar, Clock, Telescope } from "lucide-react";
import { format } from "date-fns";

interface Props { params: Promise<{ id: string }> }

export default async function ObservationDetailPage({ params }: Props) {
    const { id } = await params;
    const obs = await prisma.spectralObservation.findUnique({
        where: { id: parseInt(id) },
    });

    if (!obs) notFound();

    const compounds = [
        { label: "Methane (CH₄)", value: obs.methanePpm, unit: "ppm" },
        { label: "Oxygen (O₂)", value: obs.oxygenPpm, unit: "ppm" },
        { label: "Water Vapor (H₂O)", value: obs.waterVaporPpm, unit: "ppm" },
        { label: "Carbon Dioxide (CO₂)", value: obs.co2Ppm, unit: "ppm" },
        { label: "Nitrous Oxide (N₂O)", value: obs.nitrousPpm, unit: "ppm" },
        { label: "Dimethyl Sulfide (DMS)", value: obs.dimethylSulfidePpm, unit: "ppm" },
    ];

    const scorePct = Math.round(obs.biosignatureScore);

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <Link href="/observations" className="flex items-center gap-2 text-white/30 hover:text-white/60 text-xs mono mb-3 transition-colors">
                        <ArrowLeft className="w-3 h-3" /> BACK TO REGISTRY
                    </Link>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-4xl font-bold text-white">{obs.exoplanetName}</h1>
                        {obs.alertTriggered && (
                            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-xs mono">
                                <AlertTriangle className="w-3 h-3" /> PRIORITY ALERT
                            </span>
                        )}
                    </div>
                    <div className="text-white/40 mono text-sm mt-1">Host: {obs.hostStarDesignation} · ID #{obs.id}</div>
                </div>
                <Link
                    href={`/observations/${obs.id}/edit`}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[rgba(99,228,200,0.2)] text-[rgba(99,228,200,0.7)] hover:text-[#63e4c8] hover:bg-[rgba(99,228,200,0.1)] text-sm transition-all whitespace-nowrap"
                >
                    <Edit className="w-4 h-4" /> Edit
                </Link>
            </div>

            {/* Bio-Score Hero */}
            <div className="glass rounded-2xl p-6 flex flex-col md:flex-row gap-6 items-center">
                <div className="relative w-32 h-32 flex-shrink-0">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                        <circle
                            cx="50" cy="50" r="42" fill="none"
                            stroke={scorePct >= 80 ? "#10b981" : scorePct >= 60 ? "#f59e0b" : scorePct >= 40 ? "#f97316" : "#ef4444"}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={`${(scorePct / 100) * 263.9} 263.9`}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-2xl font-bold ${getBiosignatureColor(obs.biosignatureScore)}`}>
                            {scorePct}
                        </span>
                        <span className="text-[10px] mono text-white/30">BIO SCORE</span>
                    </div>
                </div>
                <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className={`mono text-xl font-bold ${getBiosignatureColor(obs.biosignatureScore)}`}>
                            {getBiosignatureBadge(obs.biosignatureScore)} CONFIDENCE
                        </span>
                        <span className={`mono text-xs px-2 py-0.5 rounded border ${getQualityColor(obs.dataQualityFlag)}`}>
                            {obs.dataQualityFlag} DATA
                        </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                        <div className="flex items-center gap-2 text-white/50">
                            <Telescope className="w-3.5 h-3.5 text-[rgba(99,228,200,0.6)]" />
                            <span className="mono text-xs">{obs.telescopeId}</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/50">
                            <Calendar className="w-3.5 h-3.5 text-[rgba(99,228,200,0.6)]" />
                            <span className="mono text-xs">{format(new Date(obs.observationTimestamp), "MMM d, yyyy")}</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/50">
                            <Clock className="w-3.5 h-3.5 text-[rgba(99,228,200,0.6)]" />
                            <span className="mono text-xs">{obs.observationDurationHrs}h observation</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Instrument */}
                <div className="glass rounded-2xl p-5 space-y-4">
                    <h3 className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest uppercase">Instrument Details</h3>
                    {[
                        ["Instrument", obs.instrumentUsed],
                        ["Wavelength Range", `${obs.wavelengthMinNm}–${obs.wavelengthMaxNm} nm`],
                        ["Atmospheric Pressure", obs.atmosphericPressureBar ? `${obs.atmosphericPressureBar} bar` : "—"],
                        ["Redshift (z)", obs.redshiftValue?.toFixed(6) ?? "—"],
                    ].map(([label, value]) => (
                        <div key={label} className="flex justify-between text-sm border-b border-white/5 pb-2 last:border-0 last:pb-0">
                            <span className="text-white/40">{label}</span>
                            <span className="mono text-white/80">{value}</span>
                        </div>
                    ))}
                </div>

                {/* Compounds */}
                <div className="glass rounded-2xl p-5 space-y-3">
                    <h3 className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest uppercase">Detected Compounds</h3>
                    {compounds.map(({ label, value, unit }) => (
                        <div key={label} className="flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-white/40 truncate">{label}</span>
                                    <span className="mono text-white/60 ml-2 flex-shrink-0">
                                        {value != null ? `${value} ${unit}` : "ND"}
                                    </span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                    {value != null && (
                                        <div
                                            className="h-full bg-[rgba(99,228,200,0.6)] rounded-full"
                                            style={{ width: `${Math.min(100, (value / 30) * 100)}%` }}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Notes */}
            {obs.analystNotes && (
                <div className="glass rounded-2xl p-5">
                    <h3 className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest uppercase mb-3">Analyst Notes</h3>
                    <p className="text-white/60 text-sm leading-relaxed">{obs.analystNotes}</p>
                </div>
            )}

            {/* Timestamps */}
            <div className="flex gap-4 text-xs mono text-white/20 pb-4">
                <span>Created: {format(new Date(obs.createdAt), "MMM d yyyy, HH:mm")}</span>
                <span>·</span>
                <span>Updated: {format(new Date(obs.updatedAt), "MMM d yyyy, HH:mm")}</span>
            </div>
        </div>
    );
}
