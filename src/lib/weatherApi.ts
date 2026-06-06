import type { WeatherForecastDay } from './weatherStore';

type WeatherResponse = {
  name: string;
  main: { temp: number; feels_like: number; humidity: number; temp_min: number; temp_max: number };
  weather: Array<{ description: string; icon: string }>;
  wind: { speed: number };
  sys: { country: string };
};

type ForecastResponse = {
  list: Array<{
    dt_txt: string;
    main: { temp: number };
    weather: Array<{ description: string; icon: string }>;
  }>;
};

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY as string | undefined;
const API_BASE = (import.meta.env.VITE_WEATHER_API_BASE as string | undefined) ?? 'https://api.openweathermap.org/data/2.5';

function assertApiKey() {
  if (!API_KEY) {
    throw new Error('Thiếu VITE_WEATHER_API_KEY trong file .env');
  }
}

function buildWeatherUrl(query: string) {
  assertApiKey();
  return `${API_BASE}/weather?q=${encodeURIComponent(query)}&appid=${API_KEY}&units=metric&lang=vi`;
}

function buildWeatherCoordsUrl(lat: number, lon: number) {
  assertApiKey();
  return `${API_BASE}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=vi`;
}

function buildForecastUrl(query: string) {
  assertApiKey();
  return `${API_BASE}/forecast?q=${encodeURIComponent(query)}&appid=${API_KEY}&units=metric&lang=vi`;
}

function buildForecastCoordsUrl(lat: number, lon: number) {
  assertApiKey();
  return `${API_BASE}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=vi`;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Không thể tải dữ liệu thời tiết');
  }
  return (await res.json()) as T;
}

function aggregateForecast(list: ForecastResponse['list']): WeatherForecastDay[] {
  const grouped = new Map<string, { temps: number[]; descriptions: string[]; icon: string }>();

  list.forEach((item) => {
    const date = item.dt_txt.slice(0, 10);
    const current = grouped.get(date) ?? { temps: [], descriptions: [], icon: item.weather[0]?.icon ?? '01d' };
    current.temps.push(item.main.temp);
    if (item.weather[0]?.description) current.descriptions.push(item.weather[0].description);
    if (!current.icon && item.weather[0]?.icon) current.icon = item.weather[0].icon;
    grouped.set(date, current);
  });

  return Array.from(grouped.entries())
    .slice(0, 5)
    .map(([date, value]) => ({
      date,
      temp: Math.round(value.temps.reduce((sum, temp) => sum + temp, 0) / value.temps.length),
      condition: value.descriptions[0] ?? 'trời đẹp',
      icon: value.icon,
    }));
}

export async function fetchWeatherByCity(city: string) {
  const weather = await fetchJson<WeatherResponse>(buildWeatherUrl(city));
  const forecastResponse = await fetchJson<ForecastResponse>(buildForecastUrl(city));

  return {
    weather,
    forecast: aggregateForecast(forecastResponse.list),
  };
}

export async function fetchWeatherByCoords(lat: number, lon: number) {
  const weather = await fetchJson<WeatherResponse>(buildWeatherCoordsUrl(lat, lon));
  const forecastResponse = await fetchJson<ForecastResponse>(buildForecastCoordsUrl(lat, lon));

  return {
    weather,
    forecast: aggregateForecast(forecastResponse.list),
  };
}

// Try to resolve user's approximate location by IP when GPS is unavailable.
export async function fetchIpLocation() {
  try {
    const res = await fetch('https://ipapi.co/json/');
    if (!res.ok) throw new Error('IP lookup failed');
    const j = await res.json();
    // ipapi returns latitude/longitude as strings
    return {
      latitude: Number(j.latitude) || Number(j.lat) || 0,
      longitude: Number(j.longitude) || Number(j.lon) || 0,
      city: j.city || j.region || '',
      country: j.country_name || j.country || '',
    };
  } catch (e) {
    return null;
  }
}

export function isSevereWeather(weather: WeatherResponse) {
  const desc = (weather.weather?.[0]?.description ?? '').toLowerCase();
  const humidity = weather.main?.humidity ?? 0;
  const wind = weather.wind?.speed ?? 0;

  if (desc.includes('thunder') || desc.includes('storm') || desc.includes('bão') || desc.includes('giông')) return true;
  if (desc.includes('heavy') || desc.includes('mưa to') || humidity >= 92) return true;
  if (wind >= 15) return true;
  return false;
}

export type { WeatherResponse };
