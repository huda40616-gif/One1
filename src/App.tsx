import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Building2,
  Home,
  Library,
  Sparkles,
  X,
} from "lucide-react";
import { IslamicPatternBackdrop } from "./components/IslamicPatternBackdrop";
import {
  NyantriBrandLogo,
  NyantriLogotype,
  syncBrowserThemeBranding,
} from "./components/NyantriBrandLogo";
import { UkhuwwahProvider, useUkhuwwah } from "./context/UkhuwwahContext";
import {
  AgendaPondokScreen,
  ArtikelIlmuScreen,
  PengumumanJaringanScreen,
  TanyaPondokScreen,
} from "./screens/ExtraFeatureScreens";
import { HomeScreen } from "./screens/HomeScreen";
import { IbadahScreen } from "./screens/IbadahScreen";
import { KalenderScreen } from "./screens/KalenderScreen";
import { KhazanahScreen } from "./screens/KhazanahScreen";
import { KitabScreen } from "./screens/KitabScreen";
import { PesantrenNetworkScreen } from "./screens/PesantrenNetworkScreen";
import { QuranScreen } from "./screens/QuranScreen";
import {
  AdminDashboardScreen,
  NotificationsScreen,
  PesantrenProfileScreen,
  QuestionForumScreen,
  SettingsScreen,
} from "./screens/SubScreens";
import { UkhuwwahAiScreen } from "./screens/UkhuwwahAiScreen";
import type { UkhuwwahRoute } from "./types/ukhuwwah";

const PRIMARY_TABS: {
  id: UkhuwwahRoute["name"];
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "home", label: "Beranda", icon: Home },
  { id: "quran", label: "Al-Qur'an", icon: BookOpen },
  { id: "ai", label: "Nyantri AI", icon: Sparkles },
  { id: "kitab", label: "Kitab", icon: Library },
  { id: "ibadah", label: "Ibadah", icon: Building2 },
];

