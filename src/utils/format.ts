import type { TemperatureUnit } from "../types";

const DEGREE = "\u00b0";

const pad2 = (value: number): string => value.toString().padStart(2, "0");

const toCelsius = (value: number): number => (value - 32) * (5 / 9);

const unitLabel = (unit: TemperatureUnit): string => (unit === "celsius" ? "C" : "F");

export const formatTemperature = (
  value: number,
  unit: TemperatureUnit = "fahrenheit"
): string => {
  const adjusted = unit === "celsius" ? toCelsius(value) : value;
  return `${Math.round(adjusted)}${DEGREE}${unitLabel(unit)}`;
};

export const formatWindSpeed = (value: number): string =>
  `${Math.round(value)} MPH`;

export const formatCoord = (value: number): string => value.toFixed(2);

export const formatWindDirection = (degrees: number): string => {
  const directions = [
    "N",
    "NE",
    "E",
    "SE",
    "S",
    "SW",
    "W",
    "NW"
  ];
  const index = Math.round(degrees / 45) % directions.length;
  const label = directions[index] ?? "N";
  return label;
};

export const formatHourLabel = (iso: string, fallback: string): string => {
  if (fallback) {
    return fallback;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "--";
  }
  return `${pad2(date.getHours())}:00`;
};

export const formatTimeShort = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "--";
  }
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
};
