import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { observationSchema } from "@/lib/validations";

// GET /api/observations — list all with optional filters
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const quality = searchParams.get("quality") || "";
    const alert = searchParams.get("alert") || "";
    const minScore = parseFloat(searchParams.get("minScore") || "0");
    const maxScore = parseFloat(searchParams.get("maxScore") || "100");

    const observations = await prisma.spectralObservation.findMany({
        where: {
            AND: [
                search
                    ? {
                        OR: [
                            { exoplanetName: { contains: search } },
                            { hostStarDesignation: { contains: search } },
                            { telescopeId: { contains: search } },
                        ],
                    }
                    : {},
                quality ? { dataQualityFlag: quality } : {},
                alert === "true" ? { alertTriggered: true } : {},
                alert === "false" ? { alertTriggered: false } : {},
                { biosignatureScore: { gte: minScore, lte: maxScore } },
            ],
        },
        orderBy: { observationTimestamp: "desc" },
    });

    return NextResponse.json(observations);
}

// POST /api/observations — create new observation
export async function POST(req: NextRequest) {
    const body = await req.json();
    const parsed = observationSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;
    const observation = await prisma.spectralObservation.create({
        data: {
            ...data,
            observationTimestamp: new Date(data.observationTimestamp),
            methanePpm: data.methanePpm ?? null,
            oxygenPpm: data.oxygenPpm ?? null,
            waterVaporPpm: data.waterVaporPpm ?? null,
            co2Ppm: data.co2Ppm ?? null,
            nitrousPpm: data.nitrousPpm ?? null,
            dimethylSulfidePpm: data.dimethylSulfidePpm ?? null,
            atmosphericPressureBar: data.atmosphericPressureBar ?? null,
            redshiftValue: data.redshiftValue ?? null,
            analystNotes: data.analystNotes ?? null,
        },
    });

    return NextResponse.json(observation, { status: 201 });
}
