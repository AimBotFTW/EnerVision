import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth()
    const location = useLocation()

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#020015]">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-500"></div>
            </div>
        )
    }

    if (!user) {
        // Redirect to login if user is not authenticated
        // Save the location they were trying to go to
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    return children
}
