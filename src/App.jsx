
import { useEffect, useState } from 'react'
import {
  CloudSun, Sun, Cloud, CloudRain, CloudSnow, Wind,
  Droplets, Gauge, Eye, MapPin, Search, Moon,
  SunMedium, Home, Settings, Thermometer, Sunrise,
  Sunset, CloudLightning, Menu, X, RefreshCw, CalendarDays
} from 'lucide-react'

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY

function getWeatherIcon(condition) {
  const type = condition?.toLowerCase() || ''

  if (type.includes('rain') || type.includes('drizzle')) return CloudRain
  if (type.includes('snow')) return CloudSnow
  if (type.includes('thunder')) return CloudLightning
  if (type.includes('cloud')) return Cloud
  if (type.includes('clear')) return Sun

  return CloudSun
}

function App() {
  const [city, setCity] = useState('Mumbai')
  const [search, setSearch] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dark, setDark] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [unit, setUnit] = useState('C')

  const fetchWeather = async (cityName) => {
    if (!API_KEY) {
      setError('API key missing. Please add your OpenWeather API key in the .env file.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const [weatherResponse, forecastResponse] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`)
      ])

      const weatherData = await weatherResponse.json()
      const forecastData = await forecastResponse.json()

      if (!weatherResponse.ok) {
        throw new Error(weatherData.message || 'City not found.')
      }

      if (!forecastResponse.ok) {
        throw new Error(forecastData.message || 'Could not load forecast.')
      }

      setWeather(weatherData)

      const dailyForecast = forecastData.list.filter(item =>
        item.dt_txt.includes('12:00:00')
      )

      setForecast(dailyForecast.slice(0, 5))
      setCity(weatherData.name)
      setSearch('')
    } catch (err) {
      setError(err.message === 'city not found'
        ? 'City not found. Please check the spelling.'
        : err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWeather('Mumbai')
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) fetchWeather(search.trim())
  }

  const convertTemperature = (celsius) => {
    return unit === 'F'
      ? Math.round((celsius * 9) / 5 + 32)
      : Math.round(celsius)
  }

  const WeatherIcon = weather
    ? getWeatherIcon(weather.weather[0].main)
    : CloudSun

  const formatDay = (date) =>
    new Date(date).toLocaleDateString('en-US', { weekday: 'short' })

  const background = dark
    ? 'bg-slate-950 text-white'
    : 'bg-[#f4f3fb] text-slate-800'

  const cardBackground = dark
    ? 'bg-slate-900 border-slate-800'
    : 'bg-white border-white'

  return (
    <div className={`min-h-screen ${background} transition-colors duration-300`}>
      <div className="mx-auto flex min-h-screen max-w-[1600px]">

        {/* SIDEBAR */}
        <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r p-6 transition-transform duration-300 lg:static lg:translate-x-0 ${dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>

          <div className="mb-12 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 p-3 text-white">
                <CloudSun size={27} />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight">Atmosphere</h1>
                <p className="text-xs text-slate-400">Explore the Skies</p>
              </div>
            </div>

            <button
              onClick={() => setMenuOpen(false)}
              className="lg:hidden"
              aria-label="Close menu"
            >
              <X size={22} />
            </button>
          </div>

          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
            MENU
          </p>

          <nav className="space-y-3">

            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' })
                setMenuOpen(false)
              }}
              className="flex w-full items-center gap-4 rounded-2xl bg-violet-600 px-4 py-4 text-left font-semibold text-white shadow-lg shadow-violet-200/50"
            >
              <Home size={20} />
              Dashboard
            </button>

            <button
              onClick={() => {
                document.getElementById('forecast')?.scrollIntoView({ behavior: 'smooth' })
                setMenuOpen(false)
              }}
              className="flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left font-medium text-slate-400 transition hover:bg-violet-50 hover:text-violet-600"
            >
              <CalendarDays size={20} />
              Calendar
            </button>

            <button
              onClick={() => {
                setDark(!dark)
                setMenuOpen(false)
              }}
              className="flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left font-medium text-slate-400 transition hover:bg-violet-50 hover:text-violet-600"
            >
              <Settings size={20} />
              Settings
            </button>

          </nav>

          <div className="mt-auto rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-700 p-5 text-white">
            <Sun size={32} className="mb-4" />
            <h3 className="font-bold">Weather Updates</h3>
            <p className="mt-2 text-sm text-violet-100">
              Stay updated with real-time weather conditions wherever you go.
            </p>
          </div>
        </aside>

        {/* MOBILE OVERLAY */}
        {menuOpen && (
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">

          {/* HEADER */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuOpen(true)}
                className={`rounded-xl p-3 shadow-sm lg:hidden ${cardBackground}`}
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>

              <div>
                <h2 className="text-2xl font-black sm:text-3xl">
                  Good Morning! ☀️
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Here's your weather update for today
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setDark(!dark)}
                className={`rounded-2xl p-3 shadow-sm ${dark ? 'bg-slate-800 text-yellow-300' : 'bg-white text-violet-600'}`}
                aria-label="Toggle theme"
              >
                {dark ? <SunMedium size={21} /> : <Moon size={21} />}
              </button>

              <button
                onClick={() => fetchWeather(city)}
                className={`rounded-2xl p-3 shadow-sm ${dark ? 'bg-slate-800' : 'bg-white'}`}
                aria-label="Refresh weather"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </header>

          {/* SEARCH */}
          <form
            onSubmit={handleSearch}
            className={`mb-8 flex items-center gap-3 rounded-2xl border p-2 shadow-sm ${cardBackground}`}
          >
            <Search className="ml-3 text-violet-500" size={22} />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for a city..."
              className="min-w-0 flex-1 bg-transparent px-2 py-3 outline-none placeholder:text-slate-400"
            />

            <button
              type="submit"
              disabled={loading || !search.trim()}
              className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
            >
              Search
            </button>
          </form>

          {/* ERROR */}
          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl bg-violet-100 p-4 text-violet-700">
              <RefreshCw className="animate-spin" size={20} />
              Loading weather information...
            </div>
          )}

          {weather && !loading && (
            <>
              {/* CURRENT WEATHER */}
              <section className="relative mb-8 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#7774e8] via-[#7775d8] to-[#514fb5] p-6 text-white shadow-xl shadow-violet-200 sm:p-10">

                <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
                <div className="absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-indigo-300/20 blur-2xl" />

                <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">

                  <div>
                    <div className="mb-5 flex items-center gap-2 text-violet-100">
                      <MapPin size={18} />
                      <span className="font-medium">
                        {weather.name}, {weather.sys.country}
                      </span>
                    </div>

                    <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-violet-100">
                      CURRENT WEATHER
                    </p>

                    <div className="flex items-start">
                      <span className="text-7xl font-black tracking-tighter sm:text-8xl">
                        {convertTemperature(weather.main.temp)}°
                      </span>

                      <div className="mt-4 flex gap-1 text-sm">
                        <button
                          onClick={() => setUnit('C')}
                          className={`rounded-lg px-2 py-1 ${unit === 'C' ? 'bg-white text-violet-700' : 'text-white'}`}
                        >
                          C
                        </button>
                        <button
                          onClick={() => setUnit('F')}
                          className={`rounded-lg px-2 py-1 ${unit === 'F' ? 'bg-white text-violet-700' : 'text-white'}`}
                        >
                          F
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 text-2xl font-bold capitalize">
                      {weather.weather[0].description}
                    </h3>

                    <p className="mt-2 text-sm text-violet-100">
                      Feels like {convertTemperature(weather.main.feels_like)}°{unit}
                      {' · '}High {convertTemperature(weather.main.temp_max)}°{unit}
                      {' · '}Low {convertTemperature(weather.main.temp_min)}°{unit}
                    </p>
                  </div>

                  <div className="flex flex-col items-center">
                    <WeatherIcon
                      size={130}
                      strokeWidth={1.1}
                      className="drop-shadow-lg"
                    />
                    <p className="mt-2 text-sm font-medium text-violet-100">
                      Live Weather
                    </p>
                  </div>
                </div>

                <div className="relative z-10 mt-10 grid grid-cols-2 gap-4 border-t border-white/20 pt-6 md:grid-cols-4">

                  <div>
                    <Sunrise size={23} className="mb-2 text-yellow-200" />
                    <p className="text-xs text-violet-100">Sunrise</p>
                    <p className="mt-1 font-bold">
                      {new Date(weather.sys.sunrise * 1000).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>

                  <div>
                    <Sunset size={23} className="mb-2 text-orange-200" />
                    <p className="text-xs text-violet-100">Sunset</p>
                    <p className="mt-1 font-bold">
                      {new Date(weather.sys.sunset * 1000).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>

                  <div>
                    <Wind size={23} className="mb-2 text-cyan-200" />
                    <p className="text-xs text-violet-100">Wind Speed</p>
                    <p className="mt-1 font-bold">{weather.wind.speed} m/s</p>
                  </div>

                  <div>
                    <Droplets size={23} className="mb-2 text-cyan-200" />
                    <p className="text-xs text-violet-100">Humidity</p>
                    <p className="mt-1 font-bold">{weather.main.humidity}%</p>
                  </div>
                </div>
              </section>

              {/* HIGHLIGHTS */}
              <section className="mb-8">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-black">Today's Highlights</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Important weather information
                    </p>
                  </div>

                  <span className="rounded-full bg-violet-100 px-3 py-2 text-xs font-bold text-violet-700">
                    LIVE DATA
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

                  <HighlightCard icon={Droplets} title="Humidity" value={`${weather.main.humidity}%`} description="Air moisture" dark={dark} />

                  <HighlightCard icon={Wind} title="Wind Speed" value={`${weather.wind.speed} m/s`} description="Current wind" dark={dark} />

                  <HighlightCard icon={Gauge} title="Pressure" value={`${weather.main.pressure} hPa`} description="Atmospheric pressure" dark={dark} />

                  <HighlightCard icon={Eye} title="Visibility" value={`${(weather.visibility / 1000).toFixed(1)} km`} description="Viewing distance" dark={dark} />

                  <HighlightCard icon={Thermometer} title="Feels Like" value={`${convertTemperature(weather.main.feels_like)}°${unit}`} description="Perceived temperature" dark={dark} />

                  <HighlightCard icon={Cloud} title="Cloudiness" value={`${weather.clouds.all}%`} description="Cloud coverage" dark={dark} />

                  <HighlightCard icon={Sun} title="Maximum" value={`${convertTemperature(weather.main.temp_max)}°${unit}`} description="Today's maximum" dark={dark} />

                  <HighlightCard icon={SunMedium} title="Minimum" value={`${convertTemperature(weather.main.temp_min)}°${unit}`} description="Today's minimum" dark={dark} />

                </div>
              </section>

              {/* FORECAST */}
              <section
                id="forecast"
                className={`scroll-mt-6 rounded-[28px] border p-6 shadow-sm ${cardBackground}`}
              >
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-black">5-Day Forecast</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Weather for the upcoming days
                    </p>
                  </div>

                  <CalendarDays className="text-violet-500" size={30} />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {forecast.map((day, index) => {
                    const ForecastIcon = getWeatherIcon(day.weather[0].main)

                    return (
                      <div
                        key={day.dt}
                        className={`rounded-2xl p-4 text-center transition hover:-translate-y-1 ${dark ? 'bg-slate-800' : 'bg-[#f6f5fc]'}`}
                      >
                        <p className="font-bold">
                          {index === 0 ? 'Today' : formatDay(day.dt_txt)}
                        </p>

                        <ForecastIcon
                          size={38}
                          className="mx-auto my-4 text-violet-500"
                        />

                        <p className="text-xl font-black">
                          {convertTemperature(day.main.temp)}°
                        </p>

                        <p className="mt-2 text-xs capitalize text-slate-400">
                          {day.weather[0].description}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </section>
            </>
          )}

          <footer className="py-8 text-center text-xs text-slate-400">
            © 2026 Atmosphere · Powered by OpenWeather
          </footer>

        </main>
      </div>
    </div>
  )
}

function HighlightCard({ icon: Icon, title, value, description, dark }) {
  return (
    <div className={`rounded-[24px] border p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${dark ? 'border-slate-800 bg-slate-900' : 'border-white bg-white'}`}>
      <div className="mb-5 flex items-center justify-between">
        <div className="rounded-2xl bg-violet-100 p-3 text-violet-600">
          <Icon size={22} />
        </div>
      </div>

      <p className="text-sm font-medium text-slate-400">{title}</p>
      <h4 className="mt-2 text-2xl font-black">{value}</h4>
      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  )
}

export default App
