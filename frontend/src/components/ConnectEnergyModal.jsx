import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"

export default function ConnectEnergyModal({ building, onClose }) {
    const navigate = useNavigate()
    const [selectedOption, setSelectedOption] = useState(null)
    const [isConnecting, setIsConnecting] = useState(false)
    const [error, setError] = useState(null)
    const [file, setFile] = useState(null)
    const fileInputRef = useRef(null)

    const options = [
        {
            id: "demo",
            title: "Use Demo Data",
            subtitle: "Pre-populated data. (Recommended)",
            icon: "✨",
            color: "emerald"
        },
        {
            id: "csv",
            title: "Upload Energy CSV",
            subtitle: "15-minute intervals required.",
            icon: "📄",
            color: "sky"
        },
        {
            id: "meter",
            title: "Connect Smart Meter API",
            subtitle: "Green Button / Utility API.",
            icon: "🔌",
            color: "amber"
        },
        {
            id: "iot",
            title: "Connect IoT Gateway",
            subtitle: "Direct BACnet/Modbus link.",
            icon: "📡",
            color: "violet"
        }
    ]

    const handleConnect = async () => {
        if (selectedOption === "demo") {
            setIsConnecting(true)
            setError(null)

            try {
                const response = await fetch(`http://localhost:8000/telemetry/demo?building_id=${building.id}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                })

                if (!response.ok) {
                    const errorData = await response.json()
                    throw new Error(errorData.detail || "Failed to generate demo data")
                }

                // Data generated successfully, now send them to the dashboard
                navigate(`/dashboard/${building.id}`)
                onClose()
            } catch (err) {
                console.error("Error generating demo data:", err)
                setError(err.message)
                setIsConnecting(false)
            }
        } else if (selectedOption === "csv") {
            if (!file) {
                fileInputRef.current?.click()
                return
            }

            setIsConnecting(true)
            setError(null)

            try {
                const formData = new FormData()
                formData.append("file", file)

                const response = await fetch(`http://localhost:8000/telemetry/upload?building_id=${building.id}`, {
                    method: 'POST',
                    body: formData,
                    // Note: do not set Content-Type header when sending FormData, the browser sets it with the boundary
                })

                if (!response.ok) {
                    const errorData = await response.json()
                    throw new Error(errorData.detail || "Failed to upload CSV data")
                }

                // Redirect to dashboard
                navigate(`/dashboard/${building.id}`)
                onClose()
            } catch (err) {
                console.error("Error uploading CSV:", err)
                setError(err.message)
                setIsConnecting(false)
            }
        } else {
            alert("Custom integration environments are coming soon in V2!")
        }
    }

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
                className="w-full max-w-xl overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl"
            >
                <div className="flex items-center justify-between border-b border-slate-800 p-6 text-slate-100">
                    <div>
                        <h2 className="text-xl font-bold">Connect Energy Source</h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Where should EnerVision pull telemetry for <span className="font-semibold text-white">{building.name}</span>?
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-6">
                    {error && (
                        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                            <span className="font-bold">Error: </span>{error}
                        </div>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                        {options.map((opt) => {
                            const isSelected = selectedOption === opt.id
                            return (
                                <button
                                    key={opt.id}
                                    onClick={() => setSelectedOption(opt.id)}
                                    className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${isSelected
                                        ? `border-${opt.color}-500 bg-${opt.color}-500/10 shadow-[0_0_15px_rgba(var(--tw-colors-${opt.color}-500),0.15)]`
                                        : "border-slate-700 bg-slate-950/50 hover:border-slate-600 hover:bg-slate-800/50"
                                        }`}
                                >
                                    <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-lg shadow-inner">
                                        {opt.icon}
                                    </span>
                                    <span className={`font-semibold text-slate-200 ${isSelected ? `text-${opt.color}-400` : ""}`}>
                                        {opt.title}
                                    </span>
                                    <span className="mt-1 text-xs text-slate-400">{opt.subtitle}</span>
                                    {opt.id === "csv" && isSelected && file && (
                                        <span className="mt-2 rounded bg-sky-500/20 px-2 py-1 text-[10px] font-medium text-sky-400 truncate max-w-[150px]">
                                            {file.name}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                <div className="flex items-center justify-end border-t border-slate-800 bg-slate-950/50 p-6">
                    <button
                        onClick={onClose}
                        className="mr-4 text-sm font-semibold text-slate-400 hover:text-slate-200"
                    >
                        Skip for Now
                    </button>

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => setFile(e.target.files[0])}
                        accept=".csv"
                        className="hidden"
                    />

                    <button
                        disabled={!selectedOption || isConnecting}
                        onClick={handleConnect}
                        className={`rounded-xl px-8 py-3 text-sm font-bold text-white transition-all ${isConnecting
                            ? "bg-sky-600/50 cursor-wait"
                            : selectedOption
                                ? "bg-sky-600 shadow-[0_0_20px_rgba(14,165,233,0.3)] hover:bg-sky-500 active:scale-95"
                                : "cursor-not-allowed bg-slate-800 text-slate-500"
                            }`}
                    >
                        {isConnecting ? "Connecting & Analyzing..." : selectedOption === "csv" && !file ? "Choose File" : "Connect Source"}
                    </button>
                </div>
            </motion.div>
        </motion.div>
    )
}