const NyantriShell: React.FC = () => {
  const { theme, route, navigate, banner, clearBanner, reducedMotion } =
    useUkhuwwah();
  const [showSplash, setShowSplash] = useState(!reducedMotion);
  const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    syncBrowserThemeBranding(theme);
  }, [theme]);

  useEffect(() => {
    if (reducedMotion) {
      setShowSplash(false);
      return;
    }
    const t1 = window.setTimeout(() => setSplashFading(true), 420);
    const t2 = window.setTimeout(() => setShowSplash(false), 720);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reducedMotion]);

  const renderScreen = () => {
    switch (route.name) {
      case "home":
        return <HomeScreen />;
      case "quran":
        return <QuranScreen />;
      case "ai":
        return <UkhuwwahAiScreen />;
      case "kitab":
        return <KitabScreen />;
      case "ibadah":
        return <IbadahScreen initialTab={route.initialTab ?? 0} />;
      case "kalender":
        return <KalenderScreen />;
      case "tanyaPondok":
        return <TanyaPondokScreen />;
      case "agendaPondok":
        return <AgendaPondokScreen />;
      case "pengumumanJaringan":
        return <PengumumanJaringanScreen />;
      case "artikelIlmu":
        return <ArtikelIlmuScreen />;
      case "khazanah":
        return <KhazanahScreen initialTab={route.initialTab ?? 0} />;
      case "network":
        return <PesantrenNetworkScreen initialTab={route.initialTab ?? 0} />;
      case "pesantrenProfile":
        return <PesantrenProfileScreen pesantrenId={route.pesantrenId} />;
      case "questionForum":
        return (
          <QuestionForumScreen
            initialQuestionId={route.initialQuestionId}
            initialTargetPesantrenId={route.initialTargetPesantrenId}
          />
        );
      case "notifications":
        return <NotificationsScreen />;
      case "settings":
        return <SettingsScreen />;
      case "admin":
        return <AdminDashboardScreen />;
    }
  };

  const isAiRoute = route.name === "ai";

  return (
    <div
      className={`${
        isAiRoute ? "h-dvh overflow-hidden" : "min-h-screen"
      } relative flex flex-col sm:flex-row transition-colors duration-300`}
      style={{ color: theme.onBackground }}
    >
      {/* Adaptive Soft Autumn & Islamic Geometric Pattern Background */}
      <IslamicPatternBackdrop theme={theme} />

      {/* Brief Frosted Glass Splash Overlay */}
      {showSplash && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-6 transition-opacity duration-300 ${
            splashFading ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
          style={{ background: theme.bgGradient }}
        >
          <div
            className="nyantri-glass rounded-3xl px-8 py-7 border text-center space-y-3 max-w-xs w-full"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
            }}
          >
            <div className="flex justify-center">
              <NyantriLogotype theme={theme} size="lg" />
            </div>
            <p
              className="text-xs font-medium"
              style={{ color: theme.onSurfaceMuted }}
            >
              Platform Digital Pesantren & Komunitas Islam
            </p>
            <div className="flex items-center justify-center gap-1.5 pt-1">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: theme.highlight }}
              />
              <span
                className="text-[11px] font-bold"
                style={{ color: theme.highlight }}
              >
                Memuat khazanah ilmu...
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Desktop NavigationRail (Blue Glassmorphism) */}
      <aside
        className="hidden sm:flex relative z-20 flex-col items-center py-5 px-2.5 gap-2.5 border-r w-22 shrink-0 sticky top-0 h-screen backdrop-blur-lg"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.glassBorder,
          boxShadow: theme.glassShadow,
        }}
      >
        <button
          onClick={() => navigate({ name: "home" })}
          title="Beranda Nyantri"
          className="w-12 h-12 rounded-2xl overflow-hidden border-2 mb-2 cursor-pointer transition-transform hover:scale-105"
          style={{ borderColor: theme.highlight }}
        >
          <NyantriBrandLogo theme={theme} />
        </button>

        {PRIMARY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = route.name === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => navigate({ name: tab.id } as UkhuwwahRoute)}
              className="relative w-full py-2.5 px-1 rounded-2xl flex flex-col items-center gap-1 cursor-pointer transition-all"
              style={{
                backgroundColor: active ? theme.surfaceElevated : "transparent",
                color: active ? theme.highlight : theme.onSurfaceMuted,
                border: active
                  ? `1px solid ${theme.highlight}66`
                  : "1px solid transparent",
              }}
            >
              {active && (
                <span
                  className="absolute top-1.5 right-2 w-2 h-2 rounded-full"
                  style={{ backgroundColor: theme.highlight }}
                />
              )}
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold leading-tight text-center">
                {tab.label}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <main
        className={
          isAiRoute
            ? "relative flex-1 min-w-0 min-h-0 max-w-5xl w-full mx-auto px-2.5 sm:px-4 pt-2 sm:pt-3 pb-[64px] sm:pb-3 flex flex-col overflow-hidden"
            : "relative flex-1 min-w-0 max-w-5xl w-full mx-auto px-4 pt-4 pb-24 sm:pb-8"
        }
      >
        {renderScreen()}
      </main>

      {/* Toast / Action Banner */}
      {banner && (
        <div className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md">
          <div
            className="nyantri-glass px-4 py-3 rounded-2xl shadow-xl border flex items-center justify-between gap-3 text-xs font-semibold"
            style={{
              backgroundColor: theme.accentDark,
              borderColor: theme.highlight,
              color: theme.onAccentDark,
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: theme.highlight }}
              />
              <span>{banner}</span>
            </div>
            <button
              onClick={clearBanner}
              className="cursor-pointer opacity-80 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom NavigationBar (Blue Glassmorphism) */}
      <nav
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t grid grid-cols-5 px-1.5 py-1.5 backdrop-blur-lg"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.glassBorder,
          boxShadow: theme.glassShadow,
        }}
      >
        {PRIMARY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = route.name === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => navigate({ name: tab.id } as UkhuwwahRoute)}
              className="relative py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all"
              style={{
                backgroundColor: active ? theme.surfaceElevated : "transparent",
                color: active ? theme.highlight : theme.onSurfaceMuted,
              }}
            >
              {active && (
                <span
                  className="absolute top-1 right-3 w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: theme.highlight }}
                />
              )}
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold truncate max-w-full px-1">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default function App() {
  return (
    <UkhuwwahProvider>
      <NyantriShell />
    </UkhuwwahProvider>
  );
}
