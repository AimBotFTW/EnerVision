import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

export default function ConnectDataUI() {
    const [connecting, setConnecting] = useState(false)
    const [connected, setConnected] = useState(false)

    const handleConnect = () => {
        setConnecting(true)
        // Simulate loading data ingestion
        setTimeout(() => {
            setConnecting(false)
            setConnected(true)
        }, 2000)
    }

    return (
        <div className="relative z-10 w-full rounded-3xl border border-slate-500/30 bg-slate-950/40 p-6 backdrop-blur-xl shadow-[0_0_24px_rgba(100,116,139,0.15)] mt-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6 border-b border-slate-800/80 pb-4">
                <div>
                    <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                        <span className="text-sky-400">🔌</span> Connect Your Building
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-md">
                        Import historical payloads or stream live MQTT data. EnerVision automatically parses, cleans, and analyzes telemetry for idle waste.
                    </p>
                </div>

                {connected && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-1.5 border border-emerald-500/30"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                        </span>
                        <span className="text-xs font-semibold text-emerald-400">Receiving Telemetry</span>
                    </motion.div>
                )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                    disabled={connecting || connected}
                    onClick={handleConnect}
                    className={`flex min-h-[110px] flex-col items-center justify-center gap-3 rounded-2xl border p-4 transition-all duration-300 ${connected
                        ? "border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.2)] scale-[1.02]"
                        : "border-blue-500 bg-blue-600 hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:scale-[1.02] active:scale-95 cursor-pointer text-white"
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    <span className="text-2xl">{connected ? "✅" : "📄"}</span>
                    <span className={`text-xs font-medium ${connected ? "text-emerald-300" : "text-white"}`}>
                        {connecting ? "Uploading..." : connected ? "Data Ingested" : "Upload Energy CSV"}
                    </span>
                </button>

                <button disabled onClick={(e) => e.preventDefault()} className="flex min-h-[110px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800/50 bg-slate-900/30 p-4 opacity-50 cursor-not-allowed transition-all">
                    <span className="text-2xl text-slate-500">⚡</span>
                    <span className="text-xs font-medium text-slate-400">Connect Smart Meter API</span>
                </button>

                <button disabled onClick={(e) => e.preventDefault()} className="flex min-h-[110px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800/50 bg-slate-900/30 p-4 opacity-50 cursor-not-allowed transition-all">
                    <span className="text-2xl text-slate-500">📡</span>
                    <span className="text-xs font-medium text-slate-400">IoT Energy Sensors</span>
                </button>

                <button disabled onClick={(e) => e.preventDefault()} className="flex min-h-[110px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800/50 bg-slate-900/30 p-4 opacity-50 cursor-not-allowed transition-all">
                    <span className="text-2xl text-slate-500">🏢</span>
                    <span className="text-xs font-medium text-slate-400">BMS Integration</span>
                </button>
            </div>

            <AnimatePresence>
                {connecting && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 w-full bg-slate-800 rounded-full h-1 overflow-hidden"
                    >
                        <motion.div
                            className="bg-sky-500 h-full"
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 2, ease: "linear" }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
