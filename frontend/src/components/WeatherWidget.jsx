import { useEffect, useState } from "react";
import { weatherApi } from "../services/api";

export default function WeatherWidget({ location }) {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!location) return;
    setLoading(true);
    setError("");
    weatherApi
      .get(location)
      .then((data) => setWeather(data))
      .catch((err) => setError(err.response?.data?.error || "Weather information is currently unavailable."))
      .finally(() => setLoading(false));
  }, [location]);

  if (loading) return <div className="weather-card weather-loading">Loading weather information...</div>;
  if (error) return <div className="weather-card weather-error">⚠️ {error}</div>;
  if (!weather) return null;

  return (
    <div className="weather-card">
      <h3>Weather in {weather.location?.split(",")[0]}</h3>
      <div className="weather-stats">
        <div>🌡️ <strong>{weather.temperatureC}°C</strong></div>
        <div>☁️ {weather.condition}</div>
        <div>💧 {weather.humidity}% humidity</div>
        <div>💨 {weather.windSpeedKph} km/h wind</div>
      </div>
      <ul className="weather-advice">
        {weather.advice.map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ul>
    </div>
  );
}
