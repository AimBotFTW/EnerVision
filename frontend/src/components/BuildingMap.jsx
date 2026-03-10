import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

export default function BuildingMap({ playbackTime }) {
    const [selectedZone, setSelectedZone] = useState({})
    const [showAlert, setShowAlert] = useState(true)

    // Simple heuristic data mapping times to "red" states
    const zones = [
        { id: "server", name: "Server Room", baseColor: "border-emerald-500/30 text-emerald-500", activeAt: "11:30", activeColor: "border-rose-500 shadow-rose-500/20 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.2)] bg-rose-500/10", insight: "Continuous low-load draw detected overnight.", recommendation: "Install presence-based motion sensors.", explanation: "Energy 38% above baseline.", score: "0.89", confidence: "92%", duration: "4 hours", deviation: "38%" },
        { id: "hvac", name: "HVAC System", baseColor: "border-emerald-500/30 text-emerald-500", activeAt: "13:15", activeColor: "border-rose-500 shadow-rose-500/20 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.2)] bg-rose-500/10", insight: "HVAC running outside normal curve.", recommendation: "Automate shutdown policy after 7 PM.", explanation: "Running during non-operational hours.", score: "0.94", confidence: "98%", duration: "2 hours", deviation: "45%" },
        { id: "workstations", name: "Workstations", baseColor: "border-emerald-500/30 text-emerald-500", activeAt: "17:45", activeColor: "border-rose-500 shadow-rose-500/20 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.2)] bg-rose-500/10", insight: "Idle monitors drawing baseline power.", recommendation: "Enforce centralized IT power policies.", explanation: "Drawing 15% above expected baseline.", score: "0.76", confidence: "85%", duration: "45 mins", deviation: "15%" },
        { id: "meeting", name: "Meeting Room A", baseColor: "border-emerald-500/30 text-emerald-500", activeAt: "never", activeColor: "", insight: "Normal.", recommendation: "None.", explanation: "Normal operations.", score: "0.12", confidence: "99%", duration: "0 mins", deviation: "0%" }
    ]

    // Convert time string to comparable logic
    const timeToIndex = (t) => {
        if (t === "09:00") return 0
        if (t === "11:30") return 1
        if (t === "13:15") return 2
        if (t === "17:45") return 3
        return 0
    }

    const currentIdx = timeToIndex(playbackTime)

    return (
        <div className="w-full space-y-4">
            <h3 className="text-lg font-semibold text-slate-50 flex items-center gap-2">
                <span className="text-emerald-500">🗺</span> Building Energy Map
            </h3>

            <div className="relative grid grid-cols-2 grid-rows-2 gap-3 h-[280px]">
                {(zones || []).map((zone) => {
                    const zoneIdx = timeToIndex(zone.activeAt)
                    const isActive = zone.activeAt !== "never" && currentIdx >= zoneIdx

                    return (
                        <motion.div
                            layoutId={`zone-${zone.id}`}
                            key={zone.id}
                            onClick={() => {
                                if (isActive) {
                                    setSelectedZone(zone)
                                    setShowAlert(true)
                                }
                            }}
                            animate={isActive ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                            transition={isActive ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : {}}
                            className={`relative flex flex-col justify-center items-center rounded-3xl border transition-all duration-300 overflow-hidden ${isActive ? "cursor-pointer hover:border-white/50 active:scale-95" : ""
                                } ${isActive
                                    ? zone.activeColor
                                    : `bg-slate-900/40 ${zone.baseColor}`
                                }`}
                        >
                            <h4 className="font-semibold text-sm z-10">{zone.name}</h4>
                            <p className="text-[10px] mt-1 opacity-80 z-10">{isActive ? "Anomaly Detected" : "Status: Normal"}</p>
                        </motion.div>
                    )
                })}

                {/* Slide-over Panel */}
                <AnimatePresence>
                    {selectedZone?.id && showAlert && (
                        <motion.div
                            initial={{ x: "100%", opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: "100%", opacity: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="absolute right-0 top-0 bottom-0 z-50 w-full sm:w-72 rounded-r-3xl rounded-l-2xl border-l border-white/20 bg-slate-950/95 p-5 backdrop-blur-3xl shadow-[-20px_0_40px_rgba(0,0,0,0.5)] flex flex-col gap-4 overflow-y-auto"
                        >
                            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                                <div>
                                    <h4 className="text-lg font-bold text-slate-100">{selectedZone.name}</h4>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-rose-400 mt-1 flex items-center gap-2">
                                        <span className="relative flex h-2 w-2">
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75"></span>
                                            <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500"></span>
                                        </span>
                                        Active Alert
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowAlert(false)}
                                    className="h-8 w-8 rounded-full bg-slate-800/80 text-slate-400 hover:text-white flex items-center justify-center transition-all hover:bg-rose-500 active:scale-95 border border-slate-700"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="flex-1 space-y-5 pt-2">
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    <div className="bg-slate-900/50 p-3 rounded-xl border border-white/5">
                                        <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Duration</p>
                                        <p className="text-sm font-jetbrains text-slate-200">{selectedZone.duration}</p>
                                    </div>
                                    <div className="bg-slate-900/50 p-3 rounded-xl border border-white/5">
                                        <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Deviation</p>
                                        <p className="text-sm font-jetbrains text-rose-300">+{selectedZone.deviation}</p>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center bg-slate-900/50 p-3 rounded-xl border border-white/5">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Anomaly Score</p>
                                        <p className="text-sm font-jetbrains text-rose-300 font-bold">{selectedZone.score}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">AI Confidence</p>
                                        <p className="text-sm font-jetbrains text-slate-200">{selectedZone.confidence}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">AI Insight</p>
                                    <p className="text-sm text-slate-200 leading-relaxed">{selectedZone.insight}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Anomaly Details</p>
                                    <p className="text-sm text-rose-300 font-medium">{selectedZone.explanation}</p>
                                </div>
                                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 shadow-inner">
                                    <p className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold mb-2">Recommended Action</p>
                                    <p className="text-sm text-emerald-200 font-medium leading-relaxed">{selectedZone.recommendation}</p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
