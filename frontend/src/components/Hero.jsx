/* eslint-disable no-unused-vars */
import { useEffect, useState, useRef } from "react"
import { motion, useInView } from "framer-motion"
import { Canvas } from "@react-three/fiber"
import { Link } from "react-router-dom"
import EnergyGlobe from "./EnergyGlobe.jsx"
import EnergyNetworkCanvas from "./EnergyNetworkCanvas.jsx"

const Counter = ({ end, duration, prefix = "", suffix = "", decimals = 0 }) => {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })

  useEffect(() => {
    if (!isInView) return
    let startTimestamp = null
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp
      const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1)
      setCount(progress * end)
      if (progress < 1) {
        window.requestAnimationFrame(step)
      }
    }
    window.requestAnimationFrame(step)
  }, [end, duration, isInView])

  return <span ref={ref}>{prefix}{count.toFixed(decimals)}{suffix}</span>
}

function Hero() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const heroRef = useRef(null)

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!heroRef.current) return
      const rect = heroRef.current.getBoundingClientRect()
      // Calculate relative position of mouse inside the hero container
      setMousePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    }

    const currentRef = heroRef.current
    if (currentRef) {
      currentRef.addEventListener("mousemove", handleMouseMove)
    }

    return () => {
      if (currentRef) {
        currentRef.removeEventListener("mousemove", handleMouseMove)
      }
    }
  }, [])

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative flex items-center overflow-hidden rounded-3xl border border-slate-800/80 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-slate-950 via-slate-950/90 to-slate-900/80 px-6 py-16 shadow-[0_0_100px_rgba(15,23,42,0.95)] backdrop-blur-3xl md:px-12 md:py-24 md:text-left transition-all duration-500"
    >
      {/* Dynamic Cursor Light Glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 transition duration-300"
        style={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(56, 189, 248, 0.1), transparent 40%)`,
        }}
      />

      {/* Animated Flow Grid */}
      <EnergyNetworkCanvas />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 md:grid-cols-2 lg:gap-20 relative z-10">
        <div className="space-y-8 md:pr-8 text-center md:text-left pt-12 md:pt-0">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center rounded-full border border-sky-500/40 bg-sky-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-sky-300 shadow-inner"
          >
            EnerVision AI
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.7 }}
            className="text-4xl font-bold leading-[1.15] tracking-tight text-sky-50 sm:text-5xl lg:text-[4rem]"
          >
            Detect and Prevent Energy Waste{" "}
            <span className="bg-gradient-to-r from-sky-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(139,92,246,0.5)]">
              with AI
            </span>
          </motion.h1>

          {/* Prominent Hero Metrics */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex flex-wrap items-center gap-6 md:gap-10"
          >
            <div>
              <p className="text-4xl sm:text-5xl font-extrabold tracking-tight text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.3)]">
                <Counter end={38} duration={2.5} decimals={0} /> kWh
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-emerald-500/80">
                Prevented Today
              </p>
            </div>
            <div className="hidden sm:block h-12 w-px bg-slate-800"></div>
            <div>
              <p className="text-4xl sm:text-5xl font-extrabold tracking-tight text-sky-400 drop-shadow-[0_0_15px_rgba(56,189,248,0.3)]">
                ₹<Counter end={1715} duration={2.5} decimals={0} />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-sky-500/80">
                Saved Today
              </p>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="mx-auto max-w-lg text-sm text-slate-300 sm:text-lg leading-relaxed font-light md:mx-0"
          >
            EnerVision continuously analyzes building energy telemetry in real time to detect idle electricity usage and recommend actions that reduce energy waste.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-5 md:justify-start pt-2"
          >
            <Link
              to="/login"
              className="group relative overflow-hidden rounded-full bg-sky-500 px-8 py-4 text-sm font-bold tracking-wide text-slate-950 shadow-[0_0_30px_rgba(56,189,248,0.5)] transition-all duration-300 hover:scale-[1.03] hover:bg-sky-400 hover:shadow-[0_0_50px_rgba(56,189,248,0.8)] active:scale-95"
            >
              <span className="relative z-10">Get Started</span>
              <div className="absolute inset-0 -z-10 translate-x-[-100%] bg-white/30 transition-transform duration-500 ease-out group-hover:translate-x-0" />
            </Link>
            <Link
              to="/dashboard"
              className="rounded-full border border-slate-600/60 bg-slate-900/60 px-8 py-4 text-sm font-semibold tracking-wide text-slate-100 shadow-[0_0_20px_rgba(15,23,42,0.6)] transition-all duration-300 hover:scale-[1.03] hover:border-sky-400/80 hover:bg-slate-800/80 hover:shadow-[0_0_30px_rgba(56,189,248,0.3)] backdrop-blur-md active:scale-95"
            >
              View Dashboard
            </Link>
          </motion.div>
        </div>

        {/* Floating AI Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
          className="relative mx-auto w-full max-w-md hidden md:block"
        >
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-3xl border border-sky-500/30 bg-slate-950/60 p-6 shadow-[0_0_50px_rgba(56,189,248,0.15)] backdrop-blur-2xl"
          >
            <div className="border-b border-sky-500/20 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
                </span>
                <span className="font-semibold text-slate-100 text-sm tracking-wide">AI Monitoring Active</span>
              </div>
              <span className="text-xs font-medium text-sky-400 bg-sky-500/10 px-2 py-1 rounded-full border border-sky-500/20">System Normal</span>
            </div>

            <div className="py-5 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/50 rounded-xl p-3 border border-slate-800/80">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Devices Monitored</p>
                  <p className="text-2xl font-bold text-slate-200">24</p>
                </div>
                <div className="bg-slate-900/50 rounded-xl p-3 border border-slate-800/80">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Anomalies Detected</p>
                  <p className="text-2xl font-bold text-rose-400 flex items-center gap-2">
                    <Counter end={3} duration={2} decimals={0} />
                    <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-sm bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded border border-rose-500/30">Today</motion.span>
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/80">
                <div className="flex justify-between items-end mb-3">
                  <p className="text-[10px] uppercase tracking-widest text-sky-400/80">Real-Time Energy Flow</p>
                  <p className="text-xs font-mono text-sky-300 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse"></span>
                    Live
                  </p>
                </div>
                <div className="h-12 flex items-end justify-between gap-1 overflow-hidden">
                  {[...Array(24)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        height: [`${Math.random() * 40 + 20}%`, `${Math.random() * 40 + 60}%`, `${Math.random() * 40 + 20}%`]
                      }}
                      transition={{
                        duration: Math.random() * 1.5 + 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="w-full bg-sky-500/40 rounded-t-[1px]"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[linear-gradient(to_right,rgba(16,185,129,0.1),transparent)] border border-emerald-500/20 p-4 mt-2 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-emerald-400/80 mb-1">Waste Prevented</p>
                <p className="text-xl font-bold text-emerald-300 flex items-center gap-1">
                  <Counter end={38} duration={2.5} decimals={0} /> <span className="text-sm text-emerald-500/60 font-medium">kWh</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-emerald-400/80 mb-1">Est. Savings</p>
                <p className="text-xl font-bold text-emerald-300 flex items-center gap-1">
                  ₹<Counter end={1715} duration={2.5} decimals={0} />
                </p>
              </div>
            </div>
          </motion.div>

          <div className="absolute -z-10 bg-sky-500/20 w-64 h-64 blur-[100px] rounded-full top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
        </motion.div>
      </div>

      <Link
        to="/dashboard"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer opacity-70 hover:opacity-100 transition-opacity"
      >
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">Explore the Energy Dashboard</span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="text-slate-400"
        >
          ↓
        </motion.span>
      </Link>
    </section>
  )
}

export default Hero

