export type City = {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
};

export type TemperatureUnit = "fahrenheit" | "celsius";
export type ThemeMode = "dark" | "light";

export type HourlyPoint = {
  time: string;
  temp: number;
  code: number;
};

export type WeatherSnapshot = {
  temperature: number;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  humidity: number;
  high: number;
  low: number;
  hourly: HourlyPoint[];
  updatedAt: string;
};
