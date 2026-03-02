import os
import re
import requests
from pathlib import Path
from datetime import datetime, timezone
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

_env_path = Path(__file__).resolve().parent.parent / ".env"
for _enc in ("utf-8-sig", "utf-8", "utf-16"):
    try:
        load_dotenv(dotenv_path=_env_path, encoding=_enc, override=True)
        break
    except Exception:
        continue

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather"


def get_api_key():
    raw = os.getenv("OPENWEATHER_API_KEY", "")
    # Strip everything except alphanumeric — catches BOM, zero-width spaces, \r\n etc.
    return re.sub(r"[^a-zA-Z0-9]", "", raw)


@app.get("/debug-key")
def debug_key():
    key = get_api_key()
    return {
        "length": len(key),
        "first6": key[:6],
        "last4": key[-4:],
        "is_32_chars": len(key) == 32,
    }


def fmt_time(ts, tz_offset):
    return datetime.fromtimestamp(ts + tz_offset, tz=timezone.utc).strftime("%H:%M")


@app.get("/weather")
def get_weather(city: str = Query(None)):
    if not city or not city.strip():
        raise HTTPException(status_code=400, detail="City parameter is required")

    api_key = get_api_key()
    if not api_key:
        raise HTTPException(status_code=500, detail="OPENWEATHER_API_KEY is not set in .env")

    try:
        response = requests.get(
            WEATHER_URL,
            params={"q": city.strip(), "appid": api_key, "units": "metric"},
            timeout=5,
        )
    except requests.exceptions.Timeout:
        raise HTTPException(status_code=500, detail="Weather API request timed out")
    except requests.exceptions.RequestException:
        raise HTTPException(status_code=500, detail="Failed to reach weather API")

    if response.status_code == 404:
        raise HTTPException(status_code=404, detail="City not found")
    if response.status_code == 401:
        raise HTTPException(status_code=500, detail="Invalid API key")
    if response.status_code != 200:
        raise HTTPException(status_code=500, detail=f"Weather API error ({response.status_code})")

    d = response.json()
    main   = d["main"]
    wind   = d.get("wind", {})
    sys    = d.get("sys", {})
    tz     = d.get("timezone", 0)

    return {
        "city":        d["name"],
        "country":     sys.get("country", ""),
        "temperature": f"{main['temp']}°C",
        "feels_like":  f"{main['feels_like']}°C",
        "temp_min":    f"{main['temp_min']}°C",
        "temp_max":    f"{main['temp_max']}°C",
        "condition":   d["weather"][0]["description"].capitalize(),
        "humidity":    f"{main['humidity']}%",
        "wind_speed":  f"{wind.get('speed', 0)} m/s",
        "visibility":  f"{round(d.get('visibility', 0) / 1000, 1)} km",
        "pressure":    f"{main['pressure']} hPa",
        "sunrise":     fmt_time(sys["sunrise"], tz) if sys.get("sunrise") else "N/A",
        "sunset":      fmt_time(sys["sunset"],  tz) if sys.get("sunset")  else "N/A",
        # Used by frontend for theming only
        "condition_code": d["weather"][0]["id"],
        "icon":           d["weather"][0]["icon"],
    }
