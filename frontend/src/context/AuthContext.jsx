import { createContext, useContext, useState, useEffect } from "react"
import { supabase } from "../lib/supabaseClient"

const AuthContext = createContext(null)

export const useAuth = () => {
    return useContext(AuthContext)
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Initial session fetch
        const initializeAuth = async () => {
            const { data: { session }, error } = await supabase.auth.getSession()
            if (error) console.error("Error fetching session:", error)
            setUser(session?.user ?? null)
            setLoading(false)
        }

        initializeAuth()

        // Persistent listener for login/logout events across tabs
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null)
                setLoading(false)
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    const signup = async (email, password) => {
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
            })
            if (error) throw error
            return { success: true, data }
        } catch (error) {
            return { success: false, error: error.message }
        }
    }

    const login = async (email, password) => {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            })
            if (error) throw error
            return { success: true, data }
        } catch (error) {
            return { success: false, error: error.message }
        }
    }

    const logout = async () => {
        const { error } = await supabase.auth.signOut()
        if (error) console.error("Error signing out:", error)
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    )
}
