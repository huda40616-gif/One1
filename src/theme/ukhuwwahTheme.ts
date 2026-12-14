export type UkhuwwahThemeId =
  | "UKHUWWAH_HIJAU"
  | "EMERALD_GREEN"
  | "ISLAMIC_BLUE"
  | "ELEGANT_PURPLE"
  | "ISLAMIC_BROWN";

export interface UkhuwwahThemeOption {
  id: UkhuwwahThemeId;
  displayName: string;
  subtitle: string;
  isLight: boolean;
  background: string;
  bgGradient: string;
  surface: string;
  surfaceElevated: string;
  surfaceReading: string;
  canvasBg: string;
  accent: string;
  accentDark: string;
  highlight: string;
  onHighlight: string;
  onBackground: string;
  onSurface: string;
  onSurfaceMuted: string;
  onAccent: string;
  onAccentDark: string;
  borderSubtle: string;
  glassBorder: string;
  glassShadow: string;
  patternColor: string;
  patternOpacity: number;
  emphasisText: string;
  success: string;
  danger: string;
  neutralMuted: string;
}

export const UKHUWWAH_THEMES: UkhuwwahThemeOption[] = [
  {
    id: "UKHUWWAH_HIJAU",
    displayName: "Nyantri Senja Biru (Default)",
    subtitle: "Kaca Dusty Slate Blue, Soft Autumn & Kuning Hangat",
    isLight: false,
    background: "#1A2C3D",
    bgGradient:
      "radial-gradient(circle at 12% 8%, rgba(230, 184, 77, 0.16), transparent 40%), radial-gradient(circle at 86% 18%, rgba(93, 138, 168, 0.24), transparent 44%), radial-gradient(circle at 50% 92%, rgba(217, 164, 65, 0.10), transparent 48%), linear-gradient(155deg, #152433 0%, #1C3144 52%, #243C4F 100%)",
    surface: "rgba(44, 78, 108, 0.34)",
    surfaceElevated: "rgba(62, 101, 136, 0.40)",
    surfaceReading: "rgba(24, 45, 64, 0.84)",
    canvasBg: "#132333",
    accent: "#4E7FA6",
    accentDark: "#2A4C6B",
    highlight: "#E6B84D",
    onHighlight: "#2B2623",
    onBackground: "#F7F3EA",
    onSurface: "#F7F3EA",
    onSurfaceMuted: "#CBD5DE",
    onAccent: "#F7F3EA",
    onAccentDark: "#F7F3EA",
    borderSubtle: "rgba(255, 248, 232, 0.22)",
    glassBorder: "rgba(255, 248, 232, 0.22)",
    glassShadow:
      "0 12px 32px rgba(10, 18, 28, 0.28), inset 0 1px 0 rgba(255, 248, 232, 0.18)",
    patternColor: "#E6B84D",
    patternOpacity: 0.09,
    emphasisText: "#E6B84D",
    success: "#E6B84D",
    danger: "#D96B5A",
    neutralMuted: "#7E94A8",
  },
  {
    id: "EMERALD_GREEN",
    displayName: "Teduh Zamrud Salaf",
    subtitle: "Kaca Muted Teal Blue, Lumut Musim Gugur & Emas",
    isLight: false,
    background: "#162B2B",
    bgGradient:
      "radial-gradient(circle at 14% 12%, rgba(230, 184, 77, 0.14), transparent 42%), radial-gradient(circle at 88% 82%, rgba(77, 134, 128, 0.24), transparent 46%), linear-gradient(155deg, #112224 0%, #193435 55%, #204145 100%)",
    surface: "rgba(38, 86, 92, 0.34)",
    surfaceElevated: "rgba(52, 108, 114, 0.42)",
    surfaceReading: "rgba(18, 43, 45, 0.86)",
    canvasBg: "#0F2022",
    accent: "#478580",
    accentDark: "#275354",
    highlight: "#E6B84D",
    onHighlight: "#2B2623",
    onBackground: "#F7F3EA",
    onSurface: "#F7F3EA",
    onSurfaceMuted: "#C6D8D4",
    onAccent: "#F7F3EA",
    onAccentDark: "#F7F3EA",
    borderSubtle: "rgba(255, 248, 232, 0.22)",
    glassBorder: "rgba(255, 248, 232, 0.22)",
    glassShadow:
      "0 12px 32px rgba(8, 20, 22, 0.28), inset 0 1px 0 rgba(255, 248, 232, 0.18)",
    patternColor: "#A9CEC2",
    patternOpacity: 0.09,
    emphasisText: "#E6B84D",
    success: "#E6B84D",
    danger: "#D96B5A",
    neutralMuted: "#769492",
  },
  {
    id: "ISLAMIC_BLUE",
    displayName: "Samudra Kaca Nilam",
    subtitle: "Biru Nilam Berembun & Aksen Amber Klasik",
    isLight: false,
    background: "#132238",
    bgGradient:
      "radial-gradient(circle at 18% 10%, rgba(217, 164, 65, 0.15), transparent 40%), radial-gradient(circle at 82% 84%, rgba(79, 132, 184, 0.25), transparent 48%), linear-gradient(155deg, #0E1B2E 0%, #162B47 52%, #1E395B 100%)",
    surface: "rgba(40, 76, 122, 0.34)",
    surfaceElevated: "rgba(55, 98, 150, 0.42)",
    surfaceReading: "rgba(17, 34, 58, 0.86)",
    canvasBg: "#0C182B",
    accent: "#4C82B6",
    accentDark: "#274D7A",
    highlight: "#E6B84D",
    onHighlight: "#2B2623",
    onBackground: "#F7F3EA",
    onSurface: "#F7F3EA",
    onSurfaceMuted: "#C4D4E6",
    onAccent: "#F7F3EA",
    onAccentDark: "#F7F3EA",
    borderSubtle: "rgba(255, 248, 232, 0.22)",
    glassBorder: "rgba(255, 248, 232, 0.22)",
    glassShadow:
      "0 12px 32px rgba(7, 15, 28, 0.30), inset 0 1px 0 rgba(255, 248, 232, 0.18)",
    patternColor: "#9AC1E8",
    patternOpacity: 0.09,
    emphasisText: "#E6B84D",
    success: "#E6B84D",
    danger: "#DC6E62",
    neutralMuted: "#7790B0",
  },
  {
    id: "ELEGANT_PURPLE",
    displayName: "Lembayung Senja Munajat",
    subtitle: "Plum Berdebu, Kaca Biru Malam & Ochre",
    isLight: false,
    background: "#211B33",
    bgGradient:
      "radial-gradient(circle at 16% 12%, rgba(230, 184, 77, 0.14), transparent 42%), radial-gradient(circle at 85% 80%, rgba(114, 108, 168, 0.24), transparent 46%), linear-gradient(155deg, #1A1529 0%, #24213D 52%, #26314D 100%)",
    surface: "rgba(58, 66, 108, 0.35)",
    surfaceElevated: "rgba(75, 82, 130, 0.43)",
    surfaceReading: "rgba(28, 25, 48, 0.86)",
    canvasBg: "#161226",
    accent: "#7B6EA8",
    accentDark: "#494272",
    highlight: "#E6B84D",
    onHighlight: "#2B2623",
    onBackground: "#F7F3EA",
    onSurface: "#F7F3EA",
    onSurfaceMuted: "#D4CBE4",
    onAccent: "#F7F3EA",
    onAccentDark: "#F7F3EA",
    borderSubtle: "rgba(255, 248, 232, 0.22)",
    glassBorder: "rgba(255, 248, 232, 0.22)",
    glassShadow:
      "0 12px 32px rgba(14, 11, 24, 0.30), inset 0 1px 0 rgba(255, 248, 232, 0.18)",
    patternColor: "#CBB8E6",
    patternOpacity: 0.085,
    emphasisText: "#E6B84D",
    success: "#E6B84D",
    danger: "#DC6E62",
    neutralMuted: "#8F87AE",
  },
  {
    id: "ISLAMIC_BROWN",
    displayName: "Krem Musim Gugur (Terang)",
    subtitle: "Ivory Hangat, Kaca Biru Debu & Espresso",
    isLight: true,
    background: "#EFE7D6",
    bgGradient:
      "radial-gradient(circle at 14% 12%, rgba(217, 164, 65, 0.20), transparent 42%), radial-gradient(circle at 88% 84%, rgba(75, 117, 150, 0.22), transparent 48%), linear-gradient(155deg, #F4EEE1 0%, #EAE0CE 55%, #DFD6C5 100%)",
    surface: "rgba(208, 224, 236, 0.48)",
    surfaceElevated: "rgba(247, 243, 234, 0.68)",
    surfaceReading: "rgba(250, 246, 238, 0.90)",
    canvasBg: "#1F3548",
    accent: "#4A7394",
    accentDark: "#2D4B64",
    highlight: "#D9A441",
    onHighlight: "#2B2623",
    onBackground: "#2B2623",
    onSurface: "#2B2623",
    onSurfaceMuted: "#5B5048",
    onAccent: "#F7F3EA",
    onAccentDark: "#F7F3EA",
    borderSubtle: "rgba(43, 38, 35, 0.16)",
    glassBorder: "rgba(255, 252, 245, 0.55)",
    glassShadow:
      "0 10px 28px rgba(43, 38, 35, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.65)",
    patternColor: "#4A7394",
    patternOpacity: 0.1,
    emphasisText: "#8C5818",
    success: "#B57B1C",
    danger: "#B84238",
    neutralMuted: "#7E736A",
  },
];

export function getThemeById(id?: string | null): UkhuwwahThemeOption {
  return UKHUWWAH_THEMES.find((t) => t.id === id) ?? UKHUWWAH_THEMES[0];
}
