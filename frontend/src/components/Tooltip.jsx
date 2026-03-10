import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

export default function Tooltip({ children, content, position = "top" }) {
    const [isVisible, setIsVisible] = useState(false)

    const positionClasses = {
        top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
        bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
        left: "right-full top-1/2 -translate-y-1/2 mr-2",
        right: "left-full top-1/2 -translate-y-1/2 ml-2"
    }

    return (
        <span
            className="relative inline-flex items-center justify-center"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            <AnimatePresence>
                {isVisible && (
                    <motion.span
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className={`absolute z-50 w-64 p-3 rounded-xl border border-slate-700/80 bg-slate-900/95 shadow-xl backdrop-blur-md ${positionClasses[position]}`}
                    >
                        <span className="block text-xs text-slate-300 leading-relaxed text-center font-normal tracking-wide normal-case drop-shadow-none">
                            {content}
                        </span>
                    </motion.span>
                )}
            </AnimatePresence>
        </span>
    )
}
