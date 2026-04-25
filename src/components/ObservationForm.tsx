"use client";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { observationSchema, type ObservationFormData } from "@/lib/validations";
import { TELESCOPE_IDS, INSTRUMENTS, QUALITY_FLAGS, SAMPLE_OBSERVATIONS } from "@/lib/autofill-data";
import { Wand2, Save, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Props {
    defaultValues?: Partial<ObservationFormData>;
    observationId?: number;
    mode: "create" | "edit";
}

const FieldLabel = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
    <label className="block text-xs mono text-white/40 uppercase tracking-widest mb-1.5">
        {children} {required && <span className="text-[#63e4c8]">*</span>}
    </label>
);

const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[rgba(99,228,200,0.4)] focus:bg-white/[0.07] transition-all";
const errorClass = "text-red-400 text-xs mt-1 mono";

export default function ObservationForm({ defaultValues, observationId, mode }: Props) {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);

    const { register, handleSubmit, setValue, formState: { errors } } = useForm<ObservationFormData>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(observationSchema) as any,
        defaultValues: defaultValues ?? {
            dataQualityFlag: "GOOD",
            alertTriggered: false,
            observationTimestamp: new Date().toISOString().slice(0, 16),
        },
    });

    const handleAutofill = () => {
        const sample = SAMPLE_OBSERVATIONS[Math.floor(Math.random() * SAMPLE_OBSERVATIONS.length)];
        Object.entries(sample).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
                setValue(key as keyof ObservationFormData, value as never);
            }
        });
        setValue("observationTimestamp", new Date().toISOString().slice(0, 16));
        toast.success("Form auto-filled with sample observation data");
    };

    const onSubmit = async (data: ObservationFormData) => {
        setSubmitting(true);
        const url = mode === "create" ? "/api/observations" : `/api/observations/${observationId}`;
        const method = mode === "create" ? "POST" : "PUT";

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            toast.error("Failed to save observation");
            setSubmitting(false);
            return;
        }

        const saved = await res.json();
        toast.success(mode === "create" ? "Observation created!" : "Observation updated!");
        router.push(`/observations/${saved.id}`);
        router.refresh();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit as SubmitHandler<ObservationFormData>)} className="space-y-8">
            {/* Form Header */}
            <div className="flex items-center justify-between">
                <Link href="/observations" className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </Link>
                <button
                    type="button"
                    onClick={handleAutofill}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[rgba(99,228,200,0.2)] text-[rgba(99,228,200,0.7)] hover:text-[#63e4c8] hover:bg-[rgba(99,228,200,0.1)] text-sm transition-all"
                >
                    <Wand2 className="w-4 h-4" />
                    Auto-Fill Sample Data
                </button>
            </div>

            {/* Section: Target Info */}
            <div className="glass rounded-2xl p-6 space-y-5">
                <h3 className="mono text-[rgba(99,228,200,0.7)] text-xs tracking-widest uppercase border-b border-white/5 pb-3">
                    01 — Target Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <FieldLabel required>Exoplanet Name</FieldLabel>
                        <input {...register("exoplanetName")} placeholder="e.g. Kepler-442b" className={inputClass} />
                        {errors.exoplanetName && <p className={errorClass}>{errors.exoplanetName.message}</p>}
                    </div>
                    <div>
                        <FieldLabel required>Host Star Designation</FieldLabel>
                        <input {...register("hostStarDesignation")} placeholder="e.g. Kepler-442" className={inputClass} />
                        {errors.hostStarDesignation && <p className={errorClass}>{errors.hostStarDesignation.message}</p>}
                    </div>
                    <div>
                        <FieldLabel>Redshift Value (z)</FieldLabel>
                        <input {...register("redshiftValue")} type="number" step="0.000001" placeholder="e.g. 0.000183" className={inputClass} />
                    </div>
                    <div>
                        <FieldLabel required>Observation Timestamp</FieldLabel>
                        <input {...register("observationTimestamp")} type="datetime-local" className={inputClass} />
                        {errors.observationTimestamp && <p className={errorClass}>{errors.observationTimestamp.message}</p>}
                    </div>
                </div>
            </div>

            {/* Section: Instrument */}
            <div className="glass rounded-2xl p-6 space-y-5">
                <h3 className="mono text-[rgba(99,228,200,0.7)] text-xs tracking-widest uppercase border-b border-white/5 pb-3">
                    02 — Instrument & Telescope
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <FieldLabel required>Telescope ID</FieldLabel>
                        <select {...register("telescopeId")} className={cn(inputClass, "cursor-pointer")}>
                            <option value="">Select Telescope</option>
                            {TELESCOPE_IDS.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                        {errors.telescopeId && <p className={errorClass}>{errors.telescopeId.message}</p>}
                    </div>
                    <div>
                        <FieldLabel required>Instrument Used</FieldLabel>
                        <select {...register("instrumentUsed")} className={cn(inputClass, "cursor-pointer")}>
                            <option value="">Select Instrument</option>
                            {INSTRUMENTS.map((i) => <option key={i} value={i}>{i}</option>)}
                        </select>
                        {errors.instrumentUsed && <p className={errorClass}>{errors.instrumentUsed.message}</p>}
                    </div>
                    <div>
                        <FieldLabel required>Wavelength Min (nm)</FieldLabel>
                        <input {...register("wavelengthMinNm")} type="number" placeholder="e.g. 970" className={inputClass} />
                        {errors.wavelengthMinNm && <p className={errorClass}>{errors.wavelengthMinNm.message}</p>}
                    </div>
                    <div>
                        <FieldLabel required>Wavelength Max (nm)</FieldLabel>
                        <input {...register("wavelengthMaxNm")} type="number" placeholder="e.g. 1870" className={inputClass} />
                        {errors.wavelengthMaxNm && <p className={errorClass}>{errors.wavelengthMaxNm.message}</p>}
                    </div>
                    <div>
                        <FieldLabel required>Observation Duration (hrs)</FieldLabel>
                        <input {...register("observationDurationHrs")} type="number" step="0.1" placeholder="e.g. 48" className={inputClass} />
                        {errors.observationDurationHrs && <p className={errorClass}>{errors.observationDurationHrs.message}</p>}
                    </div>
                    <div>
                        <FieldLabel required>Data Quality Flag</FieldLabel>
                        <select {...register("dataQualityFlag")} className={cn(inputClass, "cursor-pointer")}>
                            {QUALITY_FLAGS.map((q) => <option key={q} value={q}>{q}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {/* Section: Atmospheric Compounds */}
            <div className="glass rounded-2xl p-6 space-y-5">
                <h3 className="mono text-[rgba(99,228,200,0.7)] text-xs tracking-widest uppercase border-b border-white/5 pb-3">
                    03 — Atmospheric Compound Concentrations (ppm)
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                    {[
                        { key: "methanePpm", label: "Methane (CH₄)" },
                        { key: "oxygenPpm", label: "Oxygen (O₂)" },
                        { key: "waterVaporPpm", label: "Water Vapor (H₂O)" },
                        { key: "co2Ppm", label: "Carbon Dioxide (CO₂)" },
                        { key: "nitrousPpm", label: "Nitrous Oxide (N₂O)" },
                        { key: "dimethylSulfidePpm", label: "DMS (CH₃SCH₃)" },
                    ].map(({ key, label }) => (
                        <div key={key}>
                            <FieldLabel>{label}</FieldLabel>
                            <input
                                {...register(key as keyof ObservationFormData)}
                                type="number"
                                step="0.001"
                                placeholder="null"
                                className={inputClass}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* Section: Analysis */}
            <div className="glass rounded-2xl p-6 space-y-5">
                <h3 className="mono text-[rgba(99,228,200,0.7)] text-xs tracking-widest uppercase border-b border-white/5 pb-3">
                    04 — Analysis & Classification
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <FieldLabel required>Biosignature Confidence Score (0–100)</FieldLabel>
                        <input {...register("biosignatureScore")} type="number" min={0} max={100} step={0.1} placeholder="e.g. 87.4" className={inputClass} />
                        {errors.biosignatureScore && <p className={errorClass}>{errors.biosignatureScore.message}</p>}
                    </div>
                    <div>
                        <FieldLabel>Atmospheric Pressure (bar)</FieldLabel>
                        <input {...register("atmosphericPressureBar")} type="number" step="0.01" placeholder="e.g. 1.02" className={inputClass} />
                    </div>
                </div>
                <div>
                    <FieldLabel>Analyst Notes</FieldLabel>
                    <textarea
                        {...register("analystNotes")}
                        rows={3}
                        placeholder="Detailed observations, hypotheses, follow-up recommendations..."
                        className={cn(inputClass, "resize-none")}
                    />
                </div>
                <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                        <input {...register("alertTriggered")} type="checkbox" className="sr-only peer" />
                        <div className="w-10 h-5 bg-white/10 rounded-full peer peer-checked:bg-red-500/40 border border-white/20 peer-checked:border-red-400/40 transition-all" />
                        <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white/40 rounded-full peer-checked:translate-x-5 peer-checked:bg-red-400 transition-all" />
                    </div>
                    <span className="text-sm text-white/60 group-hover:text-white/80 transition-colors">
                        Trigger Priority Alert — Notify mission team for immediate review
                    </span>
                </label>
            </div>

            {/* Submit */}
            <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-[rgba(99,228,200,0.1)] border border-[rgba(99,228,200,0.3)] text-[#63e4c8] font-bold tracking-wide hover:bg-[rgba(99,228,200,0.2)] transition-all disabled:opacity-40 flex items-center justify-center gap-2 text-sm"
            >
                <Save className="w-4 h-4" />
                {submitting ? "Saving..." : mode === "create" ? "Create Observation Record" : "Update Observation Record"}
            </button>
        </form>
    );
}
