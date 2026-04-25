import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const dateFilter = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
    };

    const hasDateFilter = Object.keys(dateFilter).length > 0;

    const [all, alerts, byQuality, byTelescope, topScorers, avgScore] =
        await Promise.all([
            prisma.spectralObservation.count({
                where: hasDateFilter ? { observationTimestamp: dateFilter } : {},
            }),
            prisma.spectralObservation.count({
                where: {
                    alertTriggered: true,
                    ...(hasDateFilter ? { observationTimestamp: dateFilter } : {}),
                },
            }),
            prisma.spectralObservation.groupBy({
                by: ["dataQualityFlag"],
                _count: true,
                where: hasDateFilter ? { observationTimestamp: dateFilter } : {},
            }),
            prisma.spectralObservation.groupBy({
                by: ["telescopeId"],
                _count: true,
                _avg: { biosignatureScore: true },
                where: hasDateFilter ? { observationTimestamp: dateFilter } : {},
                orderBy: { _count: { telescopeId: "desc" } },
                take: 6,
            }),
            prisma.spectralObservation.findMany({
                where: {
                    biosignatureScore: { gte: 70 },
                    ...(hasDateFilter ? { observationTimestamp: dateFilter } : {}),
                },
                orderBy: { biosignatureScore: "desc" },
                take: 5,
                select: {
                    id: true,
                    exoplanetName: true,
                    biosignatureScore: true,
                    telescopeId: true,
                    alertTriggered: true,
                },
            }),
            prisma.spectralObservation.aggregate({
                _avg: { biosignatureScore: true, oxygenPpm: true, methanePpm: true },
                _max: { biosignatureScore: true },
                where: hasDateFilter ? { observationTimestamp: dateFilter } : {},
            }),
        ]);

    return NextResponse.json({
        totalObservations: all,
        totalAlerts: alerts,
        byQuality,
        byTelescope,
        topScorers,
        avgScore: avgScore._avg.biosignatureScore?.toFixed(1) ?? "N/A",
        maxScore: avgScore._max.biosignatureScore?.toFixed(1) ?? "N/A",
        avgOxygen: avgScore._avg.oxygenPpm?.toFixed(2) ?? "N/A",
        avgMethane: avgScore._avg.methanePpm?.toFixed(2) ?? "N/A",
    });
}
