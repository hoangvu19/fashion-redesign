import { useEffect, useMemo, useState } from 'react';
import { CloudRain, CalendarDays, LoaderCircle, MapPin, Search, Sparkles, Sun, ThermometerSun, Wind } from 'lucide-react';
import { fetchWeatherByCity, fetchWeatherByCoords, type WeatherResponse } from '../lib/weatherApi';
import { saveWeatherForecast, saveWeatherSnapshot, type WeatherForecastDay } from '../lib/weatherStore';

function iconUrl(icon: string) {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

export function WeatherPage() {
  const [city, setCity] = useState('Đà Nẵng');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [forecast, setForecast] = useState<WeatherForecastDay[]>([]);

  const weatherSummary = useMemo(() => {
    if (!weather) return null;
    const main = weather.weather[0]?.description ?? 'trời đẹp';
    const temp = Math.round(weather.main.temp);
    return `${weather.name}, ${temp}°C • ${main}`;
  }, [weather]);

  async function fetchWeather(query: string) {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherByCity(query);
      setWeather(data.weather);
      setForecast(data.forecast);
      saveWeatherSnapshot({
        city: data.weather.name,
        country: data.weather.sys.country,
        temp: data.weather.main.temp,
        feelsLike: data.weather.main.feels_like,
        humidity: data.weather.main.humidity,
        condition: data.weather.weather[0]?.description ?? 'trời đẹp',
        icon: data.weather.weather[0]?.icon ?? '01d',
        updatedAt: Date.now(),
      });
      saveWeatherForecast(data.forecast);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu thời tiết');
    } finally {
      setLoading(false);
    }
  }

  async function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError('Trình duyệt không hỗ trợ định vị');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const data = await fetchWeatherByCoords(latitude, longitude);
          setWeather(data.weather);
          setForecast(data.forecast);
          setCity(data.weather.name);
          saveWeatherSnapshot({
            city: data.weather.name,
            country: data.weather.sys.country,
            temp: data.weather.main.temp,
            feelsLike: data.weather.main.feels_like,
            humidity: data.weather.main.humidity,
            condition: data.weather.weather[0]?.description ?? 'trời đẹp',
            icon: data.weather.weather[0]?.icon ?? '01d',
            updatedAt: Date.now(),
          });
          saveWeatherForecast(data.forecast);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Không lấy được thời tiết');
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError('Không thể lấy vị trí hiện tại');
        setLoading(false);
      },
    );
  }

  useEffect(() => {
    void fetchWeather(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="page content-section weather-page">
      <div className="weather-hero">
        <div>
          <span className="pill weather-pill">
            <CloudRain size={14} /> Weather Smart Banner
          </span>
          <h2>Thời tiết theo thời gian thực</h2>
          <p>
            Gợi ý mặc gì theo nắng, mưa, nóng, lạnh. Từ dữ liệu thời tiết, trang chủ có thể đổi banner và ưu tiên sản phẩm phù hợp.
          </p>
        </div>

        <div className="weather-search">
          <label>
            <span>Thành phố / Khu vực</span>
            <div className="weather-search-row">
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ví dụ: Hà Nội" />
              <button className="primary-button" onClick={() => void fetchWeather(city)}>
                <Search size={16} /> Tìm
              </button>
            </div>
          </label>

          <div className="weather-actions">
            <button className="secondary-button" onClick={() => void useCurrentLocation()}>
              <MapPin size={16} /> Dùng vị trí hiện tại
            </button>
          </div>
        </div>
      </div>

      {error && <div className="weather-alert">{error}</div>}

      {loading && (
        <div className="weather-loading">
          <LoaderCircle size={18} className="spin" /> Đang tải dữ liệu thời tiết...
        </div>
      )}

      {weather && (
        <div className="weather-layout">
          <article className="weather-card weather-current">
            <div className="weather-current-top">
              <div>
                <p className="weather-label">Điều kiện hiện tại</p>
                <h3>{weather.name}, {weather.sys.country}</h3>
                <p className="weather-description">{weather.weather[0]?.description}</p>
              </div>
              <img src={iconUrl(weather.weather[0]?.icon ?? '01d')} alt={weather.weather[0]?.description ?? 'weather icon'} />
            </div>

            <div className="weather-temp-row">
              <div className="weather-temp">
                <ThermometerSun size={18} /> {Math.round(weather.main.temp)}°C
              </div>
              <div className="weather-chip">Cảm giác như {Math.round(weather.main.feels_like)}°C</div>
            </div>

            <div className="weather-stats">
              <div><Wind size={16} /> <strong>{weather.wind.speed} m/s</strong><span>Gió</span></div>
              <div><Sun size={16} /> <strong>{weather.main.humidity}%</strong><span>Độ ẩm</span></div>
              <div><Sparkles size={16} /> <strong>{Math.round(weather.main.temp_min)}°C</strong><span>Thấp nhất</span></div>
              <div><CloudRain size={16} /> <strong>{Math.round(weather.main.temp_max)}°C</strong><span>Cao nhất</span></div>
            </div>
          </article>

          <aside className="weather-card weather-recommendation">
            <p className="weather-label">Gợi ý AI theo thời tiết</p>
            <ul>
              {Math.round(weather.main.temp) >= 32 && <li>Trời nóng: ưu tiên đồ thoáng, AIRism, UV, vải mát.</li>}
              {Math.round(weather.main.temp) < 20 && <li>Trời lạnh: ưu tiên hoodie, áo khoác, layering.</li>}
              {weather.weather[0]?.description.includes('mưa') && <li>Mưa: thêm áo khoác chống nước, ô dù và giày dễ vệ sinh.</li>}
              {!weather.weather[0]?.description.includes('mưa') && weather.main.humidity >= 80 && <li>Ẩm cao: chọn chất liệu nhanh khô, ít bám mồ hôi.</li>}
            </ul>

            <div className="weather-banner">
              {weatherSummary}
            </div>
          </aside>
        </div>
      )}

      {forecast.length > 0 && (
        <section className="weather-card weather-forecast">
          <p className="weather-label">
            <CalendarDays size={14} /> Forecast 5 ngày
          </p>

          <div className="forecast-grid">
            {forecast.map((day) => (
              <article key={day.date} className="forecast-card">
                <strong>{new Date(day.date).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })}</strong>
                <img src={iconUrl(day.icon)} alt={day.condition} />
                <span>{Math.round(day.temp)}°C</span>
                <p>{day.condition}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}

export default WeatherPage;
