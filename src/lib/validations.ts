import { z } from "zod";

export const observationSchema = z.object({
    exoplanetName: z.string().min(2, "Exoplanet name required"),
    hostStarDesignation: z.string().min(2, "Host star required"),
    observationTimestamp: z.string().min(1, "Timestamp required"),
    telescopeId: z.string().min(1, "Telescope ID required"),
    instrumentUsed: z.string().min(1, "Instrument required"),
    wavelengthMinNm: z.coerce.number().positive("Must be positive"),
    wavelengthMaxNm: z.coerce.number().positive("Must be positive"),
    methanePpm: z.coerce.number().nullable().optional(),
    oxygenPpm: z.coerce.number().nullable().optional(),
    waterVaporPpm: z.coerce.number().nullable().optional(),
    co2Ppm: z.coerce.number().nullable().optional(),
    nitrousPpm: z.coerce.number().nullable().optional(),
    dimethylSulfidePpm: z.coerce.number().nullable().optional(),
    biosignatureScore: z.coerce.number().min(0).max(100),
    atmosphericPressureBar: z.coerce.number().nullable().optional(),
    observationDurationHrs: z.coerce.number().positive(),
    dataQualityFlag: z.enum(["EXCELLENT", "GOOD", "MODERATE", "POOR"]),
    redshiftValue: z.coerce.number().nullable().optional(),
    alertTriggered: z.boolean().default(false),
    analystNotes: z.string().optional(),
});

export type ObservationFormData = z.infer<typeof observationSchema>;
