import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SAMPLE_OBSERVATIONS } from "@/lib/autofill-data";

export async function POST() {
    await prisma.spectralObservation.deleteMany();

    const dataToSeed = SAMPLE_OBSERVATIONS.map((obs) => ({
        ...obs,
        observationTimestamp: new Date(
            Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000
        ),
        dimethylSulfidePpm: obs.dimethylSulfidePpm ?? null,
        nitrousPpm: obs.nitrousPpm ?? null,
        atmosphericPressureBar: obs.atmosphericPressureBar ?? null,
        redshiftValue: obs.redshiftValue ?? null,
    }));

    await prisma.spectralObservation.createMany({
        data: dataToSeed,
    });

    return NextResponse.json({ seeded: SAMPLE_OBSERVATIONS.length });
}
