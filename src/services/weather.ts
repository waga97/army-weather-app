import { MaterialCommunityIcons } from "@expo/vector-icons";
import { City, HourlyPoint, WeatherSnapshot } from "../types";

export type WeatherIconName = keyof typeof MaterialCommunityIcons.glyphMap;

export type WeatherDisplay = {
  label: string;
  icon: WeatherIconName;
};

type OpenMeteoResponse = {
  current_weather: {
    temperature: number;
    windspeed: number;
    winddirection: number;
    weathercode: number;
    time: string;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weathercode: number[];
    relativehumidity_2m: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
};

const WEATHER_CODE_MAP: Record<number, WeatherDisplay> = {
  0: { label: "Clear", icon: "weather-sunny" },
  1: { label: "Mostly Clear", icon: "weather-sunny" },
  2: { label: "Partly Cloudy", icon: "weather-partly-cloudy" },
  3: { label: "Overcast", icon: "weather-cloudy" },
  45: { label: "Fog", icon: "weather-fog" },
  48: { label: "Rime Fog", icon: "weather-fog" },
  51: { label: "Light Drizzle", icon: "weather-rainy" },
  53: { label: "Drizzle", icon: "weather-rainy" },
  55: { label: "Heavy Drizzle", icon: "weather-pouring" },
  56: { label: "Freezing Drizzle", icon: "weather-rainy" },
  57: { label: "Heavy Freezing Drizzle", icon: "weather-pouring" },
  61: { label: "Light Rain", icon: "weather-rainy" },
  63: { label: "Rain", icon: "weather-pouring" },
  65: { label: "Heavy Rain", icon: "weather-pouring" },
  66: { label: "Freezing Rain", icon: "weather-snowy-rainy" },
  67: { label: "Heavy Freezing Rain", icon: "weather-snowy-rainy" },
  71: { label: "Light Snow", icon: "weather-snowy" },
  73: { label: "Snow", icon: "weather-snowy" },
  75: { label: "Heavy Snow", icon: "weather-snowy-heavy" },
  77: { label: "Snow Grains", icon: "weather-snowy" },
  80: { label: "Rain Showers", icon: "weather-rainy" },
  81: { label: "Heavy Showers", icon: "weather-pouring" },
  82: { label: "Violent Showers", icon: "weather-pouring" },
  85: { label: "Snow Showers", icon: "weather-snowy" },
  86: { label: "Heavy Snow Showers", icon: "weather-snowy-heavy" },
  95: { label: "Thunderstorm", icon: "weather-lightning" },
  96: { label: "Thunderstorm w/ Hail", icon: "weather-lightning-rainy" },
  99: { label: "Thunderstorm w/ Hail", icon: "weather-lightning-rainy" }
};

export const getWeatherDisplay = (code: number): WeatherDisplay =>
  WEATHER_CODE_MAP[code] ?? {
    label: "Unknown",
    icon: "cloud-alert"
  };

const sliceHourly = (data: OpenMeteoResponse): HourlyPoint[] => {
  const { time, temperature_2m, weathercode } = data.hourly;
  const startIndex = Math.max(0, time.indexOf(data.current_weather.time));
  const result: HourlyPoint[] = [];
  for (let i = startIndex; i < Math.min(time.length, startIndex + 6); i += 1) {
    const hourTime = time[i];
    const temp = temperature_2m[i];
    const code = weathercode[i];
    if (hourTime && temp !== undefined && code !== undefined) {
      result.push({ time: hourTime, temp, code });
    }
  }
  return result;
};

export const fetchWeather = async (city: City): Promise<WeatherSnapshot> => {
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${city.lat}` +
    `&longitude=${city.lon}` +
    "&current_weather=true" +
    "&hourly=temperature_2m,weathercode,relativehumidity_2m" +
    "&daily=temperature_2m_max,temperature_2m_min" +
    "&temperature_unit=fahrenheit" +
    "&windspeed_unit=mph" +
    "&timezone=auto";

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather fetch failed: ${response.status}`);
  }
  const data = (await response.json()) as OpenMeteoResponse;

  const hourly = sliceHourly(data);
  const humidityIndex = Math.max(0, data.hourly.time.indexOf(data.current_weather.time));
  const humidity = data.hourly.relativehumidity_2m[humidityIndex] ?? 0;
  const high = data.daily.temperature_2m_max[0] ?? data.current_weather.temperature;
  const low = data.daily.temperature_2m_min[0] ?? data.current_weather.temperature;

  return {
    temperature: data.current_weather.temperature,
    windSpeed: data.current_weather.windspeed,
    windDirection: data.current_weather.winddirection,
    weatherCode: data.current_weather.weathercode,
    humidity,
    high,
    low,
    hourly,
    updatedAt: data.current_weather.time
  };
};
