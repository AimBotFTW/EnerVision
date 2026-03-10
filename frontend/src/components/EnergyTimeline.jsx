import { motion } from "framer-motion"

export default function EnergyTimeline({ progress, setProgress, isPlaying, setIsPlaying, simulationRunning, setSimulationRunning }) {
    const timePoints = [
        { time: "09:00", label: "Normal", color: "text-emerald-500", p: 0 },
        { time: "11:30", label: "Spike", color: "text-rose-400", p: 33.33 },
        { time: "13:15", label: "Anomaly", color: "text-rose-500", p: 66.66 },
        { time: "17:45", label: "Idle Waste", color: "text-rose-600", p: 100 }
    ]

    const activeIndex = progress < 25 ? 0 : progress < 50 ? 1 : progress < 75 ? 2 : 3;

    return (
        <div className="w-full rounded-2xl border border-slate-500/30 bg-slate-950/60 p-5 backdrop-blur-xl shadow-[0_0_24px_rgba(100,116,139,0.15)] mt-4">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                        <span className="text-white">⏱</span> Energy Timeline Playback
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">Simulate historical AI analysis over today's data</p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => {
                            setProgress(0);
                            setIsPlaying(false);
                            setSimulationRunning(false);
                            window.dispatchEvent(new Event('reset-simulation'));
                        }}
                        className="rounded-xl border border-slate-600/50 bg-slate-800/50 px-4 py-2 text-sm font-semibold text-slate-300 transition-all hover:bg-slate-700/50 hover:text-white active:scale-95"
                    >
                        🔄 Reset Demo
                    </button>
                    <button
                        onClick={() => {
                            setProgress(0);
                            setIsPlaying(true);
                            setSimulationRunning(true);
                            window.dispatchEvent(new Event('reset-simulation'));
                        }}
                        disabled={simulationRunning}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-6 py-2.5 text-sm font-bold transition-all ${simulationRunning
                            ? "opacity-50 cursor-not-allowed border-blue-500 bg-blue-600 text-white"
                            : "border-blue-500 bg-blue-600 text-white hover:bg-blue-500 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] active:scale-95"
                            }`}
                    >
                        {simulationRunning ? "⚡ AI Analyzing..." : "⚡ Run Energy Simulation"}
                    </button>
                </div>
            </div>

            <div className="relative flex items-center justify-between w-full mt-8 px-4">
                {/* Background Track */}
                <div className="absolute left-4 right-4 top-1/2 h-1 -translate-y-1/2 bg-slate-800 rounded-full" />

                {/* Active Track Fill */}
                <motion.div
                    className="absolute left-4 top-1/2 h-1 -translate-y-1/2 bg-gradient-to-r from-emerald-500 to-rose-500 rounded-full"
                    initial={{ width: "0%" }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.1, ease: "linear" }}
                />

                {timePoints.map((point, index) => {
                    const isActive = index <= activeIndex
                    const isCurrent = index === activeIndex

                    return (
                        <div key={point.time} className="relative z-10 flex flex-col items-center gap-2 cursor-pointer" onClick={() => setProgress(point.p)}>
                            <motion.div
                                animate={{
                                    scale: isCurrent ? 1.3 : 1,
                                    boxShadow: isCurrent ? "0 0 15px rgba(56,189,248,0.5)" : "none"
                                }}
                                className={`h-4 w-4 rounded-full border-2 transition-colors duration-300 ${isActive
                                    ? "border-sky-400 bg-slate-900"
                                    : "border-slate-600 bg-slate-800"
                                    }`}
                            />
                            <div className="absolute top-6 flex flex-col items-center">
                                <span className={`text-xs font-semibold ${isActive ? "text-slate-200" : "text-slate-500"}`}>{point.time}</span>
                                <span className={`text-[9px] uppercase tracking-wider ${isActive ? point.color : "text-slate-600"} whitespace-nowrap`}>
                                    {point.label}
                                </span>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
