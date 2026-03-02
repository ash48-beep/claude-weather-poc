import { useState } from "react";
import WeatherCard from "./components/WeatherCard";

function getPageStyle(code, icon) {
  if (!code) return { background: "linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)" };
  const isNight = icon?.endsWith("n");
  if (code >= 200 && code < 300)
    return { background: "linear-gradient(160deg, #0f0c29 0%, #302b63 60%, #24243e 100%)" };
  if (code >= 300 && code < 400)
    return { background: "linear-gradient(160deg, #2c3e50 0%, #4a7fb5 100%)" };
  if (code >= 500 && code < 600)
    return { background: "linear-gradient(160deg, #1e3a5f 0%, #2874a6 60%, #1a5276 100%)" };
  if (code >= 600 && code < 700)
    return { background: "linear-gradient(160deg, #e8f4f8 0%, #d6eaf8 60%, #aed6f1 100%)" };
  if (code >= 700 && code < 800)
    return { background: "linear-gradient(160deg, #8e9eab 0%, #c8d6de 100%)" };
  if (code === 800) {
    if (isNight)
      return { background: "linear-gradient(160deg, #0f2027 0%, #203a43 60%, #2c5364 100%)" };
    return { background: "linear-gradient(170deg, #1565c0 0%, #42a5f5 55%, #90caf9 100%)" };
  }
  return { background: "linear-gradient(160deg, #4b6584 0%, #778ca3 60%, #a5b1c2 100%)" };
}

function isDarkBg(code, icon) {
  if (!code) return false;
  if (code >= 600 && code < 700) return false;
  if (code >= 700 && code < 800) return false;
  return true;
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeather = async () => {
    const trimmed = city.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setWeather(null);
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/weather?city=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (!res.ok) setError(data.detail || "Something went wrong.");
      else setWeather(data);
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") fetchWeather(); };

  const pageStyle = getPageStyle(weather?.condition_code, weather?.icon);
  const dark = isDarkBg(weather?.condition_code, weather?.icon);

  return (
    <div
      style={{ ...pageStyle, minHeight: "100vh", transition: "background 1.2s ease" }}
      className="px-4 py-10"
    >
      <div className="max-w-sm mx-auto">
        <h1
          className="text-4xl font-bold text-center mb-8 tracking-tight"
          style={{ color: dark ? "rgba(255,255,255,0.95)" : "#1e3a5f" }}
        >
          Weather
        </h1>

        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search city..."
            className="flex-1 px-5 py-3 rounded-2xl text-gray-800 text-base focus:outline-none"
            style={{
              background: "rgba(255,255,255,0.88)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.6)",
              boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
            }}
          />
          <button
            onClick={fetchWeather}
            disabled={loading}
            className="px-6 py-3 rounded-2xl font-semibold text-white disabled:opacity-50 transition-all active:scale-95"
            style={{
              background: dark ? "rgba(255,255,255,0.2)" : "rgba(21,101,192,0.85)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.3)",
            }}
          >
            {loading ? "..." : "Search"}
          </button>
        </div>

        {loading && (
          <p className="text-center animate-pulse text-sm"
            style={{ color: dark ? "rgba(255,255,255,0.6)" : "#1565c0" }}>
            Fetching weather...
          </p>
        )}

        {error && (
          <div className="rounded-2xl px-5 py-4 text-center text-sm font-medium"
            style={{ background: "rgba(254,226,226,0.9)", color: "#b91c1c" }}>
            {error}
          </div>
        )}

        {weather && <WeatherCard weather={weather} />}
      </div>
    </div>
  );
}
