import { motion } from "framer-motion"

export default function OptimizationModal({ device, duration, waste, onClose, onApply }) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-md"
        >
            <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl"
            >
                <div className="flex items-center justify-between border-b border-slate-800 p-6 text-slate-100">
                    <div>
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <span className="text-emerald-400">⚡</span> Optimization Plan
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Clearance required to optimize building settings.
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 p-4 shadow-inner">
                        <p className="text-[10px] uppercase tracking-widest text-rose-400 font-bold mb-2">Identified Issue</p>
                        <p className="text-sm text-rose-200">
                            The <span className="font-semibold text-rose-100">{device}</span> has been running unnecessarily for <span className="font-semibold text-rose-100">{duration}</span>.
                            This is outside the normal baseline predictive curve for current occupancy.
                        </p>
                    </div>

                    <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 shadow-inner">
                        <p className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold mb-2">Recommended Action</p>
                        <p className="text-sm text-emerald-200">
                            {device === "HVAC System"
                                ? "Automate shutdown policy after 7 PM to reduce baseload."
                                : "Integrate smart motion-sensor logic to automate lighting zones."}
                        </p>
                    </div>

                    <div className="flex justify-between items-center rounded-2xl bg-slate-950/50 border border-slate-800 p-4 shadow-inner">
                        <div>
                            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Estimated Savings</p>
                            <p className="text-xl font-jetbrains text-emerald-400 font-bold">{waste} kWh</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Financial Impact</p>
                            <p className="text-xl font-jetbrains text-emerald-400 font-bold">₹{(parseFloat(waste) * 8).toFixed(0)}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end border-t border-slate-800 bg-slate-950/50 p-6">
                    <button
                        onClick={onClose}
                        className="mr-4 text-sm font-semibold text-slate-400 hover:text-slate-200"
                    >
                        Dismiss
                    </button>
                    <button
                        onClick={() => {
                            onApply()
                            onClose()
                        }}
                        className="rounded-xl px-8 py-3 text-sm font-bold text-white bg-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:bg-emerald-500 active:scale-95 transition-all"
                    >
                        Apply Settings
                    </button>
                </div>
            </motion.div>
        </motion.div>
    )
}
