import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "../context/AuthContext"
import { supabase } from "../lib/supabaseClient"
import ConnectEnergyModal from "../components/ConnectEnergyModal.jsx"

export default function BuildingsPage() {
    const { user } = useAuth()
    const navigate = useNavigate()

    const [buildings, setBuildings] = useState([])
    const [isAdding, setIsAdding] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [saveError, setSaveError] = useState(null)
    const [newName, setNewName] = useState("")
    const [newLocation, setNewLocation] = useState("")
    const [connectingBuilding, setConnectingBuilding] = useState(null)

    useEffect(() => {
        if (!user) return

        const fetchBuildings = async () => {
            try {
                const { data, error } = await supabase
                    .from('buildings')
                    .select('*')
                    .eq('user_id', user.id)

                if (error) throw error

                if (data && data.length > 0) {
                    setBuildings(data)
                } else {
                    setBuildings([])
                }
            } catch (err) {
                console.error("Failed to fetch buildings:", err.message)
                setBuildings([])
            }
        }

        fetchBuildings()
    }, [user])

    const handleAddBuilding = async (e) => {
        e.preventDefault()
        if (!newName.trim() || !newLocation.trim()) return

        setIsSaving(true)
        setSaveError(null)
        try {
            // Guarantee authenticated session directly from Supabase
            const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()

            if (authError || !authUser) {
                throw new Error("User session not found. Please log in again.")
            }

            const { data, error } = await supabase
                .from('buildings')
                .insert([
                    { name: newName, location: newLocation, user_id: authUser.id }
                ])
                .select()

            if (error) throw error

            if (!data || data.length === 0) {
                throw new Error("No data returned from insert operation")
            }

            const newBuilding = data[0]
            setBuildings([...buildings, newBuilding])
            setNewName("")
            setNewLocation("")
            setIsAdding(false)
            setConnectingBuilding(newBuilding)
        } catch (err) {
            console.error("Failed to add building:", err.message || err)
            setSaveError(err.message || "An unknown error occurred while saving the building.")
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 pb-6 pt-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Your Buildings</h1>
                    <p className="text-sm text-slate-400 mt-1">Select a facility to view live telemetry and AI insights.</p>
                </div>
                {buildings.length > 0 && (
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="rounded-xl border border-sky-500/50 bg-sky-500/10 px-5 py-2.5 text-sm font-semibold text-sky-400 hover:bg-sky-500/20 transition-all"
                    >
                        {isAdding ? "Cancel" : "+ Add Building"}
                    </button>
                )}
            </div>

            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <form onSubmit={handleAddBuilding} className="mb-6 rounded-2xl border border-slate-700 bg-slate-900/50 p-6 backdrop-blur-xl">
                            {saveError && (
                                <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                                    <span className="font-bold">Error saving building: </span>{saveError}
                                </div>
                            )}
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1 space-y-1">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Building Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        className="w-full rounded-xl border border-slate-700 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                                        placeholder="e.g. Headquarters"
                                    />
                                </div>
                                <div className="flex-1 space-y-1">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Location</label>
                                    <input
                                        type="text"
                                        required
                                        value={newLocation}
                                        onChange={(e) => setNewLocation(e.target.value)}
                                        className="w-full rounded-xl border border-slate-700 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                                        placeholder="e.g. New York, NY"
                                    />
                                </div>
                                <div className="flex items-end">
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className={`w-full sm:w-auto rounded-xl border border-emerald-500 bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition-all ${isSaving ? 'opacity-70 cursor-wait' : 'hover:bg-emerald-500'}`}
                                    >
                                        {isSaving ? "Saving..." : "Save"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {buildings.length === 0 && !isAdding ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-600 bg-slate-900/30 py-24 px-6 text-center mt-8 backdrop-blur"
                >
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-4xl mb-6">
                        🏢
                    </div>
                    <h2 className="text-xl font-bold text-slate-200 mb-2">You haven't added any buildings yet.</h2>
                    <p className="max-w-md text-sm text-slate-400 mb-8">
                        Connect your first commercial space or industrial facility to unlock AI-powered energy intelligence, anomaly detection, and optimization features.
                    </p>
                    <button
                        onClick={() => setIsAdding(true)}
                        className="rounded-xl border border-sky-500 bg-sky-600 px-8 py-3 text-sm font-bold text-white shadow-[0_0_20px_rgba(14,165,233,0.3)] transition-all hover:bg-sky-500 active:scale-95"
                    >
                        Add Your First Building
                    </button>
                </motion.div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {buildings.map((bldg) => (
                        <motion.div
                            whileHover={{ y: -4, transition: { duration: 0.2 } }}
                            key={bldg.id}
                            onClick={() => navigate(`/dashboard/${bldg.id}`)}
                            className="group cursor-pointer rounded-2xl border border-slate-700 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md transition-all hover:border-sky-500/50 hover:bg-slate-900/60"
                        >
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 border border-slate-600 text-2xl group-hover:bg-slate-700">
                                🏢
                            </div>
                            <h3 className="text-xl font-bold text-slate-50">{bldg.name}</h3>
                            <p className="mt-1 text-sm text-slate-400 font-mono">{bldg.location}</p>

                            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
                                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Status: Active</span>
                                <span className="text-sky-400 opacity-0 transition-opacity group-hover:opacity-100 font-bold">Launch ➔</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <AnimatePresence>
                {connectingBuilding && (
                    <ConnectEnergyModal
                        building={connectingBuilding}
                        onClose={() => setConnectingBuilding(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    )
}
