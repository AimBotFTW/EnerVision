import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Canvas } from "@react-three/fiber"
import DashboardPreview from "./DashboardPreview.jsx"
import EnergyGlobe from "./EnergyGlobe.jsx"
import BuildingMap from "./BuildingMap.jsx"
import EnergyTimeline from "./EnergyTimeline.jsx"
import LiveTelemetry from "./LiveTelemetry.jsx"
import ConnectDataUI from "./ConnectDataUI.jsx"
import AIDetectionPipeline from "./AIDetectionPipeline.jsx"
import { handleEnergyScale } from "../hooks/useEnergyData.js"

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"

function formatNumber(value) {
  if (!Number.isFinite(value)) return "—"
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 1,
  }).format(value)
}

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



const LoadingSpinner = () => (
  <>
    <div className="absolute left-0 top-0 h-[2px] w-full overflow-hidden rounded-t-3xl bg-slate-800/50">
      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: "200%" }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        className="h-full w-1/3 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"
      />
    </div>
    <div className="mt-4 flex h-10 items-center">
      <div className="h-6 w-1/2 animate-pulse rounded bg-slate-800/50"></div>
    </div>
  </>
)

function Monitoring({ summary, anomalies, forecast, metrics, loading, error, activeSimulation }) {
  const sitesMonitored = summary?.length || 0

  const simEnergy = activeSimulation?.energy || 0
  const simCo2 = activeSimulation?.co2 || 0

  const baseWasteWh = metrics?.total_waste_wh ?? ((anomalies || []).reduce((sum, a) => sum + (a.Value || 0), 0) * 1000 || 0)
  const baseTotalEnergyWh = metrics?.total_energy_wh ?? (baseWasteWh * 15.4)
  const baseCo2 = metrics?.co2_saved_kg ?? ((baseWasteWh / 1000) * 0.82)
  const baseSavings = metrics?.potential_savings_currency ?? ((baseWasteWh / 1000) * 8)

  const simEnergyWh = simEnergy * 1000

  const totalEnergyWh = Math.max(0, baseTotalEnergyWh - simEnergyWh)
  const peakUsage = (anomalies || []).length > 0 ? Math.max(...(anomalies || []).map((a) => a.Value || 0)) : 0
  const detectedWasteWh = Math.max(0, baseWasteWh - simEnergyWh)

  const co2Saved = baseCo2 + simCo2
  const currentSavings = Math.max(0, baseSavings - (simEnergy * 8))

  // Dynamically formatted values utilizing handleEnergyScale logic from hook
  const totalEnergyFmt = handleEnergyScale(totalEnergyWh)
  const totalWasteFmt = handleEnergyScale(detectedWasteWh)

  const [showAlert, setShowAlert] = useState(false)
  const [playbackTime, setPlaybackTime] = useState("09:00")
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [simulationRunning, setSimulationRunning] = useState(false)

  // Continuous Timeline Playback Effect (0 to 100 over 12 seconds)
  useEffect(() => {
    let frame
    let lastTime
    if (isPlaying) {
      const duration = 12000 // 12 seconds total for smoother reading
      const animate = (timestamp) => {
        if (!lastTime) lastTime = timestamp
        const delta = timestamp - lastTime
        lastTime = timestamp

        setProgress(p => {
          const next = p + (delta / duration) * 100
          if (next >= 100) {
            setIsPlaying(false)
            setSimulationRunning(false)
            return 100
          }
          return next
        })
        frame = requestAnimationFrame(animate)
      }
      frame = requestAnimationFrame(animate)
    }
    return () => cancelAnimationFrame(frame)
  }, [isPlaying])

  // Sync discrete playbackTime to continuous progress
  useEffect(() => {
    if (progress < 25) setPlaybackTime("09:00")
    else if (progress < 50) setPlaybackTime("11:30")
    else if (progress < 75) setPlaybackTime("13:15")
    else setPlaybackTime("17:45")
  }, [progress])

  // 5-Stage AI Engine Logs based on Progress
  const getLogForProgress = (p) => {
    if (p < 20) return "Stage 1 — Ingesting Telemetry Data..."
    if (p < 40) return "Stage 2 — Running Isolation Forest Anomaly Detection..."
    if (p < 60) return "Stage 3 — Forecasting Energy Baseline (ARIMA)..."
    if (p < 80) return "Stage 4 — Detecting Idle Energy Waste..."
    return "Stage 5 — Generating AI Recommendations..."
  }

  const currentLog = getLogForProgress(progress);

  // Floating Alert Logic tied to Timeline Simulation
  useEffect(() => {
    let timeout;
    if (playbackTime === "13:15" || playbackTime === "17:45") {
      setShowAlert(true);
      timeout = setTimeout(() => {
        setShowAlert(false);
      }, 5000)
    } else {
      setShowAlert(false);
    }

    // Broadcast for sibling components mapping states
    window.dispatchEvent(new CustomEvent('playback-update', { detail: playbackTime }))

    return () => clearTimeout(timeout);
  }, [playbackTime])

  return (
    <section id="monitoring" className="relative space-y-8">
      {/* Reference image: Background globe in Monitoring section */}
      <div className="pointer-events-none absolute right-[-20%] top-[15%] -z-10 h-[600px] w-[600px] opacity-30 blur-[2px]">
        <Canvas camera={{ position: [0, 0, 6], fov: 45 }} frameloop="demand" gl={{ powerPreference: "low-power" }}>
          <EnergyGlobe />
        </Canvas>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="space-y-4 relative z-10"
      >
        <h2 className="flex items-center gap-3 text-2xl font-semibold text-slate-50 sm:text-3xl">
          <span className="text-amber-300">⚡</span>
          Real-Time Monitoring
        </h2>
        <p className="max-w-2xl text-sm text-slate-300 sm:text-base">
          Track your energy consumption 24/7 with live analytics, idle waste
          overlays, and AI-powered forecasts. EnerVision turns noisy telemetry
          into clear, actionable signals.
        </p>

        <ConnectDataUI />
      </motion.div>

      <div className="relative z-10 grid gap-5 md:grid-cols-3 lg:grid-cols-5">

        {/* Primary Metric - Made Larger/Prominent */}
        <div className="col-span-full lg:col-span-2 group relative overflow-hidden rounded-3xl border border-white/10 bg-slate-950/40 p-8 backdrop-blur-xl transition-all duration-300">
          <p className="flex items-center justify-between text-sm font-semibold uppercase tracking-widest text-slate-300">
            <span>Total Energy Saved</span>
            <span className="text-rose-400 flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/10 text-xl">🚨</span>
          </p>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <p className="mt-4 text-5xl font-bold font-jetbrains text-white tracking-tight">
              <SimCounter end={totalWasteFmt.val} decimals={1} duration={1} />
              <span className="unit-text text-slate-400 ml-1">{totalWasteFmt.unit}</span>
            </p>
          )}
          <p className="mt-3 text-sm text-rose-300 font-medium tracking-wide">
            ▲ {anomalies.length} idle events detected & mitigated
          </p>
        </div>

        {/* Secondary Metrics */}
        <div className="group relative overflow-hidden flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-950/40 p-6 backdrop-blur-xl transition-all duration-300">
          <p className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
            <span>Cost Savings</span>
            <span className="text-emerald-500">💸</span>
          </p>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="mt-4 text-emerald-500">
              <p className="text-3xl font-semibold font-jetbrains tracking-tight">
                <span className="unit-text mr-0.5">₹</span>
                <SimCounter end={currentSavings} decimals={0} duration={1} />
                <span className="unit-text ml-1 uppercase">/ day</span>
              </p>
              <div className="mt-2 flex items-center justify-between text-xs border-t border-slate-700/50 pt-2">
                <div>
                  <span className="text-slate-400">Mon:</span>{" "}
                  <span className="font-medium font-jetbrains text-emerald-500">
                    <span className="unit-text mr-0.5">₹</span><SimCounter end={currentSavings * 30} decimals={0} duration={1} />
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Yr:</span>{" "}
                  <span className="font-medium font-jetbrains text-emerald-500">
                    <span className="unit-text mr-0.5">₹</span><SimCounter end={currentSavings * 365} decimals={0} duration={1} />
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="group relative overflow-hidden flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-950/40 p-6 backdrop-blur-xl transition-all duration-300">
          <p className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
            <span>CO₂ Reduction</span>
            <span className="text-emerald-500">🌿</span>
          </p>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <p className="mt-4 text-3xl font-semibold font-jetbrains text-emerald-500 tracking-tight">
              <SimCounter end={co2Saved} decimals={1} duration={1} />
              <span className="unit-text ml-1">kg</span>
            </p>
          )}
          <p className="mt-2 text-xs text-slate-400">
            Clean energy offset
          </p>
        </div>

        <div className="group relative overflow-hidden flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-950/40 p-6 backdrop-blur-xl transition-all duration-300">
          <p className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
            <span>Energy Waste Prevented</span>
            <span className="text-emerald-400">⚡</span>
          </p>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <p className="mt-4 text-3xl font-semibold font-jetbrains text-white tracking-tight">
              <SimCounter end={totalEnergyFmt.val} decimals={1} duration={1} />
              <span className="unit-text text-slate-400 ml-1">{totalEnergyFmt.unit}</span>
            </p>
          )}
          <p className="mt-2 text-xs text-slate-400">
            Based on active optimizations
          </p>
        </div>


      </div>

      {error && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/20 text-amber-500 text-xl border border-amber-500/30 shadow-inner">
              ⚡
            </span>
            <div>
              <h4 className="font-semibold text-amber-200">Backend Connection Error</h4>
              <p className="text-xs text-amber-200/70 mt-0.5">
                Unable to reach the FastAPI telemetry backend at {API_BASE_URL}.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
            </span>
            <span className="px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(245,158,11,0.2)]">
              Demo Mode Active
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-16 w-full relative z-10 pt-10">

        {/* AI Engine Pipeline Section */}
        <div className="space-y-6 w-full">
          <h3 className="text-2xl font-semibold text-slate-50 border-b border-white/10 pb-4">
            AI Engine Pipeline
          </h3>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex h-56 flex-col justify-between rounded-3xl border border-slate-500/30 bg-[#020015]/80 p-5 font-mono text-sm shadow-[0_0_30px_rgba(56,189,248,0.1)] backdrop-blur-xl">
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-4">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                  </span>
                  <span className="text-xs text-emerald-400 uppercase tracking-widest">Engine Active</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentLog}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="text-sky-300"
                  >
                    &gt; {currentLog}
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                    >_</motion.span>
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="mt-4 border-t border-slate-800/80 pt-4">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Estimated Waste:</span>
                  <span className="font-semibold text-rose-300">14 kWh</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>Potential Savings:</span>
                  <span className="font-semibold text-emerald-300">₹112/day</span>
                </div>
              </div>
            </div>

            <AIDetectionPipeline progress={progress} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <LiveTelemetry playbackTime={playbackTime} />
            <EnergyTimeline
              progress={progress}
              setProgress={setProgress}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              simulationRunning={simulationRunning}
              setSimulationRunning={setSimulationRunning}
            />
          </div>
        </div>

        {/* Real-Time Monitoring Charts Section */}
        <div className="space-y-6 w-full">
          <h3 className="text-2xl font-semibold text-slate-50 border-b border-white/10 pb-4">
            Real-Time Monitoring Charts
          </h3>
          <DashboardPreview
            anomalies={anomalies}
            forecast={forecast}
            loading={loading}
            playbackTime={playbackTime}
            activeSimulation={activeSimulation}
          />
        </div>

        {/* Building Energy Map Section */}
        <div className="space-y-6 w-full">
          <BuildingMap playbackTime={playbackTime} />
        </div>

      </div>
    </section>
  )
}

export default Monitoring

