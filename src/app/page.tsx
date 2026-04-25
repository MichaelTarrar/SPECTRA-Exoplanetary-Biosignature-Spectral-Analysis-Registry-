"use client";
import { useEffect, useState } from "react";
import { Telescope, AlertTriangle, TrendingUp, Activity, Zap, ArrowRight } from "lucide-react";
import StatCard from "@/components/StatCard";
import ScoreBadge from "@/components/ScoreBadge";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";

interface ReportData {
  totalObservations: number;
  totalAlerts: number;
  avgScore: string;
  maxScore: string;
  topScorers: Array<{
    id: number;
    exoplanetName: string;
    biosignatureScore: number;
    telescopeId: string;
    alertTriggered: boolean;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [seeding, setSeeding] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports");
      const json = await res.json();
      setData(json);
    } catch {
      toast.error("Failed to load report data");
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const json = await res.json();
      toast.success(`Seeded ${json.seeded} sample observations`);
      await fetchReports();
    } catch {
      toast.error("Seeding failed");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-10 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <div className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-2">MISSION CONTROL</div>
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
            Spectral Analysis<br />
            <span className="text-[#63e4c8]">Registry</span>
          </h1>
          <p className="text-white/40 mt-3 max-w-md text-sm leading-relaxed">
            Real-time biosignature detection logs from deep-space spectral observation campaigns.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="px-4 py-2 rounded-xl glass border border-white/10 text-white/60 text-sm hover:text-white hover:border-white/20 transition-all"
          >
            {seeding ? "Seeding..." : "⚡ Load Sample Data"}
          </button>
          <Link
            href="/observations/new"
            className="px-5 py-2 rounded-xl bg-[rgba(99,228,200,0.1)] border border-[rgba(99,228,200,0.3)] text-[#63e4c8] text-sm font-medium hover:bg-[rgba(99,228,200,0.2)] transition-all flex items-center gap-2"
          >
            <Zap className="w-4 h-4" /> New Observation
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Observations" value={data?.totalObservations ?? "—"} icon={Telescope} accent />
        <StatCard label="Alerts Triggered" value={data?.totalAlerts ?? "—"} icon={AlertTriangle} alert />
        <StatCard label="Avg Bio-Score" value={data?.avgScore ? `${data.avgScore}%` : "—"} icon={Activity} />
        <StatCard label="Peak Bio-Score" value={data?.maxScore ? `${data.maxScore}%` : "—"} icon={TrendingUp} />
      </div>

      {/* Top Biosignatures */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-1">PRIORITY TARGETS</div>
            <h2 className="text-lg font-bold text-white">Top Biosignature Candidates</h2>
          </div>
          <Link href="/observations" className="text-xs text-[rgba(99,228,200,0.6)] hover:text-[#63e4c8] flex items-center gap-1 transition-colors">
            View All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {!data?.topScorers?.length ? (
          <div className="text-center py-12 text-white/30">
            <Telescope className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No observations yet. Load sample data or create a new observation.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.topScorers.map((obs, i) => (
              <Link
                key={obs.id}
                href={`/observations/${obs.id}`}
                className="flex items-center justify-between p-4 rounded-xl glass-hover border border-transparent hover:border-[rgba(99,228,200,0.1)] transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="mono text-white/20 text-sm w-6">{String(i + 1).padStart(2, "0")}</div>
                  <div>
                    <div className="font-bold text-white group-hover:text-[#63e4c8] transition-colors">
                      {obs.exoplanetName}
                    </div>
                    <div className="text-xs mono text-white/40 mt-0.5">{obs.telescopeId}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {obs.alertTriggered && (
                    <span className="w-2 h-2 rounded-full bg-red-500 alert-dot" />
                  )}
                  <ScoreBadge score={obs.biosignatureScore} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
