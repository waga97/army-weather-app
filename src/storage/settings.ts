import AsyncStorage from "@react-native-async-storage/async-storage";
import { DEFAULT_CITY_IDS } from "../data/cities";
import type { TemperatureUnit, ThemeMode } from "../types";

export type StoredSettings = {
  selectedCityIds: string[];
  homeCityId: string | null;
  temperatureUnit: TemperatureUnit;
  themeMode: ThemeMode;
};

const STORAGE_KEY = "command-center-settings-v1";

export const DEFAULT_SETTINGS: StoredSettings = {
  selectedCityIds: DEFAULT_CITY_IDS,
  homeCityId: DEFAULT_CITY_IDS[0] ?? null,
  temperatureUnit: "fahrenheit",
  themeMode: "dark"
};

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((entry) => typeof entry === "string");

const isTemperatureUnit = (value: unknown): value is TemperatureUnit =>
  value === "fahrenheit" || value === "celsius";

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === "dark" || value === "light";

const parseSettings = (value: unknown): StoredSettings | null => {
  if (!value || typeof value !== "object") {
    return null;
  }
  const record = value as Record<string, unknown>;
  if (!isStringArray(record.selectedCityIds)) {
    return null;
  }
  const homeCityId = typeof record.homeCityId === "string" ? record.homeCityId : null;
  const temperatureUnit = isTemperatureUnit(record.temperatureUnit)
    ? record.temperatureUnit
    : DEFAULT_SETTINGS.temperatureUnit;
  const themeMode = isThemeMode(record.themeMode)
    ? record.themeMode
    : DEFAULT_SETTINGS.themeMode;
  return {
    selectedCityIds: record.selectedCityIds,
    homeCityId,
    temperatureUnit,
    themeMode
  };
};

const safeParse = (raw: string): StoredSettings | null => {
  try {
    return parseSettings(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
};

export const loadSettings = async (): Promise<StoredSettings> => {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return DEFAULT_SETTINGS;
  }
  return safeParse(stored) ?? DEFAULT_SETTINGS;
};

export const saveSettings = async (settings: StoredSettings): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
};
