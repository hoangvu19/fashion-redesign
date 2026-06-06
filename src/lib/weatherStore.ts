export type WeatherSnapshot = {
  city: string;
  country: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  condition: string;
  icon: string;
  updatedAt: number;
};

export type WeatherForecastDay = {
  date: string;
  temp: number;
  condition: string;
  icon: string;
};

export type WeatherBundle = {
  snapshot: WeatherSnapshot;
  forecast: WeatherForecastDay[];
};

const STORAGE_KEY = 'weather:snapshot:v1';
const FORECAST_KEY = 'weather:forecast:v1';

export function saveWeatherSnapshot(snapshot: WeatherSnapshot) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore storage errors in demo mode
  }
}

export function loadWeatherSnapshot(): WeatherSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WeatherSnapshot) : null;
  } catch {
    return null;
  }
}

export function saveWeatherForecast(forecast: WeatherForecastDay[]) {
  try {
    localStorage.setItem(FORECAST_KEY, JSON.stringify(forecast));
  } catch {
    // ignore storage errors in demo mode
  }
}

export function loadWeatherForecast(): WeatherForecastDay[] {
  try {
    const raw = localStorage.getItem(FORECAST_KEY);
    return raw ? (JSON.parse(raw) as WeatherForecastDay[]) : [];
  } catch {
    return [];
  }
}
