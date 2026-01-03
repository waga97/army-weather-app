import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, SafeAreaView, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { MAJOR_CITIES } from "./src/data/cities";
import { HomeScreen } from "./src/screens/HomeScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { themeColors, type ThemeColors } from "./src/theme";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  StoredSettings
} from "./src/storage/settings";
import { City, TemperatureUnit, ThemeMode } from "./src/types";

type Screen = "home" | "settings";

const uniqueIds = (ids: string[]): string[] => Array.from(new Set(ids));

const sanitizeSettings = (settings: StoredSettings, cities: City[]): StoredSettings => {
  const availableIds = new Set(cities.map((city) => city.id));
  const filtered = settings.selectedCityIds.filter((id) => availableIds.has(id));
  const selected = filtered.length > 0 ? uniqueIds(filtered) : DEFAULT_SETTINGS.selectedCityIds;
  const home =
    settings.homeCityId && availableIds.has(settings.homeCityId)
      ? settings.homeCityId
      : selected[0] ?? null;
  const withHome = home && !selected.includes(home) ? [home, ...selected] : selected;
  const temperatureUnit =
    settings.temperatureUnit === "celsius" || settings.temperatureUnit === "fahrenheit"
      ? settings.temperatureUnit
      : DEFAULT_SETTINGS.temperatureUnit;
  const themeMode =
    settings.themeMode === "dark" || settings.themeMode === "light"
      ? settings.themeMode
      : DEFAULT_SETTINGS.themeMode;
  return {
    selectedCityIds: withHome,
    homeCityId: home,
    temperatureUnit,
    themeMode
  };
};

export default function App(): JSX.Element {
  const [fontsLoaded] = useFonts({
    "Doto-Regular": require("./assets/fonts/Doto-ROND-wght.ttf")
  });
  const [screen, setScreen] = useState<Screen>("home");
  const [settings, setSettings] = useState<StoredSettings>(DEFAULT_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const colors = themeColors[settings.themeMode];
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    const load = async (): Promise<void> => {
      const stored = await loadSettings();
      setSettings(sanitizeSettings(stored, MAJOR_CITIES));
      setSettingsLoaded(true);
    };
    load();
  }, []);

  useEffect(() => {
    if (settingsLoaded) {
      saveSettings(settings);
    }
  }, [settings, settingsLoaded]);

  const selectedCities = useMemo(() => {
    const cityMap = new Map(MAJOR_CITIES.map((city) => [city.id, city]));
    return settings.selectedCityIds
      .map((id) => cityMap.get(id))
      .filter((city): city is City => Boolean(city));
  }, [settings.selectedCityIds]);

  const orderedCities = useMemo(() => {
    if (!settings.homeCityId) {
      return selectedCities;
    }
    const home = selectedCities.find((city) => city.id === settings.homeCityId);
    const rest = selectedCities.filter((city) => city.id !== settings.homeCityId);
    return home ? [home, ...rest] : selectedCities;
  }, [selectedCities, settings.homeCityId]);

  const toggleCity = (cityId: string): void => {
    setSettings((prev) => {
      const isSelected = prev.selectedCityIds.includes(cityId);
      if (isSelected) {
        if (prev.selectedCityIds.length <= 1) {
          return prev;
        }
        const nextSelected = prev.selectedCityIds.filter((id) => id !== cityId);
        const nextHome = prev.homeCityId === cityId ? nextSelected[0] ?? null : prev.homeCityId;
        return {
          ...prev,
          selectedCityIds: nextSelected,
          homeCityId: nextHome
        };
      }
      const nextSelected = uniqueIds([...prev.selectedCityIds, cityId]);
      const nextHome = prev.homeCityId ?? cityId;
      return {
        ...prev,
        selectedCityIds: nextSelected,
        homeCityId: nextHome
      };
    });
  };

  const setHomeCity = (cityId: string): void => {
    setSettings((prev) => {
      const nextSelected = prev.selectedCityIds.includes(cityId)
        ? prev.selectedCityIds
        : uniqueIds([cityId, ...prev.selectedCityIds]);
      return {
        ...prev,
        selectedCityIds: nextSelected,
        homeCityId: cityId
      };
    });
  };

  const setTemperatureUnit = (temperatureUnit: TemperatureUnit): void => {
    setSettings((prev) => ({
      ...prev,
      temperatureUnit
    }));
  };

  const setThemeMode = (themeMode: ThemeMode): void => {
    setSettings((prev) => ({
      ...prev,
      themeMode
    }));
  };

  if (!fontsLoaded || !settingsLoaded) {
    return (
      <SafeAreaView style={styles.loadingRoot}>
        <ActivityIndicator color={colors.muted} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.appRoot}>
      <StatusBar style={settings.themeMode === "dark" ? "light" : "dark"} />
      {screen === "home" ? (
        <HomeScreen
          cities={orderedCities}
          temperatureUnit={settings.temperatureUnit}
          colors={colors}
          onOpenSettings={() => setScreen("settings")}
        />
      ) : (
        <SettingsScreen
          cities={MAJOR_CITIES}
          selectedCityIds={settings.selectedCityIds}
          homeCityId={settings.homeCityId}
          temperatureUnit={settings.temperatureUnit}
          themeMode={settings.themeMode}
          colors={colors}
          onBack={() => setScreen("home")}
          onToggleCity={toggleCity}
          onSetHomeCity={setHomeCity}
          onSetTemperatureUnit={setTemperatureUnit}
          onSetThemeMode={setThemeMode}
        />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    appRoot: {
      flex: 1,
      backgroundColor: colors.background
    },
    loadingRoot: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center"
    }
  });
