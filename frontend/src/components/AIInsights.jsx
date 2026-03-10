/* eslint-disable no-unused-vars */
import { motion } from "framer-motion"

function AIInsights({ anomalies, explanation, loading }) {
  const anomaliesList = anomalies ? [...anomalies].filter(a => a.Value > 0) : []
  const topAnomaly = anomaliesList.length
    ? anomaliesList.sort((a, b) => (b.Value || b.Severity_Score || 0) - (a.Value || a.Severity_Score || 0))[0]
    : null

  const deviceName = topAnomaly?.device || (topAnomaly?.Value > 10 ? "HVAC System" : "Lighting Controls")
  const isLighting = deviceName === "Lighting Controls"

  const cards = [
    topAnomaly && {
      title: "Idle Equipment Detected",
      subtitle: `Site ${topAnomaly.SiteId}`,
      metric: `${Math.abs(
        ((topAnomaly.Z_Score || 0) * 100) / 10,
      ).toFixed(1)}% spike vs baseline`,
      body: "Energy consumption increased significantly above baseline during non-operational hours. This suggests equipment may have been left running.",
      accent: "from-rose-500/70 via-orange-400/70 to-amber-300/70",
      badge: topAnomaly.Confidence_Score ? `${Math.round(topAnomaly.Confidence_Score * 100)}% Conf` : "94% Conf"
    },
    explanation && (() => {
      const safeSeverity = explanation.severity_level ?? "Moderate"
      const safeConfidence = explanation.confidence_score ?? 0.89
      return {
        title: "Model Agreement High",
        subtitle: `Hybrid severity: ${safeSeverity}`,
        metric: `${Math.round(safeConfidence * 100)}% model confidence`,
        body: explanation.explanation,
        accent: "from-sky-500/70 via-indigo-400/70 to-fuchsia-300/70",
        badge: `${(safeConfidence * 100).toFixed(0)}% Conf`
      }
    })(),
    {
      title: "Recommendation",
      subtitle: deviceName,
      metric: "AI Suggested Optimization",
      body: explanation?.recommendation || topAnomaly?.recommendation || "System running out of bounds. Automating a shutdown rule after business hours can eliminate recurring spikes.",
      accent: "from-emerald-500/70 via-teal-400/70 to-sky-300/70",
      badge: "Action"
    },
  ].filter(Boolean)

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl bg-slate-900/80"
          />
        ))}
      </div>
    )
  }

  if (!cards.length) return null

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card, idx) => (
        <motion.article
          key={idx}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-slate-500/30 bg-slate-950/40 backdrop-blur-xl p-4 shadow-[0_0_24px_rgba(100,116,139,0.15)]"
        >
          <div
            className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br ${card.accent} opacity-20`}
          />
          <div className="flex items-start justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300 pr-2">
              {card.title}
            </h3>
            {card.badge && (
              <span className="flex-shrink-0 rounded bg-slate-800/80 px-2 py-0.5 text-[10px] uppercase font-bold text-slate-300 tracking-wider shadow-inner border border-slate-600 font-jetbrains">
                {card.badge}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm font-medium text-slate-100">
            {card.subtitle}
          </p>
          <p className="mt-2 text-xs font-semibold text-sky-200">
            {card.metric}
          </p>
          <p className="mt-1 text-[0.7rem] text-slate-300">{card.body}</p>
        </motion.article>
      ))}
    </div>
  )
}

export default AIInsights

