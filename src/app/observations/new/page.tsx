import ObservationForm from "@/components/ObservationForm";

export default function NewObservationPage() {
    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
            <div>
                <div className="mono text-[rgba(99,228,200,0.6)] text-xs tracking-widest mb-1">CREATE</div>
                <h1 className="text-3xl font-bold text-white">New Spectral Observation</h1>
                <p className="text-white/40 text-sm mt-1">Log a new exoplanet atmospheric reading into the registry.</p>
            </div>
            <ObservationForm mode="create" />
        </div>
    );
}
