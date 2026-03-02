const THEMES = {
  thunderstorm: { glass: "rgba(255,255,255,0.07)", border: "rgba(255,255,255,0.12)", text: "#fff",     subtext: "rgba(255,255,255,0.65)", divider: "rgba(255,255,255,0.1)",   tile: "rgba(255,255,255,0.06)" },
  drizzle:      { glass: "rgba(255,255,255,0.1)",  border: "rgba(255,255,255,0.18)", text: "#fff",     subtext: "rgba(255,255,255,0.7)",  divider: "rgba(255,255,255,0.12)",  tile: "rgba(255,255,255,0.08)" },
  rain:         { glass: "rgba(255,255,255,0.09)", border: "rgba(255,255,255,0.15)", text: "#fff",     subtext: "rgba(255,255,255,0.68)", divider: "rgba(255,255,255,0.1)",   tile: "rgba(255,255,255,0.07)" },
  snow:         { glass: "rgba(255,255,255,0.55)", border: "rgba(255,255,255,0.75)", text: "#1e3a5f",  subtext: "#3b6fa0",                divider: "rgba(30,64,175,0.1)",     tile: "rgba(30,64,175,0.06)"  },
  atmosphere:   { glass: "rgba(255,255,255,0.3)",  border: "rgba(255,255,255,0.45)", text: "#1e293b",  subtext: "#475569",                divider: "rgba(71,85,105,0.12)",    tile: "rgba(71,85,105,0.08)"  },
  clear_day:    { glass: "rgba(255,255,255,0.18)", border: "rgba(255,255,255,0.32)", text: "#fff",     subtext: "rgba(255,255,255,0.8)",  divider: "rgba(255,255,255,0.18)",  tile: "rgba(255,255,255,0.12)" },
  clear_night:  { glass: "rgba(255,255,255,0.07)", border: "rgba(255,255,255,0.1)",  text: "#fff",     subtext: "rgba(255,255,255,0.6)",  divider: "rgba(255,255,255,0.08)",  tile: "rgba(255,255,255,0.05)" },
  cloudy:       { glass: "rgba(255,255,255,0.18)", border: "rgba(255,255,255,0.28)", text: "#fff",     subtext: "rgba(255,255,255,0.72)", divider: "rgba(255,255,255,0.15)",  tile: "rgba(255,255,255,0.12)" },
};

function getTheme(code, icon) {
  const isNight = icon?.endsWith("n");
  if (code >= 200 && code < 300) return THEMES.thunderstorm;
  if (code >= 300 && code < 400) return THEMES.drizzle;
  if (code >= 500 && code < 600) return THEMES.rain;
  if (code >= 600 && code < 700) return THEMES.snow;
  if (code >= 700 && code < 800) return THEMES.atmosphere;
  if (code === 800) return isNight ? THEMES.clear_night : THEMES.clear_day;
  return THEMES.cloudy;
}

function Tile({ label, value, t }) {
  return (
    <div style={{
      background: t.tile,
      border: `1px solid ${t.border}`,
      borderRadius: "14px",
      padding: "10px 14px",
      backdropFilter: "blur(6px)",
    }}>
      <p style={{ color: t.subtext, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 3px" }}>
        {label}
      </p>
      <p style={{ color: t.text, fontSize: "14px", fontWeight: "600", margin: 0 }}>
        {value}
      </p>
    </div>
  );
}

export default function WeatherCard({ weather: w }) {
  const t = getTheme(w.condition_code, w.icon);
  const iconUrl = `https://openweathermap.org/img/wn/${w.icon}@4x.png`;
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });

  return (
    <div style={{
      background: t.glass,
      border: `1px solid ${t.border}`,
      backdropFilter: "blur(20px)",
      borderRadius: "28px",
      padding: "26px 22px",
      marginTop: "8px",
      boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
    }}>

      {/* City + Country + Date */}
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
          <h2 style={{ color: t.text, fontSize: "24px", fontWeight: "700", margin: 0 }}>
            {w.city}
          </h2>
          {w.country && (
            <span style={{ color: t.subtext, fontSize: "14px" }}>{w.country}</span>
          )}
        </div>
        <p style={{ color: t.subtext, fontSize: "12px", margin: "3px 0 0" }}>{today}</p>
      </div>

      {/* Divider */}
      <div style={{ height: "1px", background: t.divider, margin: "16px 0" }} />

      {/* Icon + Temp + Condition */}
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <img src={iconUrl} alt={w.condition}
          style={{ width: "96px", height: "96px", filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.25))" }} />
        <div>
          <p style={{ color: t.text, fontSize: "68px", fontWeight: "800", margin: 0, lineHeight: 1, letterSpacing: "-2px" }}>
            {w.temperature}
          </p>
          <p style={{ color: t.text, fontSize: "15px", fontWeight: "500", margin: "5px 0 0", textTransform: "capitalize" }}>
            {w.condition}
          </p>
          <p style={{ color: t.subtext, fontSize: "12px", margin: "3px 0 0" }}>
            Feels like {w.feels_like} &nbsp;·&nbsp; {w.temp_min} / {w.temp_max}
          </p>
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: "1px", background: t.divider, margin: "16px 0" }} />

      {/* Detail Tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
        <Tile label="💧 Humidity"   value={w.humidity}   t={t} />
        <Tile label="💨 Wind"        value={w.wind_speed} t={t} />
        <Tile label="👁 Visibility"  value={w.visibility} t={t} />
        <Tile label="🔵 Pressure"    value={w.pressure}   t={t} />
        <Tile label="🌅 Sunrise"     value={w.sunrise}    t={t} />
        <Tile label="🌇 Sunset"      value={w.sunset}     t={t} />
      </div>

    </div>
  );
}
