import { Canvas } from "@react-three/fiber"
import { Stars } from "@react-three/drei"
import { motion } from "framer-motion"

export default function CosmicBackground() {
    // Generate static particle divs for lightweight floating effect
    const particles = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        size: Math.random() * 3 + 1,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        duration: Math.random() * 20 + 20,
        delay: Math.random() * -20,
    }))

    return (
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[#020015] overflow-hidden">
            {/* Slow moving gradient background */}
            <motion.div
                animate={{
                    background: [
                        "radial-gradient(circle at 10% 20%, #0b0f3a 0%, transparent 60%)",
                        "radial-gradient(circle at 80% 80%, #14144f 0%, transparent 60%)",
                        "radial-gradient(circle at 40% 60%, #0b0f3a 0%, transparent 60%)",
                        "radial-gradient(circle at 10% 20%, #0b0f3a 0%, transparent 60%)"
                    ]
                }}
                transition={{ duration: 15, ease: "linear", repeat: Infinity }}
                className="absolute inset-0 opacity-80"
            />

            {/* Downscaled Three.js Starfield for depth */}
            <div className="absolute inset-0 opacity-70 pointer-events-none">
                <Canvas camera={{ position: [0, 0, 1] }} frameloop="demand" gl={{ powerPreference: "low-power", antialias: false }} style={{ pointerEvents: 'none' }}>
                    <Stars radius={100} depth={50} count={300} factor={3} saturation={0.5} fade speed={0.5} />
                </Canvas>
            </div>

            {/* Lightweight HTML Floating Particles */}
            <div className="absolute inset-0">
                {particles.map((p) => (
                    <motion.div
                        key={p.id}
                        initial={{ y: 0, opacity: 0.2 }}
                        animate={{
                            y: [-20, 20, -20],
                            opacity: [0.1, 0.4, 0.1],
                            x: [-10, 10, -10]
                        }}
                        transition={{
                            duration: p.duration,
                            delay: p.delay,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="absolute rounded-full bg-sky-200/50 shadow-[0_0_8px_rgba(186,230,253,0.8)]"
                        style={{
                            width: p.size,
                            height: p.size,
                            left: p.left,
                            top: p.top,
                        }}
                    />
                ))}
            </div>

            {/* Faint Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_20%,transparent_100%)]" />
        </div>
    )
}
