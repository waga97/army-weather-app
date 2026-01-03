import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import type { City, TemperatureUnit, WeatherSnapshot } from "../types";
import { fontFamilies, radii, spacing, type ThemeColors } from "../theme";
import { fetchWeather, getWeatherDisplay } from "../services/weather";
import {
  formatCoord,
  formatHourLabel,
  formatTemperature,
  formatTimeShort,
  formatWindDirection,
  formatWindSpeed
} from "../utils/format";

type HomeScreenProps = {
  cities: City[];
  temperatureUnit: TemperatureUnit;
  colors: ThemeColors;
  onOpenSettings: () => void;
};

type StatCardProps = {
  title: string;
  value: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
};

export const HomeScreen = ({
  cities,
  temperatureUnit,
  colors,
  onOpenSettings
}: HomeScreenProps): JSX.Element => {
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const listRef = useRef<FlatList<City>>(null);
  const [activeIndex, setActiveIndex] = useState(1);
  const [weatherByCity, setWeatherByCity] = useState<Record<string, WeatherSnapshot>>({});
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());

  const StatCard = ({ title, value, icon }: StatCardProps): JSX.Element => (
    <View style={styles.statCard}>
      <Text style={styles.statTitle}>{title}</Text>
      <MaterialCommunityIcons name={icon} size={22} color={colors.text} style={styles.statIcon} />
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  const loopedCities = useMemo(() => {
    if (cities.length === 0) {
      return [];
    }
    const first = cities[0];
    const last = cities[cities.length - 1];
    if (!first || !last) {
      return [];
    }
    return [last, ...cities, first];
  }, [cities]);

  useEffect(() => {
    if (loopedCities.length > 1) {
      requestAnimationFrame(() => {
        listRef.current?.scrollToIndex({ index: 1, animated: false });
      });
      setActiveIndex(1);
    } else {
      setActiveIndex(0);
    }
  }, [loopedCities.length, width]);

  const updateLoading = useCallback((cityId: string, isLoading: boolean) => {
    setLoadingIds((prev) => {
      const next = new Set(prev);
      if (isLoading) {
        next.add(cityId);
      } else {
        next.delete(cityId);
      }
      return next;
    });
  }, []);

  const refreshCity = useCallback(async (city: City) => {
    updateLoading(city.id, true);
    try {
      const data = await fetchWeather(city);
      setWeatherByCity((prev) => ({
        ...prev,
        [city.id]: data
      }));
    } finally {
      updateLoading(city.id, false);
    }
  }, [updateLoading]);

  useEffect(() => {
    cities.forEach((city) => {
      refreshCity(city);
    });
  }, [cities, refreshCity]);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (loopedCities.length < 2) {
        return;
      }
      const offset = event.nativeEvent.contentOffset.x;
      const nextIndex = Math.round(offset / width);
      const lastRealIndex = loopedCities.length - 2;
      if (nextIndex <= 0) {
        listRef.current?.scrollToIndex({ index: lastRealIndex, animated: false });
        setActiveIndex(lastRealIndex);
      } else if (nextIndex >= loopedCities.length - 1) {
        listRef.current?.scrollToIndex({ index: 1, animated: false });
        setActiveIndex(1);
      } else {
        setActiveIndex(nextIndex);
      }
    },
    [loopedCities.length, width]
  );

  const renderCity = useCallback(
    ({ item }: { item: City }) => {
      const weather = weatherByCity[item.id];
      const display = weather ? getWeatherDisplay(weather.weatherCode) : null;
      const isLoading = loadingIds.has(item.id);
      const hourly = weather?.hourly ?? [];
      const updatedAt = weather ? formatTimeShort(weather.updatedAt) : "----";

      return (
        <ScrollView
          style={[styles.page, { width }]}
          contentContainerStyle={styles.pageContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topStatusRow}>
            <Text style={styles.statusLabel}>SYS.VER 1.0</Text>
          </View>

          <View style={styles.headerRow}>
            <Pressable style={styles.iconButton} onPress={onOpenSettings}>
              <Feather name="menu" size={18} color={colors.text} />
            </Pressable>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>COMMAND CENTER</Text>
              <Text style={styles.headerSubtitle}>WEATHER MODULE</Text>
            </View>
            <View style={styles.iconButtonPlaceholder} />
          </View>

          <View style={styles.statusPill}>
            <Text style={styles.statusPillText}>
              SYS.READY // LAT: {formatCoord(item.lat)} - LON: {formatCoord(item.lon)}
            </Text>
          </View>

          <View style={styles.sectorRow}>
            <MaterialCommunityIcons
              name="crosshairs-gps"
              size={16}
              color={colors.muted}
              style={styles.sectorIcon}
            />
            <Text style={styles.sectorText}>SECTOR: {item.name.toUpperCase()}</Text>
          </View>

          <View style={styles.tempCircle}>
            <View style={styles.tempCircleInner}>
              {weather ? (
                <>
                  <Text style={styles.tempValue}>
                    {formatTemperature(weather.temperature, temperatureUnit)}
                  </Text>
                  {display ? (
                    <MaterialCommunityIcons
                      name={display.icon}
                      size={30}
                      color={colors.highlight}
                    />
                  ) : null}
                  <Text style={styles.conditionText}>{display?.label.toUpperCase()}</Text>
                </>
              ) : (
                <View style={styles.loadingBlock}>
                  <ActivityIndicator color={colors.muted} style={styles.loadingSpinner} />
                  <Text style={styles.loadingText}>SYNCING</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCardWrap}>
              <StatCard
                title="THERMAL"
                value={
                  weather
                    ? `H: ${formatTemperature(
                        weather.high,
                        temperatureUnit
                      )} / L: ${formatTemperature(weather.low, temperatureUnit)}`
                    : "--"
                }
                icon="thermometer"
              />
            </View>
            <View style={styles.statCardWrap}>
              <StatCard
                title="WIND VEL"
                value={
                  weather
                    ? `${formatWindDirection(weather.windDirection)} ${formatWindSpeed(weather.windSpeed)}`
                    : "--"
                }
                icon="weather-windy"
              />
            </View>
            <View style={styles.statCardLast}>
              <StatCard
                title="HUMIDITY"
                value={weather ? `${Math.round(weather.humidity)}%` : "--"}
                icon="water-percent"
              />
            </View>
          </View>

          <View style={styles.hourlyHeader}>
            <Text style={styles.sectionTitle}>HOURLY PROJECTION</Text>
          </View>

          <View style={styles.hourlyStrip}>
            {hourly.length === 0 ? (
              <Text style={styles.hourlyEmpty}>NO DATA</Text>
            ) : (
              hourly.map((point, index) => {
                const pointDisplay = getWeatherDisplay(point.code);
                return (
                  <View key={`${point.time}-${index}`} style={styles.hourlyItem}>
                    <Text style={styles.hourlyTime}>
                      {formatHourLabel(point.time, index === 0 ? "NOW" : "")}
                    </Text>
                    <MaterialCommunityIcons
                      name={pointDisplay.icon}
                      size={22}
                      color={colors.highlight}
                      style={styles.hourlyIcon}
                    />
                    <Text style={styles.hourlyTemp}>
                      {formatTemperature(point.temp, temperatureUnit)}
                    </Text>
                  </View>
                );
              })
            )}
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.refreshButton,
              pressed ? styles.refreshButtonPressed : null
            ]}
            onPress={() => refreshCity(item)}
            disabled={isLoading}
          >
            <Feather name="refresh-cw" size={16} color={colors.text} style={styles.refreshIcon} />
            <Text style={styles.refreshText}>{isLoading ? "UPDATING" : "REFRESH INTEL"}</Text>
          </Pressable>

          <Text style={styles.updateText}>
            LAST UPDATE: {updatedAt} HRS // SECURE CONNECTION
          </Text>
        </ScrollView>
      );
    },
    [colors, loadingIds, onOpenSettings, refreshCity, styles, temperatureUnit, weatherByCity, width]
  );

  if (loopedCities.length === 0) {
    return (
      <LinearGradient colors={[colors.background, colors.backgroundAlt]} style={styles.root}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>NO CITIES TRACKED</Text>
          <Text style={styles.emptyCopy}>OPEN SETTINGS TO ADD SECTORS.</Text>
          <Pressable style={styles.refreshButton} onPress={onOpenSettings}>
            <Text style={styles.refreshText}>OPEN SETTINGS</Text>
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[colors.background, colors.backgroundAlt]} style={styles.root}>
      <FlatList
        ref={listRef}
        data={loopedCities}
        horizontal
        pagingEnabled
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderCity}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        onScrollToIndexFailed={({ index }) => {
          requestAnimationFrame(() => {
            listRef.current?.scrollToIndex({ index, animated: false });
          });
        }}
      />
    </LinearGradient>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
  root: {
    flex: 1
  },
  page: {
    flex: 1
  },
  pageContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl
  },
  topStatusRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.md,
    marginBottom: spacing.lg
  },
  statusLabel: {
    color: colors.muted,
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    letterSpacing: 1.5
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.panel
  },
  iconButtonPlaceholder: {
    width: 42,
    height: 42
  },
  headerCenter: {
    alignItems: "center"
  },
  headerTitle: {
    fontFamily: fontFamilies.bold,
    color: colors.text,
    fontSize: 18,
    letterSpacing: 3
  },
  headerSubtitle: {
    fontFamily: fontFamilies.regular,
    color: colors.muted,
    fontSize: 12,
    letterSpacing: 2,
    marginTop: spacing.xs
  },
  statusPill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    alignSelf: "center",
    marginBottom: spacing.lg,
    backgroundColor: colors.panel
  },
  statusPillText: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    letterSpacing: 1.5,
    color: colors.muted
  },
  sectorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md
  },
  sectorIcon: {
    marginRight: spacing.sm
  },
  sectorText: {
    fontFamily: fontFamilies.bold,
    color: colors.text,
    fontSize: 20,
    letterSpacing: 3
  },
  tempCircle: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg
  },
  tempCircleInner: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.panelDeep
  },
  tempValue: {
    fontFamily: fontFamilies.bold,
    color: colors.text,
    fontSize: 72,
    letterSpacing: 2,
    marginBottom: spacing.sm
  },
  conditionText: {
    fontFamily: fontFamilies.regular,
    color: colors.muted,
    fontSize: 14,
    letterSpacing: 3,
    marginTop: spacing.sm
  },
  loadingBlock: {
    alignItems: "center",
    justifyContent: "center"
  },
  loadingSpinner: {
    marginBottom: spacing.sm
  },
  loadingText: {
    fontFamily: fontFamilies.regular,
    color: colors.muted,
    fontSize: 12,
    letterSpacing: 2
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-between",
    marginBottom: spacing.lg
  },
  statCardWrap: {
    flex: 1,
    marginRight: spacing.sm
  },
  statCardLast: {
    flex: 1
  },
  statCard: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center"
  },
  statIcon: {
    marginVertical: spacing.xs
  },
  statTitle: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.muted,
    letterSpacing: 2
  },
  statValue: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.text,
    textAlign: "center",
    letterSpacing: 1
  },
  hourlyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.text,
    letterSpacing: 2
  },
  sectionMeta: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.muted,
    letterSpacing: 2
  },
  hourlyStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderSoft,
    marginBottom: spacing.lg
  },
  hourlyItem: {
    alignItems: "center",
    flex: 1
  },
  hourlyIcon: {
    marginVertical: spacing.xs
  },
  hourlyTime: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.muted,
    letterSpacing: 1
  },
  hourlyTemp: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.text,
    letterSpacing: 1
  },
  hourlyEmpty: {
    fontFamily: fontFamilies.regular,
    color: colors.muted,
    letterSpacing: 2
  },
  refreshButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.panel
  },
  refreshIcon: {
    marginRight: spacing.sm
  },
  refreshButtonPressed: {
    backgroundColor: colors.backgroundAlt
  },
  refreshText: {
    fontFamily: fontFamilies.bold,
    color: colors.text,
    letterSpacing: 2
  },
  updateText: {
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: spacing.sm
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg
  },
  emptyTitle: {
    fontFamily: fontFamilies.bold,
    color: colors.text,
    fontSize: 18,
    letterSpacing: 3,
    marginBottom: spacing.sm
  },
  emptyCopy: {
    fontFamily: fontFamilies.regular,
    color: colors.muted,
    fontSize: 12,
    letterSpacing: 2,
    textAlign: "center",
    marginBottom: spacing.md
  }
});
