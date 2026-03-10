/* eslint-disable no-unused-vars */
import { useMemo } from "react"
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { motion } from "framer-motion"

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const isWaste = payload.some(p => p.dataKey === 'waste' && p.value != null)
    return (
      <div className="rounded-xl border border-slate-700/50 bg-slate-950/90 p-3 shadow-xl backdrop-blur-md transition-all">
        <p className="text-xs text-slate-400">{payload[0].payload.time || payload[0].payload.label}</p>
        <p className="mt-1 font-semibold text-sky-300">
          {(payload[0].value || 0).toFixed(1)} kWh
        </p>
        {isWaste && (
          <motion.p
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-1 flex items-center gap-1 text-xs font-bold text-rose-400"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500"></span>
            </span>
            Idle Energy Detected
          </motion.p>
        )}
      </div>
    )
  }
  return null
}

const CustomPulseDot = (props) => {
  const { cx, cy, value, payload } = props
  if (value && payload.waste) {
    return (
      <svg x={cx - 10} y={cy - 10} width={20} height={20} className="overflow-visible">
        <motion.circle
          cx={10}
          cy={10}
          r={6}
          fill="#ef4444"
          stroke="#fff"
          strokeWidth={2}
          initial={{ opacity: 0.6, scale: 1 }}
          animate={{ opacity: [0.6, 0, 0.6], scale: [1, 2.5, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
        />
        <circle cx={10} cy={10} r={5} fill="#ef4444" stroke="#fff" strokeWidth={1.5} />
      </svg>
    )
  }
  return null
}

function DashboardPreview({ anomalies, forecast, loading, playbackTime, activeSimulation, simulationRunning }) {
  // Convert "HH:MM" playback string to comparable index mapping logic
  const timeToIndex = (t) => {
    if (t === "09:00") return 0
    if (t === "11:30") return 1
    if (t === "13:15") return 2
    if (t === "17:45") return 3
    return 0
  }
  const currentIdx = timeToIndex(playbackTime)

  const anomalySeries = useMemo(() => {
    return (anomalies || []).map((a, i) => {
      // Support both fallback demo format and API Format
      const rawValue = a.usage !== undefined ? a.usage : a.Value
      const ts = a.time || a.Timestamp || a.timestamp
      let rawTime = ts
      if (ts && !a.time) {
        try {
          rawTime = new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        } catch (e) { /* ignore */ }
      }

      let isWaste = false
      if (i === 1 && currentIdx >= 1) isWaste = true
      if (i === 2 && currentIdx >= 2) isWaste = true
      if (i === 3 && currentIdx >= 3) isWaste = true

      return {
        time: rawTime,
        value: rawValue,
        waste: isWaste ? rawValue : null,
      }
    }) || []
  }, [anomalies, currentIdx])

  const forecastSeries = useMemo(() => {
    return (forecast || []).map((f) => {
      const safeActual = Number.isFinite(f.Predicted_Value) ? f.Predicted_Value : 0
      return {
        label: new Date(f.Timestamp || f.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actual: safeActual,
        predicted: safeActual * 1.05,
      }
    })
  }, [forecast])

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1 }}
      animate={{ y: [-6, 6, -6] }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
      }}
      whileHover={{ scale: 1.02, rotateX: 1, rotateY: -1, transition: { duration: 0.3 } }}
      className={`space-y-8 rounded-3xl border bg-slate-950/40 p-6 backdrop-blur-xl transition-all duration-500 ${(activeSimulation?.id || simulationRunning) ? 'border-emerald-500/50 shadow-[0_0_80px_rgba(16,185,129,0.2)]' : 'border-slate-500/30 shadow-[0_0_40px_rgba(100,116,139,0.15)] hover:shadow-[0_0_60px_rgba(56,189,248,0.2)]'}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
            EnerVision AI Engine
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-50">
            Real-Time Consumption & Risk Forecast
          </h3>
        </div>
        <div className="flex gap-4 text-xs text-slate-300">
          <div className="rounded-xl bg-slate-900/50 px-3 py-1.5 border border-slate-700/50">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Idle Waste Detected</p>
            <p className="font-semibold text-rose-300 text-sm">{anomalies?.length || 0}</p>
          </div>
          <div className="rounded-xl bg-slate-900/50 px-3 py-1.5 border border-slate-700/50">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Forecast Horizon</p>
            <p className="font-semibold text-emerald-300 text-sm">
              {forecast?.length ? `${forecast.length} hours` : "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Chart 1: Actual vs Waste */}
        <div className="space-y-3 rounded-2xl bg-slate-900/40 p-4 border border-slate-700/30 relative overflow-hidden">
          <p className="text-sm font-medium text-slate-100 relative z-10">
            Energy Usage vs Idle Waste
          </p>
          <p className="text-xs text-slate-400 relative z-10 max-w-sm">
            Spikes highlighted in red indicate potential idle device usage.
          </p>

          <div className="mt-2 h-56 relative z-10">
            {loading ? (
              <div className="flex h-full w-full items-center justify-center animate-pulse rounded-2xl bg-slate-900/80 text-sm font-semibold tracking-widest uppercase text-sky-500 border border-slate-700 p-4 shadow-inner">
                Calculating...
              </div>
            ) : anomalySeries.length === 0 ? (
              <div className="flex h-full w-full items-center justify-center text-center rounded-2xl bg-slate-900/80 text-sm font-semibold tracking-widest uppercase text-slate-500 border border-dashed border-slate-700 p-4">
                System Standby — waiting for telemetry data.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={anomalySeries || []}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorWaste" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="4" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>
                  <XAxis dataKey="time" hide />
                  <YAxis stroke="#64748b" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#475569", strokeWidth: 1, strokeDasharray: "4 4" }} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorValue)"
                    isAnimationActive={playbackTime !== "09:00"}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                  />
                  <Area
                    type="monotone"
                    dataKey="waste"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorWaste)"
                    filter="url(#neonGlow)"
                    isAnimationActive={playbackTime !== "09:00"}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                    activeDot={<CustomPulseDot />}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Forecast */}
        <div className="space-y-3 rounded-2xl bg-slate-900/40 p-4 border border-slate-700/30">
          <p className="text-sm font-medium text-slate-100">
            AI Forecast (Next 24 Hours)
          </p>
          <p className="text-xs text-slate-400">
            ARIMA-driven predictions with risk highlighting above baseline.
          </p>
          <div className="mt-2 h-56">
            {loading ? (
              <div className="flex h-full w-full items-center justify-center animate-pulse rounded-2xl bg-slate-900/80 text-sm font-semibold tracking-widest uppercase text-sky-500 border border-slate-700 p-4 shadow-inner">
                Calculating...
              </div>
            ) : forecastSeries.length === 0 ? (
              <div className="flex h-full w-full items-center justify-center text-center rounded-2xl bg-slate-900/80 text-sm font-semibold tracking-widest uppercase text-slate-500 border border-dashed border-slate-700 p-4">
                System Standby — waiting for telemetry data.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={forecastSeries || []}>
                  <defs>
                    <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="label" hide />
                  <YAxis stroke="#64748b" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#475569", strokeWidth: 1, strokeDasharray: "4 4" }} />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="#64748b"
                    strokeWidth={1.5}
                    fill="none"
                    isAnimationActive={playbackTime !== "09:00"}
                    animationDuration={1500}
                  />
                  <Area
                    type="monotone"
                    dataKey="predicted"
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fillOpacity={1}
                    fill="url(#colorForecast)"
                    isAnimationActive={playbackTime !== "09:00"}
                    animationDuration={1500}
                    animationBegin={800}
                    animationEasing="ease-in-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default DashboardPreview

