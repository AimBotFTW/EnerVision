/* eslint-disable no-unused-vars */
import { motion } from "framer-motion"

function AnomalyTable({ anomalies, onExplain }) {
  if (!anomalies || !anomalies.length) {
    return (
      <p className="text-sm text-slate-300">
        No high-severity idle waste events detected in the current window.
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-500/30 bg-slate-950/40 backdrop-blur-xl shadow-[0_0_24px_rgba(100,116,139,0.15)]">
      <div className="max-h-80 overflow-auto">
        <table className="min-w-full text-left text-sm text-slate-200">
          <thead className="bg-slate-950/60 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Obs ID</th>
              <th className="px-4 py-3">Site</th>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Value (kWh)</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3 text-right">Explain</th>
            </tr>
          </thead>
          <tbody>
            {(anomalies || []).map((row, idx) => (
              <motion.tr
                key={row.obs_id ?? idx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.01, x: 2 }}
                transition={{
                  delay: 0.02 * idx,
                  type: "spring",
                  stiffness: 260,
                  damping: 18,
                }}
                className="border-t border-slate-800/50 bg-transparent hover:bg-slate-900/50 hover:shadow-[0_0_24px_rgba(248,113,113,0.2)]"
              >
                <td className="px-4 py-3 text-xs text-slate-300">
                  {row.obs_id}
                </td>
                <td className="px-4 py-3 text-xs text-slate-300">
                  Site {row.SiteId}
                </td>
                <td className="px-4 py-3 text-xs text-slate-400">
                  {new Date(row.Timestamp).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-xs text-slate-200">
                  {row.Value.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-xs">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${row.Severity_Level === "Critical"
                      ? "bg-rose-500/20 text-rose-300"
                      : row.Severity_Level === "Moderate"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-emerald-500/15 text-emerald-300"
                      }`}
                  >
                    {row.Severity_Level}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-xs">
                  <button
                    type="button"
                    onClick={() => onExplain?.(row.obs_id)}
                    className="rounded-full border border-sky-500/60 bg-sky-500/10 px-3 py-1 text-[0.7rem] font-semibold text-sky-200 transition-all hover:bg-sky-500/30 active:scale-95"
                  >
                    Explain
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AnomalyTable

