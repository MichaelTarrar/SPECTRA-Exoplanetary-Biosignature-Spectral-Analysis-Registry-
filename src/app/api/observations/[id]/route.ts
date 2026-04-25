import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { observationSchema } from "@/lib/validations";

// GET /api/observations/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const observation = await prisma.spectralObservation.findUnique({
        where: { id: parseInt(id) },
    });

    if (!observation) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(observation);
}

// PUT /api/observations/[id]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await req.json();
    const parsed = observationSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;
    const observation = await prisma.spectralObservation.update({
        where: { id: parseInt(id) },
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

    return NextResponse.json(observation);
}

// DELETE /api/observations/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    await prisma.spectralObservation.delete({
        where: { id: parseInt(id) },
    });

    return NextResponse.json({ success: true });
}
