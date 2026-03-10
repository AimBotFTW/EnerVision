import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import AnomalyTable from "./AnomalyTable.jsx"
import AIInsights from "./AIInsights.jsx"
import Tooltip from "./Tooltip.jsx"

function SimCounter({ end, duration = 0.5, prefix = "", suffix = "", decimals = 0 }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let startTimestamp = null
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp
      const progress = Math.min((timestamp - startTimestamp) / ((duration || 0.1) * 1000), 1)
      setCount(progress * end)
      if (progress < 1) {
        window.requestAnimationFrame(step)
      }
    }
    window.requestAnimationFrame(step)
  }, [end, duration])

  return <span>{prefix}{Number(count.toFixed(decimals)).toLocaleString()}{suffix}</span>
}

function Detection({ anomalies, explanation, onExplain, loading, activeSimulation, setActiveSimulation }) {
  const [expandedId, setExpandedId] = useState(-1)
  const [optimizingEvents, setOptimizingEvents] = useState({})
  const simulation = activeSimulation || {}
  const setSimulation = setActiveSimulation || (() => { })
  const [playbackTime, setPlaybackTime] = useState("09:00")

  useEffect(() => {
    const handleReset = () => {
      setSimulation({})
      setExpandedId(-1)
      setPlaybackTime("09:00")
    }
    const handleUpdate = (e) => setPlaybackTime(e.detail)

    window.addEventListener('reset-simulation', handleReset)
    window.addEventListener('playback-update', handleUpdate)

    return () => {
      window.removeEventListener('reset-simulation', handleReset)
      window.removeEventListener('playback-update', handleUpdate)
    }
  }, [])

  const timeToIndex = (t) => {
    if (t === "09:00") return 0
    if (t === "11:30") return 1
    if (t === "13:15") return 2
    if (t === "17:45") return 3
    return 0
  }
  const currentIdx = timeToIndex(playbackTime)

  const recommendations = [
    {
      id: "hvac",
      title: "HVAC System",
      icon: "❄️",
      insight: "HVAC running after office hours",
      rcmd: "Turn off HVAC after 7 PM",
      moneyDay: 112,
      moneyYear: "40,880",
      energy: 14.0,
      homeHrs: 14,
      co2: 11.5,
      trees: 0.55,
      color: "emerald",
      simTitle: "HVAC Schedule Optimization"
    },
    {
      id: "lighting",
      title: "Lighting Controls",
      icon: "💡",
      insight: "Lights left running overnight",
      rcmd: "Install motion sensors",
      moneyDay: 64,
      moneyYear: "23,360",
      energy: 8.0,
      homeHrs: 8,
      co2: 6.6,
      trees: 0.31,
      color: "emerald",
      simTitle: "Smart Sensor Integration"
    },
    {
      id: "workstations",
      title: "Workstations",
      icon: "🔌",
      insight: "Computers drawing standby power",
      rcmd: "Enable automatic sleep policy",
      moneyDay: 48,
      moneyYear: "17,520",
      energy: 6.0,
      homeHrs: 6,
      co2: 4.9,
      trees: 0.23,
      color: "emerald",
      simTitle: "IT Power Policy Enforcement"
    },
    {
      id: "meeting_rooms",
      title: "Meeting Rooms",
      icon: "🚪",
      insight: "AC running without occupancy",
      rcmd: "Use occupancy-based HVAC control",
      moneyDay: 85,
      moneyYear: "31,025",
      energy: 10.5,
      homeHrs: 10.5,
      co2: 8.6,
      trees: 0.41,
      color: "emerald",
      simTitle: "Occupancy HVAC Control"
    },
    {
      id: "server_room",
      title: "Server Room",
      icon: "🖥️",
      insight: "Cooling system running continuously",
      rcmd: "Implement dynamic cooling schedule",
      moneyDay: 150,
      moneyYear: "54,750",
      energy: 18.2,
      homeHrs: 18.2,
      co2: 15.0,
      trees: 0.72,
      color: "emerald",
      simTitle: "Dynamic Server Cooling"
    }
  ]

  const handleExplain = (event, id) => {
    onExplain(event)
    setExpandedId(expandedId === id ? -1 : id)
  }
  return (
    <section id="detection" className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="space-y-4"
      >
        <h2 className="flex items-center gap-3 text-2xl font-semibold text-slate-50 sm:text-3xl">
          <span className="text-pink-300">🧠</span>
          Idle Energy Waste Detection
        </h2>
        <p className="max-w-2xl text-sm text-slate-300 sm:text-base">
          Identify idle electricity consumption instantly with our hybrid AI engine
          blending statistical signals, rolling patterns, and Isolation
          Forest scores into a single waste severity index.
        </p>
      </motion.div>

      <AIInsights
        anomalies={anomalies}
        explanation={explanation}
        loading={loading}
      />

      <div className="w-full space-y-6 pt-6">
        <div className="space-y-4">
          <h3 className="text-2xl font-semibold text-slate-50 border-b border-white/10 pb-4">
            Recent Energy Waste Events
          </h3>
          <div className="space-y-3">
            {(anomalies || []).filter(a => a.Value > 0 && timeToIndex(a.time || "00:00") <= currentIdx).slice(0, 4).map((event, i) => {
              const deviceName = event.device || (event.Value > 10 ? "HVAC System" : "Lighting Controls")
              const isHVAC = deviceName === "HVAC System"

              const safeConfidence = event.confidence_score ? (event.confidence_score * 100).toFixed(0) : "89"
              const safeScore = Number.isFinite(event.Severity_Score) ? event.Severity_Score.toFixed(2) : "0.85"
              const safeDev = event.Z_Score ? Math.round(event.Z_Score * 10) : 15
              const wasteKwh = event.energy_waste_kwh ? event.energy_waste_kwh.toFixed(1) : event.Value.toFixed(1)
              const recommendationStr = event.recommendation || "System running out of bounds. Perform baseline audit."

              const isExpanded = expandedId === i

              return (
                <motion.div
                  layout
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                  className={`group relative overflow-hidden rounded-3xl border transition-all duration-300 ${isExpanded ? "border-white/20 bg-slate-900/80" : "border-white/10 bg-slate-950/40 hover:bg-slate-900/60"}`}
                >
                  <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer active:scale-[0.98] transition-transform" onClick={() => handleExplain(event, i)}>
                    <div>
                      <h4 className="font-semibold text-slate-100 flex items-center gap-2">
                        <span className="text-rose-400">●</span> Anomaly: {deviceName} draw {safeDev}% above 7-day avg
                      </h4>
                      <div className="flex items-center gap-3 mt-2 ml-4">
                        <span className="bg-rose-500/10 text-rose-400 px-2 flex items-center gap-1.5 py-0.5 rounded text-[10px] font-bold border border-rose-500/20 shadow-[0_0_10px_rgba(244,63,94,0.1)]">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                          </span>
                          <Tooltip content="The AI's certainty that this event is a genuine anomaly rather than normal variance." position="top">
                            <span className="font-jetbrains text-rose-300 font-bold cursor-help">{safeConfidence}<span className="unit-text text-rose-400 ml-0.5">%</span></span> Confidence
                          </Tooltip>
                        </span>
                        <p className="text-xs text-slate-400">
                          Office Floor {event.SiteId}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:items-end text-[11px] sm:text-xs space-y-1">
                      <p className="text-slate-400 flex justify-between gap-4 w-full sm:w-auto">
                        <span>Idle Duration:</span> <span className="font-medium text-slate-200">{isHVAC ? "2 hours" : "45 mins"}</span>
                      </p>
                      <div className="text-slate-400 flex justify-between gap-4 w-full sm:w-auto">
                        <span>Energy Waste:</span>
                        <Tooltip content="Estimated kilowatt-hours consumed unnecessarily during this period." position="top">
                          <span className="font-medium font-jetbrains text-rose-300 cursor-help">{wasteKwh} <span className="unit-text ml-0.5">kWh</span></span>
                        </Tooltip>
                      </div>
                      <div className="group relative flex justify-between gap-4 w-full sm:w-auto mt-1 border-t border-slate-700/50 pt-1">
                        <span className="text-slate-500">Anomaly Score:</span>
                        <Tooltip content="How far this usage deviates from the historical baseline." position="top">
                          <span className="font-medium font-jetbrains text-rose-300 cursor-help">{safeScore}</span>
                        </Tooltip>
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="px-4 pb-4 pt-1 border-t border-slate-700/50"
                      >
                        <div className="rounded-xl bg-slate-950/50 p-4 relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-2 opacity-10">🧠</div>
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-slate-400 opacity-75"></span>
                              <span className="relative inline-flex h-2 w-2 rounded-full bg-slate-500"></span>
                            </span>
                            Explain AI Decision
                          </p>
                          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                            The <span className="font-medium text-slate-100">{deviceName}</span> continued running during non-operational hours.
                            <span className="text-rose-200 block mt-1"> {recommendationStr} </span>
                          </p>
                          <div className="mt-3 inline-block rounded bg-rose-500/10 px-2 py-1 border border-rose-500/20 text-xs font-medium text-rose-300">
                            Recommended Actions: Optimize BMS Settings immediately.
                          </div>
                          <div className="mt-5 flex items-center gap-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                if (optimizingEvents[i]) return
                                setOptimizingEvents(prev => ({ ...prev, [i]: 'loading' }))
                                setTimeout(() => {
                                  setOptimizingEvents(prev => ({ ...prev, [i]: 'done' }))
                                }, 1500)
                              }}
                              disabled={optimizingEvents[i]}
                              className={`rounded-lg px-4 py-2 text-xs font-semibold shadow-lg transition-all active:scale-95 flex items-center gap-2
                                ${optimizingEvents[i] === 'done'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]'}`}
                            >
                              {optimizingEvents[i] === 'loading' && <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />}
                              {optimizingEvents[i] === 'loading' ? 'Sending Command...' : optimizingEvents[i] === 'done' ? 'Optimized ✓' : 'Optimize Now'}
                            </button>
                            {!optimizingEvents[i] && (
                              <span className="text-xs text-slate-400">
                                Simulate BMS command to reduce load
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}

            {(!anomalies || anomalies.length === 0) && (
              <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm font-semibold tracking-widest uppercase text-slate-500">
                System Standby — waiting for telemetry data.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="w-full space-y-6 pt-10">
        <h3 className="text-2xl font-semibold text-slate-50 border-b border-white/10 pb-4">
          AI Energy Saving Recommendations
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(() => {
            const grouped = {}
              ; (anomalies || []).forEach(a => {
                if (a.Value > 0) {
                  const dev = a.device || "HVAC System"
                  if (!grouped[dev]) {
                    const insightStr = dev === "HVAC System" ? "HVAC running after office hours" :
                      dev === "Lighting Controls" ? "Lights left on overnight" :
                        dev === "Workstations" ? "Workstations drawing standby power" :
                          dev === "Server Room" ? "Server cooling inefficiency" :
                            "Equipment running out of hours"

                    const recStr = dev === "HVAC System" ? "Turn off HVAC after 7 PM" :
                      dev === "Lighting Controls" ? "Install motion sensors" :
                        dev === "Workstations" ? "Enable automatic sleep policy" :
                          dev === "Server Room" ? "Implement dynamic cooling schedule" :
                            "Optimize operating schedule"

                    grouped[dev] = {
                      id: dev.toLowerCase().replace(" ", "_"),
                      title: dev,
                      icon: dev === "HVAC System" ? "❄️" : dev === "Lighting Controls" ? "💡" : dev === "Workstations" ? "🔌" : dev === "Server Room" ? "🖥️" : "⚙️",
                      insight: a.insight || insightStr,
                      rcmd: a.recommendation || recStr,
                      energy: 0,
                      count: 0,
                      color: "emerald",
                      simTitle: `${dev} Optimization`
                    }
                  }
                  grouped[dev].energy += Number(a.energy_waste_kwh || a.Value)
                  grouped[dev].count++
                }
              })

            const dynamicRecommendations = Object.values(grouped).map(g => {
              const moneyDay = Math.round(g.energy * 8.0) // Assume ₹8/kWh
              const moneyYear = (moneyDay * 365).toLocaleString()
              const co2 = (g.energy * 0.82).toFixed(1)
              const trees = (Number(co2) / 21).toFixed(2)

              return {
                ...g,
                moneyDay,
                moneyYear,
                co2,
                trees,
                homeHrs: g.energy.toFixed(1)
              }
            })

            if (dynamicRecommendations.length === 0) {
              return (
                <div className="col-span-full rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm font-semibold tracking-widest uppercase text-slate-500">
                  No actionable recommendations currently.
                </div>
              )
            }

            return dynamicRecommendations.map((item) => {
              const isSelected = simulation?.id === item.id
              const colorTokens = {
                emerald: { border: "border-emerald-500/30", text: "text-emerald-500", bg: "bg-emerald-500/20", glow: "shadow-[0_0_24px_rgba(16,185,129,0.15)]", hoverBorder: "hover:border-emerald-400", hoverGlow: "hover:shadow-[0_0_40px_rgba(16,185,129,0.3)]", accent: "text-emerald-500", accentSec: "text-emerald-500" },
              }[item.color]

              return (
                <div key={item.id} className={`group flex flex-col justify-between relative rounded-3xl border transition-all duration-300 backdrop-blur-xl p-6 ${isSelected ? "border-white/30 bg-slate-800/60 shadow-[0_0_24px_rgba(255,255,255,0.05)]" : "border-white/10 bg-slate-950/40 hover:bg-slate-900/60"}`}>
                  <div>
                    <h4 className={`flex items-center gap-2 text-sm font-semibold ${colorTokens.text} border-b border-current/20 pb-3`}>
                      <span className="text-lg">{item.icon}</span> {item.title}
                    </h4>
                    <div className="mt-4 space-y-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Insight</p>
                        <p className="text-xs text-slate-200">{item.insight}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Recommendation</p>
                        <p className="text-xs text-slate-200">{item.rcmd}</p>
                      </div>
                    </div>
                    <div className={`mt-5 rounded-xl border ${colorTokens.border} bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-current/20 to-transparent p-3 shadow-inner`}>
                      <p className={`text-[10px] uppercase tracking-wider ${colorTokens.accentSec}/80 mb-1`}>Estimated Savings</p>
                      <div className="flex items-baseline gap-2 text-white">
                        <span className={`text-lg font-bold font-jetbrains tracking-tight`}><span className="unit-text text-slate-400 mr-0.5">₹</span>{item.moneyDay}</span><span className="unit-text text-slate-500">/ day</span>
                      </div>
                      <div className="flex items-baseline gap-2 text-slate-300">
                        <span className={`text-md font-semibold font-jetbrains`}><span className="unit-text text-slate-500 mr-0.5">₹</span>{item.moneyYear}</span><span className="unit-text text-slate-500">/ year</span>
                      </div>
                      <div className={`mt-3 space-y-1 border-t border-current/20 pt-2 text-[10px] ${colorTokens.text}`}>
                        <p>≈ {item.homeHrs} hours of home electricity</p>
                        <p>≈ {item.co2} kg CO₂ avoided</p>
                        <p>≈ {item.trees} trees worth of carbon absorption</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSimulation(item)}
                    className={`mt-4 w-full rounded-lg border ${isSelected ? `bg-current/20 ${colorTokens.border}` : `bg-slate-900/50 ${colorTokens.border}`} px-4 py-2.5 text-xs font-semibold ${colorTokens.accent} shadow-inner transition-all hover:bg-current/10 active:scale-95 focus:outline-none`}
                    style={{ color: isSelected ? 'white' : '' }}
                  >
                    {isSelected ? "AI Analyzing..." : "Simulate Impact"}
                  </button>
                </div>
              )
            })
          })()}
        </div>

        {/* What If Simulation Panel */}
        <div className="mt-12 space-y-6 pt-8 w-full">
          <div>
            <h3 className="text-2xl font-semibold text-slate-50 flex items-center gap-2 border-b border-white/10 pb-4">
              <span className="text-emerald-500">⚡</span> What If Simulation
            </h3>
            <p className="mt-3 text-sm text-slate-400 font-medium">
              Run a demonstration of how EnerVision detects energy waste in historical data.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!simulation?.id ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-32 items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/20 text-sm text-slate-400"
              >
                Click 'Simulate Impact' on any recommendation to view predicted results.
              </motion.div>
            ) : (
              <motion.div
                key="active"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h4 className="text-lg font-bold text-slate-100">{simulation.simTitle}</h4>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Simulation Active</span>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-slate-700/50 bg-slate-950/50 p-4 text-emerald-500">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Energy waste prevented</p>
                    <p className="mt-1 text-2xl font-bold font-jetbrains tracking-tight">
                      <SimCounter end={simulation.energy} decimals={1} />
                      <span className="unit-text ml-1">kWh</span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-700/50 bg-slate-950/50 p-4 text-emerald-500">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Cost savings</p>
                    <p className="mt-1 text-2xl font-bold font-jetbrains tracking-tight">
                      <span className="unit-text mr-1">₹</span>
                      <SimCounter end={simulation.moneyDay} />
                      <span className="unit-text ml-1">/ day</span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-700/50 bg-slate-950/50 p-4 text-emerald-500">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">CO₂ reduction</p>
                    <p className="mt-1 text-2xl font-bold font-jetbrains tracking-tight">
                      <SimCounter end={simulation.co2} decimals={1} />
                      <span className="unit-text ml-1">kg</span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-700/50 bg-slate-950/50 p-4 text-emerald-500">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Equivalent Trees</p>
                    <p className="mt-1 text-2xl font-bold font-jetbrains tracking-tight">
                      <SimCounter end={simulation.trees} decimals={2} />
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

export default Detection

