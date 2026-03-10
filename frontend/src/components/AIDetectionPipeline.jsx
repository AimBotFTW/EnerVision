import { useState, useEffect } from "react"
import { motion } from "framer-motion"

const Node = ({ title, desc, icon, delay, isLast, isActive }) => (
    <div className="relative flex flex-col items-center">
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            animate={isActive ? { scale: [1, 1.1, 1], boxShadow: "0 0 30px rgba(56,189,248,0.4)" } : { scale: 1, boxShadow: "0 0 20px rgba(56,189,248,0.15)" }}
            viewport={{ once: true }}
            transition={isActive ? { duration: 2, repeat: Infinity } : { delay, duration: 0.5, type: "spring" }}
            className={`z-10 flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors duration-500 text-xl backdrop-blur-md ${isActive ? "border-sky-400 bg-sky-900/40 text-sky-100" : "border-sky-500/30 bg-slate-900/80"}`}
        >
            {icon}
        </motion.div>
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: delay + 0.2, duration: 0.4 }}
            className="mt-3 text-center"
        >
            <p className="text-xs font-semibold text-slate-200">{title}</p>
            <p className="mt-1 max-w-[160px] text-[10px] text-slate-400 leading-tight hidden sm:block whitespace-pre-wrap">
                {desc}
            </p>
        </motion.div>

        {!isLast && (
            <div className="absolute left-[50%] top-7 -z-10 hidden h-[2px] w-[150%] -translate-y-1/2 bg-slate-800/80 sm:block">
                <motion.div
                    animate={isActive ? { x: ["-100%", "200%"] } : { x: "-100%" }}
                    transition={{
                        repeat: Infinity,
                        duration: 1.5,
                        delay: delay,
                        ease: "linear",
                    }}
                    className={`h-full w-1/3 bg-gradient-to-r from-transparent via-sky-400 to-transparent ${isActive ? "opacity-100" : "opacity-0"}`}
                />
            </div>
        )}

        {/* Mobile Vertical Lines */}
        {!isLast && (
            <div className="absolute top-14 -z-10 h-10 w-[2px] bg-slate-800/80 sm:hidden">
                <motion.div
                    animate={isActive ? { y: ["-100%", "200%"] } : { y: "-100%" }}
                    transition={{
                        repeat: Infinity,
                        duration: 1.5,
                        delay: delay,
                        ease: "linear",
                    }}
                    className={`h-1/3 w-full bg-gradient-to-b from-transparent via-sky-400 to-transparent ${isActive ? "opacity-100" : "opacity-0"}`}
                />
            </div>
        )}
    </div>
)

export default function AIDetectionPipeline({ progress }) {
    const [isResetting, setIsResetting] = useState(true)

    useEffect(() => {
        const handleReset = () => {
            setIsResetting(true)
        }
        window.addEventListener('reset-simulation', handleReset)
        if (progress > 0) setIsResetting(false)
        return () => window.removeEventListener('reset-simulation', handleReset)
    }, [progress])

    const steps = [
        {
            icon: "📡",
            title: "Telemetry Data",
            desc: "Raw smart meter & IoT wattage ingested",
        },
        {
            icon: "🧠",
            title: "AI Models",
            desc: "Abnormal Usage Detection\nEnergy Usage Forecasting",
        },
        {
            icon: "🔍",
            title: "Pattern Detection",
            desc: "Baseline vs actual deviation flagged",
        },
        {
            icon: "🚨",
            title: "Energy Alert",
            desc: "High-confidence idle waste isolated",
        },
        {
            icon: "⚡",
            title: "Actionable Insight",
            desc: "Cost impact & mitigation generated",
        },
    ]

    const activeStepIdx = isResetting ? -1 : progress < 20 ? 0 : progress < 40 ? 1 : progress < 60 ? 2 : progress < 80 ? 3 : 4;

    return (
        <div className="w-full rounded-2xl border border-slate-500/30 bg-slate-950/60 p-6 backdrop-blur-xl shadow-[0_0_24px_rgba(100,116,139,0.15)] mt-6">
            <div className="mb-8">
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <span className="text-sky-400">⚙️</span> Engine Detection Pipeline
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                    How raw building data becomes verified sustainability action
                </p>
            </div>

            <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                {steps.map((step, i) => (
                    <Node
                        key={i}
                        icon={step.icon}
                        title={step.title}
                        desc={step.desc}
                        delay={i * 0.2}
                        isLast={i === steps.length - 1}
                        isActive={i <= activeStepIdx}
                    />
                ))}
            </div>
        </div>
    )
}
