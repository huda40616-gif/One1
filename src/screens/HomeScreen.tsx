import React, { useState } from "react";
import {
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CalendarDays,
  Compass,
  HandHeart,
  Landmark,
  LayoutGrid,
  MapPin,
  Megaphone,
  MessageSquare,
  MessagesSquare,
  Newspaper,
  School,
  Send,
  Settings,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { KnowledgePesantrenSphere3D } from "../components/KnowledgePesantrenSphere3D";
import { NyantriBrandLogo, NyantriLogotype } from "../components/NyantriBrandLogo";
import {
  KitabNodeModal,
  PondokNodeModal,
  RegisterPesantrenModal,
} from "../components/ModalsAndSheets";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import type {
  KitabEntry,
  PesantrenNode,
} from "../types/ukhuwwah";

export const HomeScreen: React.FC = () => {
  const {
    theme,
    cycleNextTheme,
    userProfile,
    isAdmin,
    navigate,
    verifiedPesantren,
    unreadNotificationCount,
    prayerSchedule,
    hijriDate,
  } = useUkhuwwah();

  const [selectedPondok, setSelectedPondok] = useState<PesantrenNode | null>(null);
  const [selectedKitab, setSelectedKitab] = useState<KitabEntry | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showMoreServices, setShowMoreServices] = useState(false);

  const otherServices = [
    {
      label: "Pondok Sekitar",
      icon: Users,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "network", initialTab: 0 });
      },
    },
    {
      label: "Ziarah Wali",
      icon: Landmark,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "khazanah", initialTab: 0 });
      },
    },
    {
      label: "Khazanah NU",
      icon: BookOpen,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "khazanah", initialTab: 1 });
      },
    },
    {
      label: "Komunikasi",
      icon: MessageSquare,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "network", initialTab: 1 });
      },
    },
    {
      label: "Forum Tanya",
      icon: MessagesSquare,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "questionForum" });
      },
    },
    {
      label: "Tanya Pondok",
      icon: Send,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "tanyaPondok" });
      },
    },
    {
      label: "Agenda Pondok",
      icon: CalendarDays,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "agendaPondok" });
      },
    },
    {
      label: "Pengumuman",
      icon: Megaphone,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "pengumumanJaringan" });
      },
    },
    {
      label: "Artikel Ilmu",
      icon: Newspaper,
      action: () => {
        setShowMoreServices(false);
        navigate({ name: "artikelIlmu" });
      },
    },
  ];

  const quickServices = [
    {
      label: "Al-Qur'an",
      icon: BookOpen,
      action: () => navigate({ name: "quran" }),
    },
    {
      label: "Kitab Kuning",
      icon: School,
      action: () => navigate({ name: "kitab" }),
    },
    {
      label: "Tahlil & Doa",
      icon: HandHeart,
      action: () => navigate({ name: "ibadah", initialTab: 0 }),
    },
    {
      label: "Jadwal Salat",
      icon: Compass,
      action: () => navigate({ name: "ibadah", initialTab: 1 }),
    },
    {
      label: "Kalender",
      icon: Calendar,
      action: () => navigate({ name: "kalender" }),
    },
    {
      label: "Fitur Lainnya",
      icon: LayoutGrid,
      action: () => setShowMoreServices(true),
    },
  ];

  return (
    <div className="space-y-5 pb-8">
      {/* A. HEADER NYANTRI */}
      <header className="nyantri-glass rounded-3xl px-4 py-3 border flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={cycleNextTheme}
            title="Ketuk logo untuk mengganti tema warna Nyantri"
            className="w-11 h-11 rounded-2xl overflow-hidden border-2 shrink-0 shadow-sm cursor-pointer transition-transform active:scale-95"
            style={{ borderColor: theme.highlight }}
          >
            <NyantriBrandLogo theme={theme} />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <NyantriLogotype theme={theme} size="sm" />
              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                style={{
                  backgroundColor: theme.highlight,
                  color: theme.onHighlight,
                }}
              >
                {userProfile.role.replace(/_/g, " ")}
              </span>
            </div>
            <p className="text-xs truncate mt-0.5" style={{ color: theme.onSurfaceMuted }}>
              Jaringan Pesantren Nusantara • Ketuk monogram ganti tema
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => navigate({ name: "notifications" })}
            aria-label="Notifikasi"
            className="nyantri-glass-elevated relative p-2.5 rounded-full border cursor-pointer transition-transform active:scale-95"
            style={{
              borderColor: theme.glassBorder,
              color: theme.onSurface,
            }}
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationCount > 0 && (
              <span
                className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center shadow"
                style={{
                  backgroundColor: theme.highlight,
                  color: theme.onHighlight,
                }}
              >
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {isAdmin && (
            <button
              onClick={() => navigate({ name: "admin" })}
              aria-label="Dashboard Admin"
              className="nyantri-glass-elevated p-2.5 rounded-full border cursor-pointer transition-transform active:scale-95"
              style={{
                borderColor: theme.highlight,
                color: theme.highlight,
              }}
            >
              <ShieldAlert className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={() => navigate({ name: "settings" })}
            aria-label="Pengaturan"
            className="nyantri-glass-elevated p-2.5 rounded-full border cursor-pointer transition-transform active:scale-95"
            style={{
              borderColor: theme.glassBorder,
              color: theme.onSurface,
            }}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* B. SALAM PEMBUKA HERO BANNER */}
      <section
        className="relative rounded-3xl overflow-hidden border backdrop-blur-lg"
        style={{ borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <img
          src="/assets/images/img_ukhuwwah_hero.jpg"
          alt="Banner Pesantren Nyantri"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="relative p-5 sm:p-6 text-white backdrop-blur-[2px]"
          style={{
            background: `linear-gradient(125deg, ${theme.canvasBg}DB 0%, ${theme.accentDark}BA 55%, ${theme.canvasBg}9E 100%)`,
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/15 backdrop-blur-xs text-[11px] font-semibold"
                style={{ color: theme.highlight }}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>{hijriDate.formattedDate}</span>
                <span>•</span>
                <span>{prayerSchedule.locationName}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                Assalamu'alaikum, {userProfile.displayName}
              </h2>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                {userProfile.pesantrenName
                  ? `Terhubung dengan ${userProfile.pesantrenName} • ${verifiedPesantren.length} Pondok Pesantren Jember terverifikasi aktif.`
                  : `Terhubung dengan ${verifiedPesantren.length} Pondok Pesantren di Kabupaten Jember.`}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowRegisterModal(true)}
                className="px-3.5 py-2 rounded-2xl text-xs font-bold hover:brightness-105 cursor-pointer flex items-center gap-1.5 shadow"
                style={{ backgroundColor: theme.highlight, color: theme.onHighlight }}
              >
                <Building2 className="w-4 h-4" />
                Daftarkan Pondok
              </button>
              <button
                onClick={() => navigate({ name: "network", initialTab: 0 })}
                className="px-3.5 py-2 rounded-2xl text-xs font-bold bg-white/15 hover:bg-white/25 text-white border border-white/25 cursor-pointer"
              >
                Jelajahi Pondok
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* MENU LAYANAN UTAMA */}
      <section className="space-y-2.5">
        <h2 className="text-base font-bold" style={{ color: theme.onBackground }}>
          Layanan Utama Nyantri
        </h2>
        <div className="grid grid-cols-3 gap-2.5">
          {quickServices.map((svc) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.label}
                onClick={svc.action}
                className="nyantri-glass flex flex-col items-center justify-center p-3 rounded-2xl border text-center gap-2 transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.glassBorder,
                  boxShadow: theme.glassShadow,
                  color: theme.onSurface,
                }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center border"
                  style={{
                    backgroundColor: `${theme.highlight}26`,
                    borderColor: `${theme.highlight}66`,
                    color: theme.highlight,
                  }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold leading-tight">
                  {svc.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* JADWAL SALAT COMPACT */}
      <section
        className="nyantri-glass rounded-3xl p-4 border space-y-2.5"
        style={{ backgroundColor: theme.surface, borderColor: theme.glassBorder, boxShadow: theme.glassShadow }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold flex items-center gap-1 truncate" style={{ color: theme.emphasisText }}>
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{prayerSchedule.locationName}</span>
          </span>
          <span className="text-[11px] font-bold shrink-0" style={{ color: theme.highlight }}>
            {prayerSchedule.nextPrayerName} {prayerSchedule.nextPrayerTime} ({prayerSchedule.countdownText})
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5 text-center">
          {[
            { name: "Subuh", time: prayerSchedule.fajr },
            { name: "Zuhur", time: prayerSchedule.dhuhr },
            { name: "Asar", time: prayerSchedule.asr },
            { name: "Magrib", time: prayerSchedule.maghrib },
            { name: "Isya", time: prayerSchedule.isha },
          ].map((row) => {
            const isNext = prayerSchedule.nextPrayerName === row.name;
            return (
              <div
                key={row.name}
                className="relative rounded-2xl py-2 px-1 border"
                style={{
                  backgroundColor: isNext ? theme.highlight : theme.surfaceElevated,
                  borderColor: isNext ? theme.highlight : theme.glassBorder,
                  color: isNext ? theme.onHighlight : theme.onSurface,
                }}
              >
                {isNext && (
                  <span
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border"
                    style={{ backgroundColor: theme.accentDark, borderColor: theme.highlight }}
                  />
                )}
                <div className="text-[10px] font-medium opacity-85">{row.name}</div>
                <div className="text-xs font-extrabold mt-0.5">{row.time}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* C. 3D INTERACTIVE KNOWLEDGE & PESANTREN SPHERE */}
      <KnowledgePesantrenSphere3D
        onSelectKitab={(k) => setSelectedKitab(k)}
        onSelectPondok={(p) => setSelectedPondok(p)}
        onOpenFullAi={() => navigate({ name: "ai" })}
      />

      {/* Modals */}
      <PondokNodeModal node={selectedPondok} onClose={() => setSelectedPondok(null)} />
      <KitabNodeModal kitab={selectedKitab} onClose={() => setSelectedKitab(null)} />
      <RegisterPesantrenModal
        open={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
      />

      {showMoreServices && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-3 pb-20 sm:pb-3 backdrop-blur-md"
          onClick={() => setShowMoreServices(false)}
        >
          <div
            className="nyantri-glass-reading w-full max-w-md max-h-[68dvh] sm:max-h-[75dvh] overflow-y-auto overscroll-contain touch-pan-y rounded-3xl p-5 border space-y-4"
            style={{
              backgroundColor: theme.surfaceReading,
              borderColor: theme.glassBorder,
              boxShadow: theme.glassShadow,
              WebkitOverflowScrolling: "touch",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold" style={{ color: theme.onSurface }}>
                Fitur Lainnya Nyantri
              </h3>
              <button
                onClick={() => setShowMoreServices(false)}
                className="p-1 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" style={{ color: theme.onSurfaceMuted }} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {otherServices.map((svc) => {
                const Icon = svc.icon;
                return (
                  <button
                    key={svc.label}
                    onClick={svc.action}
                    className="nyantri-glass flex flex-col items-center justify-center p-3 rounded-2xl border text-center gap-2 transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.borderSubtle,
                      color: theme.onSurface,
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center border"
                      style={{
                        backgroundColor: `${theme.highlight}26`,
                        borderColor: `${theme.highlight}66`,
                        color: theme.highlight,
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-semibold leading-tight">
                      {svc.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
