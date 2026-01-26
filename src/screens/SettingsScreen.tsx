import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import type { City, TemperatureUnit, ThemeMode } from "../types";
import { fontFamilies, radii, spacing, type ThemeColors } from "../theme";

const formatSignedCoord = (value: number, positive: string, negative: string): string => {
  const label = value >= 0 ? positive : negative;
  return `${Math.abs(value).toFixed(4)} ${label}`;
};

type SettingsScreenProps = {
  cities: City[];
  selectedCityIds: string[];
  homeCityId: string | null;
  temperatureUnit: TemperatureUnit;
  themeMode: ThemeMode;
  colors: ThemeColors;
  onBack: () => void;
  onToggleCity: (cityId: string) => void;
  onSetHomeCity: (cityId: string) => void;
  onSetTemperatureUnit: (unit: TemperatureUnit) => void;
  onSetThemeMode: (mode: ThemeMode) => void;
};

const GRID_SIZE = 32;

export const SettingsScreen = ({
  cities,
  selectedCityIds,
  homeCityId,
  temperatureUnit,
  themeMode,
  colors,
  onBack,
  onToggleCity,
  onSetHomeCity,
  onSetTemperatureUnit,
  onSetThemeMode
}: SettingsScreenProps): JSX.Element => {
  const [search, setSearch] = useState("");
  const styles = useMemo(() => createStyles(colors), [colors]);
  const normalizedSearch = search.trim().toLowerCase();

  const GridOverlay = (): JSX.Element => {
    const { width, height } = useWindowDimensions();
    const verticalLines = Math.ceil(width / GRID_SIZE);
    const horizontalLines = Math.ceil(height / GRID_SIZE);

    return (
      <View pointerEvents="none" style={styles.gridOverlay}>
        {Array.from({ length: verticalLines }).map((_, index) => (
          <View
            key={`v-${index}`}
            style={[styles.gridLineVertical, { left: index * GRID_SIZE }]}
          />
        ))}
        {Array.from({ length: horizontalLines }).map((_, index) => (
          <View
            key={`h-${index}`}
            style={[styles.gridLineHorizontal, { top: index * GRID_SIZE }]}
          />
        ))}
      </View>
    );
  };

  const filteredCities = useMemo(() => {
    if (!normalizedSearch) {
      return cities;
    }
    return cities.filter((city) => {
      const coords = `${city.lat.toFixed(4)},${city.lon.toFixed(4)}`;
      return (
        city.name.toLowerCase().includes(normalizedSearch) ||
        city.country.toLowerCase().includes(normalizedSearch) ||
        city.countryCode.toLowerCase().includes(normalizedSearch) ||
        coords.includes(normalizedSearch)
      );
    });
  }, [cities, normalizedSearch]);

  const trackedCities = useMemo(
    () => cities.filter((city) => selectedCityIds.includes(city.id)),
    [cities, selectedCityIds]
  );
  const canAddFromSearch = useMemo(
    () => filteredCities.some((city) => !selectedCityIds.includes(city.id)),
    [filteredCities, selectedCityIds]
  );

  const addFromSearch = (): void => {
    const candidate = filteredCities.find(
      (city) => !selectedCityIds.includes(city.id)
    );
    if (candidate) {
      onToggleCity(candidate.id);
      setSearch("");
    }
  };

  return (
    <LinearGradient colors={[colors.background, colors.backgroundAlt]} style={styles.root}>
      <GridOverlay />
      <View style={styles.headerRow}>
        <Pressable style={styles.iconButton} onPress={onBack}>
          <Feather name="arrow-left" size={18} color={colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>SETTINGS</Text>
          <Text style={styles.headerSubtitle}>LOCATION CONFIG</Text>
        </View>
        <View style={styles.iconButtonPlaceholder} />
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionLabel}>THEME MODE</Text>
      </View>

      <View style={styles.unitToggle}>
        <Pressable
          style={[
            styles.unitOption,
            styles.unitOptionDivider,
            themeMode === "dark" ? styles.unitOptionActive : null
          ]}
          onPress={() => onSetThemeMode("dark")}
        >
          <Text
            style={[
              styles.unitOptionText,
              themeMode === "dark" ? styles.unitOptionTextActive : null
            ]}
          >
            DARK
          </Text>
        </Pressable>
        <Pressable
          style={[styles.unitOption, themeMode === "light" ? styles.unitOptionActive : null]}
          onPress={() => onSetThemeMode("light")}
        >
          <Text
            style={[
              styles.unitOptionText,
              themeMode === "light" ? styles.unitOptionTextActive : null
            ]}
          >
            LIGHT
          </Text>
        </Pressable>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionLabel}>TEMP UNIT</Text>
      </View>

      <View style={styles.unitToggle}>
        <Pressable
          style={[
            styles.unitOption,
            styles.unitOptionDivider,
            temperatureUnit === "celsius" ? styles.unitOptionActive : null
          ]}
          onPress={() => onSetTemperatureUnit("celsius")}
        >
          <Text
            style={[
              styles.unitOptionText,
              temperatureUnit === "celsius" ? styles.unitOptionTextActive : null
            ]}
          >
            CELSIUS
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.unitOption,
            temperatureUnit === "fahrenheit" ? styles.unitOptionActive : null
          ]}
          onPress={() => onSetTemperatureUnit("fahrenheit")}
        >
          <Text
            style={[
              styles.unitOptionText,
              temperatureUnit === "fahrenheit" ? styles.unitOptionTextActive : null
            ]}
          >
            FAHRENHEIT
          </Text>
        </Pressable>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionLabel}>TARGET ACQUISITION</Text>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchInputWrap}>
          <Feather name="search" size={16} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="SEARCH CITY OR COORDS..."
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
            underlineColorAndroid="transparent"
          />
        </View>
        <Pressable
          style={[styles.addButton, !canAddFromSearch ? styles.addButtonDisabled : null]}
          onPress={addFromSearch}
          disabled={!canAddFromSearch}
        >
          <Text style={styles.addButtonText}>ADD</Text>
        </Pressable>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionLabel}>MONITORED SECTORS</Text>
        <Text style={styles.sectionMeta}>{selectedCityIds.length} ACTIVE</Text>
      </View>

      <FlatList
        data={filteredCities}
        keyExtractor={(item) => item.id}
        style={styles.cityList}
        contentContainerStyle={styles.cityListContent}
        renderItem={({ item }) => {
          const isSelected = selectedCityIds.includes(item.id);
          return (
            <View style={styles.cityRow}>
              <View style={styles.cityInfo}>
                <View style={styles.cityTitleRow}>
                  <Text style={styles.cityName}>{item.name.toUpperCase()}</Text>
                  <View style={styles.countryBadge}>
                    <Text style={styles.countryBadgeText}>{item.countryCode}</Text>
                  </View>
                </View>
                <Text style={styles.cityCoords}>
                  {formatSignedCoord(item.lat, "N", "S")} // {formatSignedCoord(item.lon, "E", "W")}
                </Text>
              </View>
              <View style={styles.trackColumn}>
                <Text style={styles.trackLabel}>TRACK</Text>
                <Pressable
                  style={[styles.trackToggle, isSelected ? styles.trackToggleActive : null]}
                  onPress={() => onToggleCity(item.id)}
                >
                  {isSelected ? <Text style={styles.trackCheck}>X</Text> : null}
                </Pressable>
              </View>
            </View>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListFooterComponent={
          <View style={styles.footerSection}>
            <Text style={styles.sectionLabel}>DESIGNATE HOME BASE</Text>
            <View style={styles.homeList}>
              {trackedCities.length === 0 ? (
                <Text style={styles.emptyHome}>NO ACTIVE SECTORS</Text>
              ) : (
                trackedCities.map((city) => {
                  const isHome = city.id === homeCityId;
                  return (
                    <Pressable
                      key={city.id}
                      style={[styles.homeRow, isHome ? styles.homeRowActive : null]}
                      onPress={() => onSetHomeCity(city.id)}
                    >
                      <View style={[styles.radioOuter, isHome ? styles.radioOuterActive : null]}>
                        {isHome ? <View style={styles.radioInner} /> : null}
                      </View>
                      <Text style={styles.homeText}>
                        {city.name.toUpperCase()}, {city.countryCode}
                      </Text>
                    </Pressable>
                  );
                })
              )}
            </View>
          </View>
        }
      />

      <View style={styles.footerStatus}>
        <Text style={styles.footerStatusText}>SYS.CONFIG // ONLINE</Text>
        <Text style={styles.footerStatusText}>SYNCED</Text>
      </View>
    </LinearGradient>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    backgroundColor: colors.background
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.08
  },
  gridLineVertical: {
    position: "absolute",
    width: 1,
    top: 0,
    bottom: 0,
    backgroundColor: colors.border
  },
  gridLineHorizontal: {
    position: "absolute",
    height: 1,
    left: 0,
    right: 0,
    backgroundColor: colors.border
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
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.sm
  },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.text,
    letterSpacing: 2
  },
  sectionMeta: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.muted,
    letterSpacing: 2
  },
  unitToggle: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    overflow: "hidden",
    backgroundColor: colors.panel,
    marginBottom: spacing.md
  },
  unitOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: "center",
    justifyContent: "center"
  },
  unitOptionDivider: {
    borderRightWidth: 1,
    borderRightColor: colors.border
  },
  unitOptionActive: {
    backgroundColor: colors.accent
  },
  unitOptionText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.text,
    letterSpacing: 2
  },
  unitOptionTextActive: {
    color: colors.background
  },
  cityList: {
    flex: 1
  },
  cityListContent: {
    paddingBottom: spacing.lg
  },
  searchRow: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    overflow: "hidden",
    backgroundColor: colors.panel
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm
  },
  searchIcon: {
    marginRight: spacing.sm
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    color: colors.text,
    fontSize: 12,
    letterSpacing: 1.5,
    paddingVertical: spacing.sm
  },
  addButton: {
    backgroundColor: colors.panelDeep,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
    borderLeftWidth: 1,
    borderLeftColor: colors.border
  },
  addButtonDisabled: {
    opacity: 0.5
  },
  addButtonText: {
    fontFamily: fontFamilies.bold,
    color: colors.text,
    fontSize: 12,
    letterSpacing: 2
  },
  cityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.md
  },
  cityInfo: {
    flex: 1
  },
  cityTitleRow: {
    flexDirection: "row",
    alignItems: "center"
  },
  cityName: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.text,
    letterSpacing: 2
  },
  countryBadge: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    marginLeft: spacing.sm
  },
  countryBadgeText: {
    fontFamily: fontFamilies.regular,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 1.5
  },
  cityCoords: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.muted,
    letterSpacing: 1.5,
    marginTop: spacing.xs
  },
  trackColumn: {
    alignItems: "center"
  },
  trackLabel: {
    fontFamily: fontFamilies.regular,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 2,
    marginBottom: spacing.xs
  },
  trackToggle: {
    width: 26,
    height: 26,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center"
  },
  trackToggleActive: {
    backgroundColor: colors.accent
  },
  trackCheck: {
    color: colors.background,
    fontFamily: fontFamilies.bold
  },
  separator: {
    height: 1,
    backgroundColor: colors.borderSoft
  },
  footerSection: {
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    paddingTop: spacing.lg
  },
  homeList: {
    marginTop: spacing.md
  },
  homeRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm
  },
  homeRowActive: {
    borderColor: colors.accent
  },
  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.sm
  },
  radioOuterActive: {
    borderColor: colors.accent
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent
  },
  homeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.text,
    letterSpacing: 2
  },
  emptyHome: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.muted,
    letterSpacing: 1.5
  },
  footerStatus: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.md
  },
  footerStatusText: {
    fontFamily: fontFamilies.regular,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 2
  }
});
