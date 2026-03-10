import { useEffect, useRef, useState } from "react"

export default function EnergyNetworkCanvas() {
    const canvasRef = useRef(null)
    const containerRef = useRef(null)
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext("2d")
        let animationFrameId
        let particles = []
        let nodes = []

        const resize = () => {
            if (!containerRef.current) return
            const rect = containerRef.current.getBoundingClientRect()
            canvas.width = rect.width
            canvas.height = rect.height
            initNetwork()
        }

        const initNetwork = () => {
            nodes = []
            particles = []
            const numNodes = Math.floor((canvas.width * canvas.height) / 15000)

            // Create Nodes
            for (let i = 0; i < numNodes; i++) {
                nodes.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    radius: Math.random() * 2 + 1,
                    baseRadius: Math.random() * 2 + 1,
                    pulseSpeed: Math.random() * 0.05 + 0.02,
                    pulsePhase: Math.random() * Math.PI * 2
                })
            }
        }

        const draw = (time) => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            const maxDist = 150

            // Update and draw nodes
            nodes.forEach(node => {
                // Move
                node.x += node.vx
                node.y += node.vy

                // Parallax slightly based on mouse
                const dxRaw = mousePos.x - canvas.width / 2
                const dyRaw = mousePos.y - canvas.height / 2

                const parallaxX = node.x - dxRaw * 0.02
                const parallaxY = node.y - dyRaw * 0.02

                // Bounce
                if (node.x < 0 || node.x > canvas.width) node.vx *= -1
                if (node.y < 0 || node.y > canvas.height) node.vy *= -1

                // Pulse
                node.pulsePhase += node.pulseSpeed
                node.radius = node.baseRadius + Math.sin(node.pulsePhase) * 1.5

                // Draw connections
                nodes.forEach(target => {
                    if (node === target) return
                    const dx = node.x - target.x
                    const dy = node.y - target.y
                    const dist = Math.sqrt(dx * dx + dy * dy)

                    // Mouse proximity to this connection line
                    const midX = (node.x + target.x) / 2
                    const midY = (node.y + target.y) / 2
                    const mouseDistToLine = Math.sqrt(Math.pow(midX - mousePos.x, 2) + Math.pow(midY - mousePos.y, 2))
                    const isNearMouse = mouseDistToLine < 150

                    if (dist < maxDist) {
                        ctx.beginPath()
                        ctx.moveTo(parallaxX, parallaxY)
                        const targetParallaxX = target.x - dxRaw * 0.02
                        const targetParallaxY = target.y - dyRaw * 0.02
                        ctx.lineTo(targetParallaxX, targetParallaxY)

                        // Electricity style gradient
                        const gradient = ctx.createLinearGradient(parallaxX, parallaxY, targetParallaxX, targetParallaxY)

                        const alpha = (1 - dist / maxDist) * (isNearMouse ? 0.7 : 0.3)
                        const phase = (time * 0.002) % 1

                        // Traveling energy pulse across lines
                        if (Math.random() > (isNearMouse ? 0.95 : 0.99)) {
                            // Occasionally spawn a high alpha pulse (more frequent near mouse)
                            gradient.addColorStop(0, `rgba(56, 189, 248, ${alpha})`)
                            gradient.addColorStop(phase, `rgba(16, 185, 129, ${alpha * 3})`) // Cyan/emerald burst
                            gradient.addColorStop(1, `rgba(14, 165, 233, ${alpha})`)
                        } else {
                            gradient.addColorStop(0, `rgba(30, 64, 175, ${alpha * 0.5})`) // Darker base blue line
                            gradient.addColorStop(1, `rgba(56, 189, 248, ${alpha * 0.8})`) // Lighter tip
                        }

                        ctx.strokeStyle = gradient
                        ctx.lineWidth = isNearMouse ? 2 : 1
                        ctx.stroke()
                    }
                })

                const mouseDistToNode = Math.sqrt(Math.pow(node.x - mousePos.x, 2) + Math.pow(node.y - mousePos.y, 2))
                const nodeIsNearMouse = mouseDistToNode < 150
                const highlight = nodeIsNearMouse ? 2 : 1

                // Draw Node
                ctx.beginPath()
                const safeRadius = Math.max(0.5, node.radius * highlight)
                ctx.arc(parallaxX, parallaxY, safeRadius, 0, Math.PI * 2)
                ctx.fillStyle = `rgba(56, 189, 248, ${0.4 + Math.sin(node.pulsePhase) * 0.3 * highlight})`
                ctx.fill()

                // Node Glow
                ctx.shadowBlur = nodeIsNearMouse ? 25 : 15
                ctx.shadowColor = nodeIsNearMouse ? '#60a5fa' : '#38bdf8'
                ctx.fill()
                ctx.shadowBlur = 0
            })

            animationFrameId = requestAnimationFrame(draw)
        }

        const handleMouseMove = (e) => {
            if (!containerRef.current) return
            const rect = containerRef.current.getBoundingClientRect()
            setMousePos({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            })
        }

        window.addEventListener('resize', resize)
        window.addEventListener('mousemove', handleMouseMove)

        resize()
        draw(0)

        return () => {
            window.removeEventListener('resize', resize)
            window.removeEventListener('mousemove', handleMouseMove)
            cancelAnimationFrame(animationFrameId)
        }
    }, [mousePos.x, mousePos.y])

    return (
        <div ref={containerRef} className="absolute inset-0 overflow-hidden opacity-70">
            <canvas ref={canvasRef} className="block block w-full h-full mix-blend-screen" />
        </div>
    )
}
