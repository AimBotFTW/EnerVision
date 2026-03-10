import { motion } from "framer-motion"

export default function ImpactEquivalents({ kwh = 0, co2 = 0 }) {
    // Conversion Math
    // 1 tree absorbs ≈ 21 kg CO2 per year
    // 1 kg CO2 ≈ driving ~4 km in a petrol car
    // 1 kWh ≈ powering a home for ~1 hour

    const trees = (co2 / 21).toFixed(1)
    const kmDriven = (co2 * 4).toFixed(0)
    const homeHours = (kwh).toFixed(0)

    return (
        <div className="grid gap-4 md:grid-cols-3 w-full mt-6">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex items-center gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 backdrop-blur-sm"
            >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-2xl shadow-inner">
                    🌳
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Trees Equivalent</p>
                    <p className="mt-1 text-sm text-slate-300">
                        <span className="font-bold text-slate-100">≈ {trees} trees</span> absorbing carbon
                    </p>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="flex items-center gap-4 rounded-2xl border border-sky-500/30 bg-sky-500/5 p-4 backdrop-blur-sm"
            >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-2xl shadow-inner">
                    🚗
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">Driving Reduction</p>
                    <p className="mt-1 text-sm text-slate-300">
                        <span className="font-bold text-slate-100">≈ {kmDriven} km</span> of driving emissions
                    </p>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 backdrop-blur-sm"
            >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-2xl shadow-inner">
                    🏠
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">Home Energy</p>
                    <p className="mt-1 text-sm text-slate-300">
                        <span className="font-bold text-slate-100">≈ {homeHours} hours</span> of home power
                    </p>
                </div>
            </motion.div>
        </div>
    )
}
