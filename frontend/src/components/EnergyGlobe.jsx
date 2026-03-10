import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { Points, PointMaterial } from "@react-three/drei"
import * as THREE from "three"

export default function EnergyGlobe() {
    const groupRef = useRef()

    // Generate data nodes on a sphere
    const nodeCount = 20
    const nodes = useMemo(() => {
        const temp = []
        for (let i = 0; i < nodeCount; i++) {
            const phi = Math.acos(-1 + (2 * i) / nodeCount)
            const theta = Math.sqrt(nodeCount * Math.PI) * phi
            const x = 2.2 * Math.cos(theta) * Math.sin(phi)
            const y = 2.2 * Math.sin(theta) * Math.sin(phi)
            const z = 2.2 * Math.cos(phi)
            // Add a little randomness
            temp.push(new THREE.Vector3(x, y, z).multiplyScalar(0.9 + Math.random() * 0.2))
        }
        return temp
    }, [])

    // Generate connections between closest neighbors
    const lines = useMemo(() => {
        const temp = []
        for (let i = 0; i < nodes.length; i++) {
            const distances = []
            for (let j = 0; j < nodes.length; j++) {
                if (i !== j) distances.push({ index: j, dist: nodes[i].distanceTo(nodes[j]) })
            }
            distances.sort((a, b) => a.dist - b.dist)

            // Connect to 2-3 closest nodes
            for (let k = 0; k < 2; k++) {
                if (i < distances[k].index) {
                    temp.push([nodes[i], nodes[distances[k].index]])
                }
            }
        }
        return temp
    }, [nodes])

    // Optimize line rendering via BufferGeometry instead of 100 individual <Line> meshes
    const lineGeom = useMemo(() => {
        const geom = new THREE.BufferGeometry()
        const pts = []
        lines.forEach(line => {
            pts.push(line[0].x, line[0].y, line[0].z)
            pts.push(line[1].x, line[1].y, line[1].z)
        })
        geom.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
        return geom
    }, [lines])

    const pointsPositions = useMemo(() => {
        const pos = new Float32Array(nodes.length * 3)
        for (let i = 0; i < nodes.length; i++) {
            pos[i * 3] = nodes[i].x
            pos[i * 3 + 1] = nodes[i].y
            pos[i * 3 + 2] = nodes[i].z
        }
        return pos
    }, [nodes])

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime()
        if (groupRef.current) {
            groupRef.current.rotation.y = t * 0.08
            groupRef.current.rotation.x = t * 0.04
            // Subtle pulse scaling
            const scale = 1 + Math.sin(t * 1.5) * 0.03
            groupRef.current.scale.set(scale, scale, scale)
        }
    })

    return (
        <group scale={1.1} ref={groupRef}>
            <ambientLight intensity={0.5} />

            {/* Core dark center */}
            <mesh>
                <sphereGeometry args={[1.8, 16, 16]} />
                <meshBasicMaterial color="#0b0f3a" transparent opacity={0.6} />
            </mesh>

            {/* Glowing Nodes */}
            <Points positions={pointsPositions}>
                <PointMaterial transparent color="#38bdf8" size={0.15} sizeAttenuation={true} depthWrite={false} fog={false} />
            </Points>

            {/* Larger faint glow halos around nodes */}
            <Points positions={pointsPositions}>
                <PointMaterial transparent color="#c084fc" size={0.4} opacity={0.2} sizeAttenuation={true} depthWrite={false} fog={false} />
            </Points>

            {/* Connecting Energy Lines */}
            <lineSegments geometry={lineGeom}>
                <lineBasicMaterial color="#8b5cf6" transparent opacity={0.3} />
            </lineSegments>
        </group>
    )
}
