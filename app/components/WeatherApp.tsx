'use client'

import { useState } from 'react'
import Image from 'next/image'

interface WeatherData {
  name: string
  main: { temp: number; feels_like: number; humidity: number }
  weather: Array<{ description: string; icon: string; main: string }>
  sys: { country: string }
}

export default function WeatherApp() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchWeather = async () => {
    if (!city.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${process.env.NEXT_PUBLIC_WEATHER_API_KEY}&units=metric`
      )
      if (!res.ok) {
        if (res.status === 404) throw new Error('Stadt nicht gefunden')
        throw new Error('Fehler beim Abrufen der Wetterdaten')
      }
      const data: WeatherData = await res.json()
      setWeather(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten')
      setWeather(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-sky-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-8">
          Wetter App
        </h1>

        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchWeather()}
            placeholder="Stadt eingeben..."
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-sm"
          />
          <button
            onClick={fetchWeather}
            disabled={loading}
            className="px-5 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-xl font-medium transition-colors shadow-sm cursor-pointer"
          >
            {loading ? '...' : 'Suchen'}
          </button>
        </div>

        {error && (
          <p className="text-red-500 text-center mb-4">{error}</p>
        )}

        {weather && (
          <div className="bg-white dark:bg-gray-700 rounded-2xl shadow-lg p-6 text-center">
            <p className="text-gray-400 text-sm mb-1">{weather.sys.country}</p>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
              {weather.name}
            </h2>
            <Image
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
              width={80}
              height={80}
              className="mx-auto"
            />
            <p className="text-5xl font-bold text-gray-800 dark:text-white mt-2">
              {Math.round(weather.main.temp)}°C
            </p>
            <p className="text-gray-500 dark:text-gray-300 capitalize mt-2 text-lg">
              {weather.weather[0].description}
            </p>
            <div className="flex justify-center gap-6 mt-4 text-sm text-gray-400">
              <span>Gefühlt: {Math.round(weather.main.feels_like)}°C</span>
              <span>Feuchtigkeit: {weather.main.humidity}%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
