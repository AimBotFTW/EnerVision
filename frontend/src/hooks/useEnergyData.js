import { useState, useEffect } from 'react'
import api from '../lib/api'

// Automatic unit conversion function for raw Wh data
export function handleEnergyScale(whValue) {
    if (!Number.isFinite(whValue)) return { val: 0, unit: "Wh" }
    if (whValue >= 1000000) {
        return { val: whValue / 1000000, unit: "MWh" }
    } else if (whValue >= 1000) {
        return { val: whValue / 1000, unit: "kWh" }
    }
    return { val: whValue, unit: "Wh" }
}

export function useEnergyData(buildingId) {
    const [data, setData] = useState({
        summary: [],
        anomalies: [],
        forecast: [],
        metrics: null
    })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let isMounted = true

        const fetchData = async () => {
            try {
                setLoading(true)
                setError(null)

                const [summaryRes, anomaliesRes, metricsRes] = await Promise.all([
                    api.get(`/summary`, { params: { building_id: buildingId } }),
                    api.get(`/anomalies`, { params: { building_id: buildingId } }),
                    api.get(`/metrics`, { params: { building_id: buildingId } }).catch(() => ({ data: null }))
                ])

                const summaryData = summaryRes.data || []
                const anomaliesData = anomaliesRes.data?.sample_anomalies || []
                let metricsData = metricsRes.data || null

                if (!isMounted) return

                setData({
                    summary: summaryData,
                    anomalies: anomaliesData,
                    forecast: [], // Forecast handled dynamically or mock
                    metrics: metricsData
                })

            } catch (err) {
                if (!isMounted) return
                console.error("Energy data fetch error:", err)
                setError(err.message || "Failed to fetch energy data")

                setData({
                    summary: [],
                    anomalies: [],
                    forecast: [],
                    metrics: null
                })
            } finally {
                if (isMounted) setLoading(false)
            }
        }

        fetchData()

        return () => {
            isMounted = false
        }
    }, [buildingId])

    return { ...data, loading, error }
}
