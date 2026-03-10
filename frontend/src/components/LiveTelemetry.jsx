import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"

export default function LiveTelemetry({ playbackTime }) {
    const baseDevices = [
        { id: 1, name: "HVAC System", draw: 12.4, status: "Active", location: "Office Floor 40", lastUpdate: "14:32:00", color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { id: 2, name: "Server Rack Alpha", draw: 8.2, status: "Normal", location: "Server Room B", lastUpdate: "14:32:02", color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { id: 3, name: "Meeting Room A", draw: 3.1, status: "Idle Detected", location: "Floor 12", lastUpdate: "14:32:05", color: "text-rose-500", bg: "bg-rose-500/10" },
        { id: 4, name: "Workstations", draw: 2.8, status: "Low Load", location: "Open Floor", lastUpdate: "14:32:08", color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { id: 5, name: "Lobby Display", draw: 0.0, status: "Offline", location: "Ground Floor", lastUpdate: "14:32:10", color: "text-slate-500", bg: "bg-slate-500/10" }
    ]

    const [devices, setDevices] = useState(baseDevices)

    // Helper to get formatted current time
    const getCurrentTimeString = () => {
        const now = new Date();
        return now.toLocaleTimeString('en-US', { hour12: false });
    };

    useEffect(() => {
        // Update device statuses based on timeline events
        setDevices(current => {
            const newArr = (current || []).map(d => ({ ...d }));

            // Default reset
            newArr.forEach(d => {
                if (d.name === "HVAC System") {
                    d.status = "Active"; d.color = "text-emerald-500"; d.bg = "bg-emerald-500/10"; d.draw = 12.4;
                }
                if (d.name === "Meeting Room A" || d.name === "Lighting Controls") {
                    d.status = "Normal"; d.color = "text-emerald-500"; d.bg = "bg-emerald-500/10"; d.draw = 3.1;
                }
            });

            if (playbackTime === "11:30") {
                const hvac = newArr.find(d => d.name === "HVAC System");
                if (hvac) { hvac.status = "Spiking"; hvac.color = "text-rose-500"; hvac.bg = "bg-rose-500/10"; hvac.draw = 22.0; hvac.lastUpdate = getCurrentTimeString(); }
            } else if (playbackTime === "13:15") {
                const light = newArr.find(d => d.name === "Meeting Room A" || d.name === "Lighting Controls");
                if (light) { light.status = "Idle Detected"; light.color = "text-rose-500"; light.bg = "bg-rose-500/10"; light.draw = 8.5; light.lastUpdate = getCurrentTimeString(); }
            } else if (playbackTime === "17:45") {
                const hvac = newArr.find(d => d.name === "HVAC System");
                if (hvac) {
                    hvac.status = "Idle Detected"; hvac.color = "text-rose-500"; hvac.bg = "bg-rose-500/10"; hvac.draw = 14.0; hvac.lastUpdate = getCurrentTimeString();
                }
            }

            return newArr.sort((a, b) => b.draw - a.draw);
        });
    }, [playbackTime]);

    return (
        <div className="flex h-56 flex-col rounded-3xl border border-slate-500/30 bg-slate-950/40 p-5 shadow-[0_0_30px_rgba(56,189,248,0.1)] backdrop-blur-xl mt-6">
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3 mb-2">
                <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                </span>
                <h3 className="text-sm font-semibold text-slate-100">Live Energy Monitoring</h3>
            </div>

            <div className="flex-1 overflow-hidden mt-2">
                <div className="grid grid-cols-[2fr,1fr,1.5fr,1.5fr] text-[10px] uppercase tracking-wider text-slate-500 pb-3 border-b border-slate-800/50 mb-3">
                    <span>Device Name</span>
                    <span>Power Draw</span>
                    <span>Status</span>
                    <span>AI Flag</span>
                </div>
                <div className="flex flex-col gap-3 relative h-[180px] overflow-hidden">
                    <AnimatePresence initial={false}>
                        {(devices || []).slice(0, 5).map((d) => (
                            <motion.div
                                layout
                                key={d.id}
                                initial={{ opacity: 0, y: -20, scale: 0.98, backgroundColor: "rgba(56, 189, 248, 0.1)" }}
                                animate={{ opacity: 1, y: 0, scale: 1, backgroundColor: "rgba(0,0,0,0)" }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.5, type: "spring", bounce: 0 }}
                                className="grid grid-cols-[2fr,1fr,1.5fr,1.5fr] items-center text-xs py-1.5 rounded-lg pr-2 gap-2"
                            >
                                <span className="font-semibold text-slate-200 truncate pr-2">{d.name}</span>
                                <span className="font-mono text-slate-300">{d.draw.toFixed(1)} kW</span>
                                <span className="flex items-center">
                                    <span className={`inline-flex px-2 py-0.5 rounded-md font-mono text-[10px] uppercase font-bold items-center w-fit border ${d.color} ${d.bg} border-current/20`}>
                                        {d.status}
                                    </span>
                                </span>
                                <span className={`text-xs truncate pr-2 flex items-center font-medium ${d.status !== "Normal" && d.status !== "Active" && d.status !== "Low Load" && d.status !== "Offline" ? "text-rose-500" : "text-emerald-500"}`}>
                                    {d.status !== "Normal" && d.status !== "Active" && d.status !== "Low Load" && d.status !== "Offline" ? "⚠ Waste Detected" : "Normal"}
                                </span>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}
