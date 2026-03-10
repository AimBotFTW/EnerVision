import { useState, useCallback, useEffect } from "react"
import { useParams } from "react-router-dom"
import api from "../lib/api"
import { motion, AnimatePresence } from "framer-motion"
import Monitoring from "../components/Monitoring.jsx"
import Detection from "../components/Detection.jsx"
import { useEnergyData } from "../hooks/useEnergyData.js"
import { useAuth } from "../context/AuthContext"
import OptimizationModal from "../components/OptimizationModal.jsx"
import ConnectEnergyModal from "../components/ConnectEnergyModal.jsx"

export default function DashboardPage() {
    const { buildingId } = useParams()
    const { user } = useAuth()
    const { summary, anomalies, forecast, metrics, loading, error } = useEnergyData(buildingId)
    const [selectedExplanation, setSelectedExplanation] = useState({})
    const [activeSimulation, setActiveSimulation] = useState(null)
    const [playbackTime, setPlaybackTime] = useState("09:00")
    const [showAlert, setShowAlert] = useState(false)
    const [showOptimizationModal, setShowOptimizationModal] = useState(false)
    const [showConnectModal, setShowConnectModal] = useState(false)

    const isDataEmpty = !loading && (!summary || summary.length === 0) && (!anomalies || anomalies.length === 0)

    useEffect(() => {
        const handleUpdate = (e) => {
            const time = e.detail;
            setPlaybackTime(time);
            if (time === "13:15" || time === "17:45") {
                setShowAlert(true);
            } else {
                setShowAlert(false);
            }
        };

        window.addEventListener('playback-update', handleUpdate)
        return () => window.removeEventListener('playback-update', handleUpdate)
    }, [])

    const handleExplainAnomaly = useCallback(async (obsId) => {
        try {
            const res = await api.get(`/anomaly/explain`, {
                params: { obs_id: obsId },
            })
            setSelectedExplanation(res.data)
        } catch (err) {
            console.error(err)
            setSelectedExplanation({
                explanation: "We were unable to retrieve an explanation for this anomaly.",
            })
        }
    }, [])

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-16 px-6 pb-6 pt-10">
            {user && (
                <div className="flex flex-col gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6 backdrop-blur-sm -mb-8">
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Welcome back, <span className="text-emerald-400 font-jetbrains">{user.name}</span>
                    </h1>
                    <p className="text-sm text-emerald-200/80">
                        EnerVision is analyzing your building telemetry. All systems are operating normally.
                    </p>
                </div>
            )}

            {isDataEmpty ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-700 bg-slate-900/40 p-16 text-center backdrop-blur-xl mt-8">
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-slate-800 text-4xl shadow-inner">
                        📡
                    </div>
                    <h2 className="text-2xl font-bold text-slate-100">No Telemetry Detected</h2>
                    <p className="mt-3 max-w-md text-slate-400">
                        EnerVision is waiting for data to analyze. Connect your building's energy management system, upload a historical CSV, or generate a demo dataset to see the AI in action.
                    </p>
                    <button
                        onClick={() => setShowConnectModal(true)}
                        className="mt-8 rounded-xl bg-sky-600 px-8 py-3 font-bold text-white shadow-[0_0_20px_rgba(14,165,233,0.3)] transition-all hover:bg-sky-500 active:scale-95"
                    >
                        Connect Energy Source
                    </button>
                </div>
            ) : (
                <>
                    <Monitoring
                        summary={summary}
                        anomalies={anomalies}
                        forecast={forecast}
                        metrics={metrics}
                        loading={loading}
                        error={error}
                        activeSimulation={activeSimulation}
                    />

                    <Detection
                        anomalies={anomalies}
                        explanation={selectedExplanation}
                        onExplain={handleExplainAnomaly}
                        loading={loading}
                        activeSimulation={activeSimulation}
                        setActiveSimulation={setActiveSimulation}
                    />

                    {/* Action Banner anchored to bottom of grid flow */}
                    <AnimatePresence>
                        {showAlert && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="w-full rounded-2xl border border-rose-500/30 bg-slate-950/90 p-5 shadow-[0_0_40px_rgba(244,63,94,0.3)] backdrop-blur-xl mt-8"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center gap-5 justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-400 text-2xl shadow-inner">
                                            ⚠
                                        </div>
                                        <div>
                                            <h4 className="text-base font-semibold text-rose-200">Idle Energy Detected</h4>
                                            <div className="mt-1 flex flex-col sm:flex-row sm:items-center gap-4 text-sm text-slate-300">
                                                <p className="flex items-center gap-2"><span className="text-slate-400 uppercase text-[10px] font-bold tracking-widest">Device</span> <span className="font-semibold text-slate-100">{playbackTime === "13:15" ? "Lighting Controls" : "HVAC System"}</span></p>
                                                <div className="hidden sm:block h-3 w-[1px] bg-slate-700"></div>
                                                <p className="flex items-center gap-2"><span className="text-slate-400 uppercase text-[10px] font-bold tracking-widest">Duration</span> <span className="font-semibold text-slate-100">{playbackTime === "13:15" ? "45 mins" : "2 hours"}</span></p>
                                                <div className="hidden sm:block h-3 w-[1px] bg-slate-700"></div>
                                                <p className="flex items-center gap-2"><span className="text-slate-400 uppercase text-[10px] font-bold tracking-widest">Waste</span> <span className="font-bold text-rose-300 font-jetbrains">{playbackTime === "13:15" ? "8.5" : "14.0"} kWh</span></p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex bg-slate-900 justify-end gap-3 mt-4 sm:mt-0 w-full sm:w-auto">
                                        <button
                                            onClick={() => setShowAlert(false)}
                                            className="whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-sm font-semibold text-slate-300 shadow-inner transition-all hover:bg-slate-700/50 active:scale-95"
                                        >
                                            Dismiss
                                        </button>
                                        <button
                                            onClick={() => setShowOptimizationModal(true)}
                                            className="whitespace-nowrap rounded-lg border border-rose-500/50 bg-rose-500/10 px-6 py-2 text-sm font-semibold text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.1)] transition-all hover:bg-rose-500/20 active:scale-95"
                                        >
                                            View Optimization Plan
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}

            {/* Optimization Context Modal */}
            <AnimatePresence>
                {showOptimizationModal && (
                    <OptimizationModal
                        device={playbackTime === "13:15" ? "Lighting Controls" : "HVAC System"}
                        duration={playbackTime === "13:15" ? "45 mins" : "2 hours"}
                        waste={playbackTime === "13:15" ? "8.5" : "14.0"}
                        onClose={() => setShowOptimizationModal(false)}
                        onApply={() => {
                            setShowOptimizationModal(false)
                            setShowAlert(false)
                        }}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showConnectModal && (
                    <ConnectEnergyModal
                        building={{ id: buildingId, name: "this building" }}
                        onClose={() => {
                            setShowConnectModal(false)
                            // Optionally reload page to force fetch
                            window.location.reload()
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    )
}
