import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { useAuth } from "../context/AuthContext"
import CosmicBackground from "../components/CosmicBackground"

export default function SignupPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const { signup } = useAuth()
    const navigate = useNavigate()

    const handleSignup = async (e) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")

        const result = await signup(email, password)
        if (result.success) {
            navigate("/dashboard")
        } else {
            setError(result.error)
            setIsLoading(false)
        }
    }

    return (
        <div className="relative flex min-h-screen items-center justify-center bg-[#020015] px-6">
            <CosmicBackground />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative z-10 w-full max-w-md rounded-3xl border border-slate-500/30 bg-slate-950/60 p-8 backdrop-blur-xl shadow-[0_0_40px_rgba(56,189,248,0.15)]"
            >
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded bg-slate-800 border border-slate-600 shadow-[0_0_15px_rgba(56,189,248,0.3)]">
                        <span className="text-xl font-bold font-space text-white">E</span>
                    </div>
                    <h1 className="text-2xl font-bold uppercase font-space tracking-widest text-white">EnerVision</h1>
                    <p className="mt-2 text-sm text-slate-400">Create your energy intelligence account</p>
                </div>

                <form onSubmit={handleSignup} className="space-y-5">
                    {error && (
                        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-center text-xs font-semibold text-rose-300">
                            {error}
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Email Address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all font-mono"
                            placeholder="name@company.com"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all font-mono"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`mt-4 w-full rounded-xl border border-blue-500 bg-blue-600 px-4 py-3 text-sm font-bold text-white transition-all ${isLoading ? "opacity-70 cursor-wait" : "hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] active:scale-95"}`}
                    >
                        {isLoading ? "Creating Account..." : "Create Account"}
                    </button>

                    <div className="mt-6 text-center border-t border-slate-800 pt-5">
                        <p className="text-xs text-slate-400">Already have an account? <Link to="/login" className="text-sky-400 hover:text-sky-300 transition-colors">Sign in here</Link></p>
                    </div>
                </form>
            </motion.div>
        </div>
    )
}
