import type { ThemeMode } from "./types";

export type ThemeColors = {
  background: string;
  backgroundAlt: string;
  panel: string;
  panelDeep: string;
  border: string;
  borderSoft: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  highlight: string;
  success: string;
  warning: string;
};

export const themeColors: Record<ThemeMode, ThemeColors> = {
  dark: {
    background: "#0d0f12",
    backgroundAlt: "#121519",
    panel: "#181b20",
    panelDeep: "#13161a",
    border: "#2a2f35",
    borderSoft: "#20242a",
    text: "#f1ede3",
    muted: "#8c877b",
    accent: "#b8b19c",
    accentSoft: "#6f695c",
    highlight: "#e6e0d2",
    success: "#8fbf7a",
    warning: "#d1b37a"
  },
  light: {
    background: "#F5EFE6",
    backgroundAlt: "#E8DFCA",
    panel: "#F8F2E9",
    panelDeep: "#E6DCC7",
    border: "#D6CBB7",
    borderSoft: "#E3D9C4",
    text: "#1E2329",
    muted: "#6A6761",
    accent: "#2F4A72",
    accentSoft: "#CBDCEB",
    highlight: "#6D94C5",
    success: "#7FA887",
    warning: "#C4A26C"
  }
};

export const fontFamilies = {
  regular: "Doto-Regular",
  bold: "Doto-Regular"
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40
};

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  pill: 999
};
