import { Link, useLocation, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { useAuth } from "../context/AuthContext"

export default function NavBar() {
    const location = useLocation()
    const navigate = useNavigate()
    const { user, logout } = useAuth()

    const isDashboard = location.pathname.startsWith("/dashboard")
    const isBuildings = location.pathname.startsWith("/buildings")
    const isInsights = location.pathname === "/insights"

    const handleLogout = () => {
        logout()
        navigate("/login")
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-white/10 bg-slate-950/80 px-6 backdrop-blur-xl">
            <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
                <span className="flex h-8 w-8 items-center justify-center rounded bg-slate-800 border border-slate-600">
                    <span className="text-sm font-bold font-space text-white">E</span>
                </span>
                <span className="text-xl font-bold uppercase font-space tracking-widest text-white">EnerVision</span>
            </Link>

            <div className="flex items-center gap-6 text-sm font-medium text-slate-300">
                <Link to="/" className={`relative transition-colors hover:text-white pb-1 group ${location.pathname === "/" ? "text-white" : ""}`}>
                    Home
                    <span className={`absolute left-0 bottom-0 w-full h-0.5 bg-sky-400 transform origin-left transition-transform duration-300 ${location.pathname === "/" ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}></span>
                </Link>

                {user && (
                    <>
                        <Link to="/dashboard" className={`relative transition-colors hover:text-white pb-1 group ${isDashboard ? "text-white" : ""}`}>
                            Dashboard
                            <span className={`absolute left-0 bottom-0 w-full h-0.5 bg-sky-400 transform origin-left transition-transform duration-300 ${isDashboard ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}></span>
                        </Link>
                        <Link to="/buildings" className={`relative transition-colors hover:text-white pb-1 group ${isBuildings ? "text-white" : ""}`}>
                            Buildings
                            <span className={`absolute left-0 bottom-0 w-full h-0.5 bg-sky-400 transform origin-left transition-transform duration-300 ${isBuildings ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}></span>
                        </Link>
                        <Link to="/dashboard" className={`relative transition-colors hover:text-white pb-1 group ${isInsights ? "text-white" : ""}`}>
                            Insights
                            <span className={`absolute left-0 bottom-0 w-full h-0.5 bg-sky-400 transform origin-left transition-transform duration-300 ${isInsights ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}></span>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="px-4 py-1.5 ml-2 rounded bg-slate-800 text-slate-400 border border-slate-700 transition-colors hover:bg-slate-700 hover:text-slate-200 uppercase tracking-wider text-xs"
                        >
                            System Logout
                        </button>
                    </>
                )}
            </div>
        </nav>
    )
}
