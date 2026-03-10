import React from "react";

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI.
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        // You can also log the error to an error reporting service
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            // You can render any custom fallback UI
            return (
                <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6 text-center">
                    <div className="max-w-md bg-slate-900 border border-red-500/30 rounded-2xl p-8 shadow-[0_0_30px_rgba(239,68,68,0.15)] backdrop-blur-xl">
                        <h2 className="text-2xl font-bold text-red-400 mb-4 flex items-center justify-center gap-3">
                            <span className="text-3xl">⚠️</span> System Error
                        </h2>
                        <p className="text-slate-300 text-lg">
                            EnerVision AI temporarily encountered an issue while analyzing telemetry.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-8 px-6 py-3 bg-red-500/10 text-red-300 font-semibold rounded-xl border border-red-500/50 hover:bg-red-500/20 transition-all hover:scale-[1.02]"
                        >
                            Restart Simulation
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
