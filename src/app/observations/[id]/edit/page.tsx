import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ObservationForm from "@/components/ObservationForm";
import { format } from "date-fns";

interface Props { params: Promise<{ id: string }> }

export default async function EditObservationPage({ params }: Props) {
    const { id } = await params;
    const obs = await prisma.spectralObservation.findUnique({
        where: { id: parseInt(id) },
    });

    if (!obs) notFound();

    const defaultValues = {
        exoplanetName: obs.exoplanetName,
        hostStarDesignation: obs.hostStarDesignation,
        observationTimestamp: format(new Date(obs.observationTimestamp), "yyyy-MM-dd'T'HH:mm"),
        telescopeId: obs.telescopeId,
        instrumentUsed: obs.instrumentUsed,
        wavelengthMinNm: obs.wavelengthMinNm,
        wavelengthMaxNm: obs.wavelengthMaxNm,
        methanePpm: obs.methanePpm ?? undefined,
        oxygenPpm: obs.oxygenPpm ?? undefined,
        waterVaporPpm: obs.waterVaporPpm ?? undefined,
        co2Ppm: obs.co2Ppm ?? undefined,
        nitrousPpm: obs.nitrousPpm ?? undefined,
        dimethylSulfidePpm: obs.dimethylSulfidePpm ?? undefined,
        biosignatureScore: obs.biosignatureScore,
        atmosphericPressureBar: obs.atmosphericPressureBar ?? undefined,
        observationDurationHrs: obs.observationDurationHrs,
        dataQualityFlag: obs.dataQualityFlag as "EXCELLENT" | "GOOD" | "MODERATE" | "POOR",
        redshiftValue: obs.redshiftValue ?? undefined,
        alertTriggered: obs.alertTriggered,
        analystNotes: obs.analystNotes ?? "",
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
            <div>
                <div className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-1">EDIT RECORD #{obs.id}</div>
                <h1 className="text-3xl font-bold text-white">{obs.exoplanetName}</h1>
                <p className="text-white/40 text-sm mt-1">Modify this spectral observation record.</p>
            </div>
            <ObservationForm mode="edit" observationId={obs.id} defaultValues={defaultValues} />
        </div>
    );
}
