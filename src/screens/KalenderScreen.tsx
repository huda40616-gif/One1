import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  LocateFixed,
  MapPin,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import {
  fetchNuCalendarEvents,
  type NuCalendarEvent,
} from "../data/nuDataLoader";
import {
  BULAN_MASEHI_ID,
  HIJRI_METHOD_LABELS,
  HIJRI_METHOD_SHORT_BADGE,
  UkhuwwahCalendarEngine,
  formatDateKey,
  formatGregorianFullWithPasaran,
  type CalendarHariBesarItem,
  type CalendarMethodMode,
  type CalendarPuasaItem,
  type PuasaGuideDetail,
} from "../domain/kalenderEngine";

type KalenderTabId = "agenda" | "haribesar" | "puasa";

const SHORT_WEEKDAYS = [
  "Ahad",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;

export const KalenderScreen: React.FC = () => {
  const {
    theme,
    goBack,
    locationLat,
    locationLng,
    locationLabel,
    detectBrowserLocation,
    setCustomLocation,
    calendarMethodMode,
    setCalendarMethodMode,
    lfnuDayAdjustment,
    setLfnuDayAdjustment,
    activeHijriMethod,
    personalAgendas,
    addPersonalAgenda,
    deletePersonalAgenda,
    agendas: pesantrenAgendas,
  } = useUkhuwwah();

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [viewYear, setViewYear] = useState<number>(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => new Date().getMonth());
  const [activeTab, setActiveTab] = useState<KalenderTabId>("agenda");

  const [nuEvents, setNuEvents] = useState<NuCalendarEvent[]>([]);
  const [showMethodInfoModal, setShowMethodInfoModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAddAgendaModal, setShowAddAgendaModal] = useState(false);
  const [detailHariBesar, setDetailHariBesar] =
    useState<CalendarHariBesarItem | null>(null);
  const [detailPuasa, setDetailPuasa] = useState<{
    item: CalendarPuasaItem;
    guides: PuasaGuideDetail[];
  } | null>(null);

  // Add Agenda form state
  const [agendaTitle, setAgendaTitle] = useState("");
  const [agendaTime, setAgendaTime] = useState("08:00 WIB");
  const [agendaCategory, setAgendaCategory] = useState("Pengajian");
  const [agendaLocation, setAgendaLocation] = useState("Pesantren / Masjid");
  const [agendaNotes, setAgendaNotes] = useState("");

  useEffect(() => {
    fetchNuCalendarEvents()
      .then(setNuEvents)
      .catch(() => {});
  }, []);

  const selectedDateKey = formatDateKey(selectedDate);
  const selectedHijri = useMemo(
    () =>
      UkhuwwahCalendarEngine.toHijriDate(
        selectedDate,
        activeHijriMethod,
        lfnuDayAdjustment,
      ),
    [selectedDate, activeHijriMethod, lfnuDayAdjustment],
  );

  const monthHijriRange = useMemo(
    () =>
      UkhuwwahCalendarEngine.getMonthHijriRangeLabel(
        viewYear,
        viewMonth,
        activeHijriMethod,
        lfnuDayAdjustment,
      ),
    [viewYear, viewMonth, activeHijriMethod, lfnuDayAdjustment],
  );

  const monthHariBesar = useMemo(
    () =>
      UkhuwwahCalendarEngine.resolveMonthHariBesar(
        viewYear,
        viewMonth,
        nuEvents,
        activeHijriMethod,
        lfnuDayAdjustment,
      ),
    [viewYear, viewMonth, nuEvents, activeHijriMethod, lfnuDayAdjustment],
  );

  const monthPuasa = useMemo(
    () =>
      UkhuwwahCalendarEngine.resolveMonthPuasa(
        viewYear,
        viewMonth,
        activeHijriMethod,
        lfnuDayAdjustment,
      ),
    [viewYear, viewMonth, activeHijriMethod, lfnuDayAdjustment],
  );

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;

  const monthPersonalAgendas = useMemo(
    () =>
      personalAgendas
        .filter((a) => a.dateKey.startsWith(monthPrefix))
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    [personalAgendas, monthPrefix],
  );

  const dayGrid = useMemo(() => {
    const hariBesarKeys = new Set(monthHariBesar.map((e) => e.dateKey));
    const holidayKeys = new Set(
      monthHariBesar
        .filter((e) => e.category === "holiday")
        .map((e) => e.dateKey),
    );
    const puasaKeys = new Set(monthPuasa.map((p) => p.dateKey));
    const agendaKeys = new Set(personalAgendas.map((a) => a.dateKey));

    return UkhuwwahCalendarEngine.buildMonthGrid(
      viewYear,
      viewMonth,
      activeHijriMethod,
      lfnuDayAdjustment,
      hariBesarKeys,
      holidayKeys,
      puasaKeys,
      agendaKeys,
    );
  }, [
    viewYear,
    viewMonth,
    activeHijriMethod,
    lfnuDayAdjustment,
    monthHariBesar,
    monthPuasa,
    personalAgendas,
  ]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const now = new Date();
    setSelectedDate(now);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  };

  const handleSelectCell = (date: Date, isCurrentMonth: boolean) => {
    setSelectedDate(date);
    if (!isCurrentMonth) {
      setViewYear(date.getFullYear());
      setViewMonth(date.getMonth());
    }
  };

  const handleCreateAgenda = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaTitle.trim()) return;
    addPersonalAgenda({
      dateKey: selectedDateKey,
      title: agendaTitle.trim(),
      timeText: agendaTime.trim() || "08:00 WIB",
      category: agendaCategory,
      locationText: agendaLocation.trim() || "Pesantren / Rumah",
      notes: agendaNotes.trim(),
    });
    setAgendaTitle("");
    setAgendaNotes("");
    setShowAddAgendaModal(false);
  };

  const isIndonesiaCoord =
    UkhuwwahCalendarEngine.resolveMethodByLocation(
      undefined,
      locationLat,
      locationLng,
    ) === "LFNU";

  const fridayColor = theme.isLight ? "#15803D" : "#34D399";
  const selectedBoxBg = theme.isLight
    ? `${theme.accent}22`
    : `${theme.accent}3D`;

  const selectedDayPuasa = monthPuasa.find((p) => p.dateKey === selectedDateKey);
  const selectedDayHariBesar = monthHariBesar.filter(
    (h) => h.dateKey === selectedDateKey,
  );
  const selectedDayAgendas = personalAgendas.filter(
    (a) => a.dateKey === selectedDateKey,
  );

  return (
    <div className="space-y-3.5 pb-10">
      {/* TOP APP BAR */}
      <header
        className="nyantri-glass rounded-3xl px-3.5 py-3 border space-y-2"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.glassBorder,
          boxShadow: theme.glassShadow,
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <button
              onClick={goBack}
              aria-label="Kembali"
              className="w-9 h-9 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <h1
                className="text-sm sm:text-base font-extrabold leading-snug truncate"
                style={{ color: theme.onSurface }}
              >
                {formatGregorianFullWithPasaran(selectedDate)}
              </h1>
              <p
                className="text-xs font-semibold mt-0.5"
                style={{ color: theme.highlight }}
              >
                {selectedHijri.day} {selectedHijri.monthName} {selectedHijri.year} H
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setShowMethodInfoModal(true)}
              aria-label="Informasi Metode Hisab"
              title="Keterangan Metode Hisab"
              className="w-9 h-9 rounded-2xl border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            >
              <Info className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              aria-label="Pengaturan Metode Kalender"
              title="Pengaturan Hisab & Wilayah"
              className="w-9 h-9 rounded-2xl border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.highlight,
              }}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Method Badge & Location Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: theme.borderSubtle }}>
          <button
            onClick={() => setShowMethodInfoModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer"
            style={{
              backgroundColor: `${theme.accent}2B`,
              color: theme.emphasisText,
              border: `1px solid ${theme.accent}55`,
            }}
          >
            <Sparkles className="w-3 h-3 shrink-0" style={{ color: theme.highlight }} />
            <span>{HIJRI_METHOD_SHORT_BADGE[activeHijriMethod]}</span>
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className="inline-flex items-center gap-1 text-[11px] font-medium truncate max-w-[200px] cursor-pointer"
            style={{ color: theme.onSurfaceMuted }}
          >
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{locationLabel}</span>
          </button>
        </div>
      </header>

      {/* MONTH SWITCHER + 7-COLUMN CALENDAR GRID */}
      <section
        className="nyantri-glass rounded-3xl p-3.5 sm:p-4 border space-y-3"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.glassBorder,
          boxShadow: theme.glassShadow,
        }}
      >
        {/* Month Switcher */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={handlePrevMonth}
            aria-label="Bulan Sebelumnya"
            className="w-9 h-9 rounded-2xl border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderSubtle,
              color: theme.onSurface,
            }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="text-center min-w-0">
            <div
              className="text-base font-extrabold leading-tight"
              style={{ color: theme.onSurface }}
            >
              {BULAN_MASEHI_ID[viewMonth]} {viewYear}
            </div>
            <div
              className="text-[11px] font-semibold mt-0.5"
              style={{ color: theme.onSurfaceMuted }}
            >
              {monthHijriRange}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {(viewYear !== new Date().getFullYear() ||
              viewMonth !== new Date().getMonth() ||
              selectedDateKey !== formatDateKey(new Date())) && (
              <button
                onClick={handleJumpToday}
                className="px-2.5 py-1.5 rounded-xl text-[10px] font-bold border cursor-pointer"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.highlight,
                  color: theme.highlight,
                }}
              >
                Hari Ini
              </button>
            )}
            <button
              onClick={handleNextMonth}
              aria-label="Bulan Berikutnya"
              className="w-9 h-9 rounded-2xl border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderSubtle,
                color: theme.onSurface,
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 7-Column Weekday Header */}
        <div className="grid grid-cols-7 gap-1 pt-1">
          {SHORT_WEEKDAYS.map((day, idx) => {
            const color =
              idx === 0
                ? theme.danger
                : idx === 5
                  ? fridayColor
                  : theme.onSurfaceMuted;
            return (
              <div
                key={day}
                className="text-center text-[11px] font-bold py-1"
                style={{ color }}
              >
                {day}
              </div>
            );
          })}
        </div>

        {/* 7-Column Date Grid (4 Elements per Cell) */}
        <div className="grid grid-cols-7 gap-1">
          {dayGrid.map((cell) => {
            const isSelected = cell.dateKey === selectedDateKey;
            const dateColor = cell.isHoliday
              ? theme.danger
              : cell.dayOfWeek === 5
                ? fridayColor
                : theme.onSurface;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() =>
                  handleSelectCell(cell.gregorianDate, cell.isCurrentMonth)
                }
                className={`relative rounded-xl px-1 py-1.5 flex flex-col items-center justify-between min-h-[60px] sm:min-h-[66px] transition-all cursor-pointer ${
                  cell.isCurrentMonth ? "" : "opacity-40"
                }`}
                style={{
                  backgroundColor: isSelected
                    ? selectedBoxBg
                    : cell.isToday
                      ? `${theme.surfaceElevated}`
                      : "transparent",
                  border: isSelected
                    ? `1.5px solid ${theme.highlight}`
                    : cell.isToday
                      ? `1px dashed ${theme.accent}`
                      : "1px solid transparent",
                  boxShadow: isSelected
                    ? `0 0 12px ${theme.highlight}33`
                    : "none",
                }}
              >
                {/* 1. Angka tanggal Hijriah kecil di kiri atas */}
                <div className="w-full flex items-start justify-start pl-0.5 leading-none">
                  <span
                    className="text-[9px] font-bold"
                    style={{
                      color: isSelected
                        ? theme.highlight
                        : theme.onSurfaceMuted,
                    }}
                  >
                    {cell.hijriDay}
                  </span>
                </div>

                {/* 2. Angka tanggal Masehi tebal di tengah */}
                <div
                  className="text-sm sm:text-base font-extrabold leading-none my-0.5"
                  style={{ color: dateColor }}
                >
                  {cell.dayNumber}
                </div>

                {/* 3. Nama Pasaran Jawa di bawah tanggal */}
                <div
                  className="text-[8.5px] sm:text-[9px] font-medium leading-tight truncate max-w-full"
                  style={{
                    color: isSelected ? theme.onSurface : theme.onSurfaceMuted,
                  }}
                >
                  {cell.pasaranJawa}
                </div>

                {/* 4. Titik indikator warna (Event Dots) */}
                <div className="flex items-center justify-center gap-0.5 h-1.5 mt-0.5">
                  {cell.hasHariBesar && (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "#3B82F6" }}
                      title="Hari Besar"
                    />
                  )}
                  {cell.hasPuasaSunnah && (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "#FACC15" }}
                      title="Puasa Sunnah"
                    />
                  )}
                  {cell.hasAgenda && (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "#10B981" }}
                      title="Agenda Saya"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Dot Legend & Selected Day Summary Strip */}
        <div
          className="pt-2 border-t flex flex-wrap items-center justify-between gap-2 text-[10px]"
          style={{ borderColor: theme.borderSubtle, color: theme.onSurfaceMuted }}
        >
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
              Hari Besar
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
              Puasa Sunnah
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              Agenda Saya
            </span>
          </div>

          {(selectedDayHariBesar.length > 0 ||
            selectedDayPuasa ||
            selectedDayAgendas.length > 0) && (
            <span className="font-semibold" style={{ color: theme.highlight }}>
              Tanggal {selectedDate.getDate()} ada{" "}
              {[
                selectedDayHariBesar.length > 0 ? "Hari Besar" : null,
                selectedDayPuasa ? "Puasa" : null,
                selectedDayAgendas.length > 0 ? "Agenda" : null,
              ]
                .filter(Boolean)
                .join(" • ")}
            </span>
          )}
        </div>
      </section>

      {/* STICKY 3-CATEGORY TAB BAR */}
      <div
        className="sticky top-1 z-20 nyantri-glass rounded-2xl p-1.5 border backdrop-blur-xl grid grid-cols-3 gap-1.5"
        style={{
          backgroundColor: theme.surfaceReading,
          borderColor: theme.glassBorder,
          boxShadow: theme.glassShadow,
        }}
      >
        {(
          [
            {
              id: "agenda" as const,
              label: `Agenda Saya (${monthPersonalAgendas.length})`,
            },
            {
              id: "haribesar" as const,
              label: `Hari Besar (${monthHariBesar.length})`,
            },
            {
              id: "puasa" as const,
              label: `Puasa (${monthPuasa.length})`,
            },
          ]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer truncate"
              style={{
                backgroundColor: active ? theme.accent : "transparent",
                color: active ? theme.onAccent : theme.onSurfaceMuted,
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: AGENDA SAYA */}
      {activeTab === "agenda" && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold" style={{ color: theme.onBackground }}>
                Agenda Bulan {BULAN_MASEHI_ID[viewMonth]} {viewYear}
              </h2>
              <p className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
                Catatan agenda pribadi & kepesantrenan Anda.
              </p>
            </div>
            <button
              onClick={() => setShowAddAgendaModal(true)}
              className="px-3 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 shadow"
              style={{
                backgroundColor: theme.highlight,
                color: theme.onHighlight,
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Agenda
            </button>
          </div>

          {monthPersonalAgendas.length === 0 ? (
            <div
              className="nyantri-glass rounded-2xl p-5 border text-center space-y-2"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.glassBorder,
              }}
            >
              <CalendarIcon
                className="w-7 h-7 mx-auto opacity-75"
                style={{ color: theme.highlight }}
              />
              <p className="text-xs font-semibold" style={{ color: theme.onSurface }}>
                Belum ada agenda pribadi di bulan {BULAN_MASEHI_ID[viewMonth]}.
              </p>
              <p className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
                Pilih tanggal lalu tekan "Tambah Agenda" untuk mencatat jadwal kajian, setoran, atau acara pesantren.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {monthPersonalAgendas.map((ag) => {
                const [, , dPart] = ag.dateKey.split("-");
                const agDate = new Date(
                  Number(ag.dateKey.slice(0, 4)),
                  Number(ag.dateKey.slice(5, 7)) - 1,
                  Number(dPart),
                );
                const agHijri = UkhuwwahCalendarEngine.toHijriDate(
                  agDate,
                  activeHijriMethod,
                  lfnuDayAdjustment,
                );
                const isSelectedDay = ag.dateKey === selectedDateKey;
                return (
                  <div
                    key={ag.id}
                    onClick={() => setSelectedDate(agDate)}
                    className="nyantri-glass rounded-2xl p-3 border flex items-start gap-3 cursor-pointer"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: isSelectedDay
                        ? theme.highlight
                        : theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 font-extrabold"
                      style={{
                        backgroundColor: "rgba(16, 185, 129, 0.22)",
                        color: "#34D399",
                        border: "1px solid rgba(16, 185, 129, 0.45)",
                      }}
                    >
                      <span className="text-base leading-none">
                        {agDate.getDate()}
                      </span>
                      <span className="text-[9px] font-semibold uppercase mt-0.5">
                        {BULAN_MASEHI_ID[agDate.getMonth()].slice(0, 3)}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className="text-sm font-bold leading-snug"
                          style={{ color: theme.onSurface }}
                        >
                          {ag.title}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deletePersonalAgenda(ag.id);
                          }}
                          aria-label="Hapus Agenda"
                          className="p-1 rounded-lg opacity-70 hover:opacity-100 cursor-pointer shrink-0"
                          style={{ color: theme.danger }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div
                        className="text-[11px] flex flex-wrap items-center gap-x-2.5 gap-y-0.5"
                        style={{ color: theme.onSurfaceMuted }}
                      >
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {ag.timeText}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {ag.locationText}
                        </span>
                        <span style={{ color: theme.highlight }}>
                          {agHijri.day} {agHijri.monthName} {agHijri.year} H
                        </span>
                      </div>

                      {ag.notes && (
                        <p
                          className="text-[11px] leading-snug"
                          style={{ color: theme.onSurfaceMuted }}
                        >
                          {ag.notes}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Agenda Pesantren Jember */}
          {pesantrenAgendas.length > 0 && (
            <div className="pt-2 space-y-2">
              <h3
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: theme.onSurfaceMuted }}
              >
                Agenda Jaringan Pesantren
              </h3>
              {pesantrenAgendas.slice(0, 4).map((pa) => (
                <div
                  key={pa.id}
                  className="rounded-2xl p-3 border flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                  }}
                >
                  <div className="min-w-0">
                    <div
                      className="text-xs font-bold truncate"
                      style={{ color: theme.onSurface }}
                    >
                      {pa.title}
                    </div>
                    <div
                      className="text-[11px] mt-0.5 truncate"
                      style={{ color: theme.onSurfaceMuted }}
                    >
                      {pa.pesantrenName} • {pa.dateText} ({pa.timeText})
                    </div>
                  </div>
                  <span
                    className="px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0"
                    style={{
                      backgroundColor: `${theme.accent}2B`,
                      color: theme.emphasisText,
                    }}
                  >
                    {pa.category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: HARI BESAR */}
      {activeTab === "haribesar" && (
        <section className="space-y-2.5">
          <div>
            <h2 className="text-sm font-bold" style={{ color: theme.onBackground }}>
              Hari Besar Islam, Ulama & Nasional ({BULAN_MASEHI_ID[viewMonth]} {viewYear})
            </h2>
            <p className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
              Ketuk baris acara untuk memilih tanggal atau ikon info untuk penjelasan.
            </p>
          </div>

          {monthHariBesar.length === 0 ? (
            <div
              className="nyantri-glass rounded-2xl p-5 border text-center text-xs"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.glassBorder,
                color: theme.onSurfaceMuted,
              }}
            >
              Tidak ada Hari Besar atau peringatan tercatat di bulan {BULAN_MASEHI_ID[viewMonth]} {viewYear}.
            </div>
          ) : (
            <div className="space-y-2">
              {monthHariBesar.map((ev) => {
                const isSelectedDay = ev.dateKey === selectedDateKey;
                return (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedDate(ev.date)}
                    className="nyantri-glass rounded-2xl p-3 border flex items-center gap-3 cursor-pointer"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: isSelectedDay
                        ? theme.highlight
                        : theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    {/* Lencana tanggal biru di kiri */}
                    <div
                      className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 font-extrabold"
                      style={{
                        backgroundColor: "rgba(59, 130, 246, 0.22)",
                        color: "#60A5FA",
                        border: "1px solid rgba(59, 130, 246, 0.48)",
                      }}
                    >
                      <span className="text-base leading-none">{ev.dayNumber}</span>
                      <span className="text-[9px] font-semibold uppercase mt-0.5">
                        {ev.monthShort}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="text-xs sm:text-sm font-bold leading-snug"
                          style={{ color: theme.onSurface }}
                        >
                          {ev.title}
                        </span>
                      </div>
                      <div
                        className="text-[11px] mt-0.5"
                        style={{ color: theme.onSurfaceMuted }}
                      >
                        {ev.gregorianLabel} •{" "}
                        <span style={{ color: theme.highlight }}>
                          {ev.hijriLabel}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailHariBesar(ev);
                      }}
                      aria-label={`Info ${ev.title}`}
                      className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.borderSubtle,
                        color: "#60A5FA",
                      }}
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: PUASA SUNNAH */}
      {activeTab === "puasa" && (
        <section className="space-y-2.5">
          <div>
            <h2 className="text-sm font-bold" style={{ color: theme.onBackground }}>
              Jadwal Puasa Sunnah ({BULAN_MASEHI_ID[viewMonth]} {viewYear})
            </h2>
            <p className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
              Otomatis mendeteksi Puasa Senin, Kamis, Ayyamul Bidh (13–15 Hijriah), serta puasa sunnah tahunan.
            </p>
          </div>

          {monthPuasa.length === 0 ? (
            <div
              className="nyantri-glass rounded-2xl p-5 border text-center text-xs"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.glassBorder,
                color: theme.onSurfaceMuted,
              }}
            >
              Tidak ada jadwal puasa sunnah di bulan ini.
            </div>
          ) : (
            <div className="space-y-2">
              {monthPuasa.map((p) => {
                const isSelectedDay = p.dateKey === selectedDateKey;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedDate(p.date)}
                    className="nyantri-glass rounded-2xl p-3 border flex items-center gap-3 cursor-pointer"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: isSelectedDay
                        ? theme.highlight
                        : theme.glassBorder,
                      boxShadow: theme.glassShadow,
                    }}
                  >
                    {/* Lencana tanggal emas/kuning di kiri */}
                    <div
                      className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 font-extrabold"
                      style={{
                        backgroundColor: "rgba(250, 204, 21, 0.2)",
                        color: "#FACC15",
                        border: "1px solid rgba(250, 204, 21, 0.45)",
                      }}
                    >
                      <span className="text-base leading-none">{p.dayNumber}</span>
                      <span className="text-[9px] font-semibold uppercase mt-0.5">
                        {p.monthShort}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div
                        className="text-xs sm:text-sm font-bold leading-snug"
                        style={{ color: theme.onSurface }}
                      >
                        {p.primaryTitle}
                      </div>
                      <div
                        className="text-[11px] mt-0.5"
                        style={{ color: theme.onSurfaceMuted }}
                      >
                        {p.gregorianLabel} •{" "}
                        <span style={{ color: theme.highlight }}>
                          {p.hijriLabel}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailPuasa({
                          item: p,
                          guides: p.titles.map((t) =>
                            UkhuwwahCalendarEngine.getPuasaGuideDetail(t),
                          ),
                        });
                      }}
                      aria-label={`Niat dan Keutamaan ${p.primaryTitle}`}
                      className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.borderSubtle,
                        color: "#FACC15",
                      }}
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* MODAL: KETERANGAN METODE HISAB */}
      {showMethodInfoModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="nyantri-glass rounded-3xl p-5 border max-w-md w-full space-y-3 max-h-[85dvh] overflow-y-auto"
            style={{
              backgroundColor: theme.surfaceReading,
              borderColor: theme.glassBorder,
              color: theme.onSurface,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <Info className="w-4 h-4" style={{ color: theme.highlight }} />
                Metode Hisab Kalender Hijriah
              </h3>
              <button
                onClick={() => setShowMethodInfoModal(false)}
                className="p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="rounded-2xl p-3 border text-xs space-y-1"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.highlight,
              }}
            >
              <div className="font-bold" style={{ color: theme.highlight }}>
                Aktif Saat Ini: {HIJRI_METHOD_SHORT_BADGE[activeHijriMethod]}
              </div>
              <div style={{ color: theme.onSurfaceMuted }}>
                Mode: {calendarMethodMode === "AUTO" ? "Deteksi Otomatis Lokasi GPS" : "Pilihan Manual"} • Wilayah Terdeteksi:{" "}
                {isIndonesiaCoord ? "Indonesia" : "Luar Negeri / Internasional"}
              </div>
            </div>

            <div className="space-y-2 text-xs leading-relaxed" style={{ color: theme.onSurfaceMuted }}>
              <div>
                <div className="font-bold" style={{ color: theme.onSurface }}>
                  1. LFNU (Lembaga Falakiyah Nahdlatul Ulama)
                </div>
                <p>
                  Digunakan otomatis saat koordinat GPS berada di wilayah Indonesia. Mengacu pada kriteria Imkanur Rukyat / Istikmal LFNU dan mendukung penyesuaian ikhbar rukyatul hilal PBNU ({lfnuDayAdjustment >= 0 ? `+${lfnuDayAdjustment}` : lfnuDayAdjustment} hari).
                </p>
              </div>
              <div>
                <div className="font-bold" style={{ color: theme.onSurface }}>
                  2. Ummul Qura (Arab Saudi / Internasional)
                </div>
                <p>
                  Digunakan otomatis saat koordinat GPS berada di luar wilayah Indonesia. Mengikuti standar kalender resmi Ummul Qura di Makkah al-Mukarramah.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => {
                  setShowMethodInfoModal(false);
                  setShowSettingsModal(true);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: theme.accent, color: theme.onAccent }}
              >
                Ubah Pengaturan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PENGATURAN METODE HISAB & WILAYAH */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="nyantri-glass rounded-3xl p-5 border max-w-md w-full space-y-4 max-h-[85dvh] overflow-y-auto"
            style={{
              backgroundColor: theme.surfaceReading,
              borderColor: theme.glassBorder,
              color: theme.onSurface,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <Settings className="w-4 h-4" style={{ color: theme.highlight }} />
                Pengaturan Kalender & Hisab
              </h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pilih Metode */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold block" style={{ color: theme.onSurfaceMuted }}>
                Metode Perhitungan Hijriah
              </label>
              {(
                [
                  {
                    id: "AUTO" as CalendarMethodMode,
                    title: "Otomatis Berdasarkan Lokasi GPS",
                    desc: isIndonesiaCoord
                      ? "Saat ini di Indonesia → Otomatis memakai LFNU"
                      : "Saat ini di Luar Negeri → Otomatis memakai Ummul Qura",
                  },
                  {
                    id: "LFNU" as CalendarMethodMode,
                    title: HIJRI_METHOD_LABELS.LFNU,
                    desc: "Kriteria Imkanur Rukyat / Istikmal PBNU (Indonesia)",
                  },
                  {
                    id: "UMMUL_QURA" as CalendarMethodMode,
                    title: HIJRI_METHOD_LABELS.UMMUL_QURA,
                    desc: "Standar kalender internasional Makkah (Arab Saudi)",
                  },
                ]
              ).map((opt) => {
                const active = calendarMethodMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCalendarMethodMode(opt.id)}
                    className="w-full text-left p-3 rounded-2xl border cursor-pointer transition-all"
                    style={{
                      backgroundColor: active
                        ? `${theme.accent}2B`
                        : theme.surfaceElevated,
                      borderColor: active ? theme.highlight : theme.borderSubtle,
                    }}
                  >
                    <div className="text-xs font-bold" style={{ color: theme.onSurface }}>
                      {opt.title}
                    </div>
                    <div className="text-[11px] mt-0.5" style={{ color: theme.onSurfaceMuted }}>
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Penyesuaian Ikhbar Hilal LFNU */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold block" style={{ color: theme.onSurfaceMuted }}>
                Penyesuaian Ikhbar Rukyatul Hilal LFNU
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { val: -1, label: "-1 Hari (Imkanur)" },
                  { val: 0, label: "0 Hari (Default)" },
                  { val: 1, label: "+1 Hari (Istikmal)" },
                ].map((adj) => {
                  const active = lfnuDayAdjustment === adj.val;
                  return (
                    <button
                      key={adj.val}
                      type="button"
                      onClick={() => setLfnuDayAdjustment(adj.val)}
                      className="py-2 px-2 rounded-xl text-[11px] font-bold border cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? theme.highlight
                          : theme.surfaceElevated,
                        color: active ? theme.onHighlight : theme.onSurface,
                        borderColor: active
                          ? theme.highlight
                          : theme.borderSubtle,
                      }}
                    >
                      {adj.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wilayah GPS / Uji Lokasi */}
            <div className="space-y-2 pt-1 border-t" style={{ borderColor: theme.borderSubtle }}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: theme.onSurfaceMuted }}>
                  Wilayah Aktif: {locationLabel}
                </span>
                <button
                  type="button"
                  onClick={detectBrowserLocation}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  Deteksi GPS
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCustomLocation(
                      -8.1724,
                      113.7007,
                      "Kabupaten Jember, Jawa Timur",
                      7,
                    );
                    setCalendarMethodMode("AUTO");
                  }}
                  className="py-2 px-2.5 rounded-xl text-[11px] font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                >
                  Wilayah Indonesia (LFNU)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomLocation(
                      21.4225,
                      39.8262,
                      "Makkah, Arab Saudi (Luar Negeri)",
                      3,
                    );
                    setCalendarMethodMode("AUTO");
                  }}
                  className="py-2 px-2.5 rounded-xl text-[11px] font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                >
                  Luar Negeri (Ummul Qura)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TAMBAH AGENDA SAYA */}
      {showAddAgendaModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAgenda}
            className="nyantri-glass rounded-3xl p-5 border max-w-md w-full space-y-3 max-h-[85dvh] overflow-y-auto"
            style={{
              backgroundColor: theme.surfaceReading,
              borderColor: theme.glassBorder,
              color: theme.onSurface,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold">Tambah Agenda Baru</h3>
                <p className="text-[11px]" style={{ color: theme.highlight }}>
                  {formatGregorianFullWithPasaran(selectedDate)} ({selectedHijri.day}{" "}
                  {selectedHijri.monthName} {selectedHijri.year} H)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAgendaModal(false)}
                className="p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: theme.onSurfaceMuted }}>
                  Judul Agenda
                </label>
                <input
                  required
                  value={agendaTitle}
                  onChange={(e) => setAgendaTitle(e.target.value)}
                  placeholder="Contoh: Kajian Kitab Safinatun Najah"
                  className="w-full px-3 py-2 rounded-xl border text-xs sm:text-sm outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold block mb-1" style={{ color: theme.onSurfaceMuted }}>
                    Waktu
                  </label>
                  <input
                    value={agendaTime}
                    onChange={(e) => setAgendaTime(e.target.value)}
                    placeholder="08:00 WIB"
                    className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.borderSubtle,
                      color: theme.onSurface,
                    }}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1" style={{ color: theme.onSurfaceMuted }}>
                    Kategori
                  </label>
                  <select
                    value={agendaCategory}
                    onChange={(e) => setAgendaCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.borderSubtle,
                      color: theme.onSurface,
                    }}
                  >
                    <option value="Pengajian">Pengajian</option>
                    <option value="Pesantren">Pesantren</option>
                    <option value="Ibadah">Ibadah</option>
                    <option value="Pribadi">Pribadi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: theme.onSurfaceMuted }}>
                  Lokasi
                </label>
                <input
                  value={agendaLocation}
                  onChange={(e) => setAgendaLocation(e.target.value)}
                  placeholder="Masjid / Aula Pondok"
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: theme.onSurfaceMuted }}>
                  Catatan (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={agendaNotes}
                  onChange={(e) => setAgendaNotes(e.target.value)}
                  placeholder="Detail kegiatan atau persiapan..."
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none resize-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                    color: theme.onSurface,
                  }}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddAgendaModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                style={{
                  borderColor: theme.borderSubtle,
                  color: theme.onSurfaceMuted,
                }}
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: theme.highlight,
                  color: theme.onHighlight,
                }}
              >
                Simpan Agenda
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: DETAIL HARI BESAR */}
      {detailHariBesar && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="nyantri-glass rounded-3xl p-5 border max-w-md w-full space-y-3"
            style={{
              backgroundColor: theme.surfaceReading,
              borderColor: theme.glassBorder,
              color: theme.onSurface,
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className="inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold mb-1"
                  style={{
                    backgroundColor: "rgba(59, 130, 246, 0.22)",
                    color: "#60A5FA",
                  }}
                >
                  {detailHariBesar.categoryLabel}
                </span>
                <h3 className="text-base font-extrabold leading-snug">
                  {detailHariBesar.title}
                </h3>
              </div>
              <button
                onClick={() => setDetailHariBesar(null)}
                className="p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs font-semibold" style={{ color: theme.highlight }}>
              {detailHariBesar.gregorianLabel} • {detailHariBesar.hijriLabel}
            </div>

            <p className="text-xs leading-relaxed" style={{ color: theme.onSurfaceMuted }}>
              {detailHariBesar.description}
            </p>
          </div>
        </div>
      )}

      {/* MODAL: NIAT & KEUTAMAAN PUASA SUNNAH */}
      {detailPuasa && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="nyantri-glass rounded-3xl p-5 border max-w-md w-full space-y-3 max-h-[85dvh] overflow-y-auto"
            style={{
              backgroundColor: theme.surfaceReading,
              borderColor: theme.glassBorder,
              color: theme.onSurface,
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold leading-snug">
                  {detailPuasa.item.primaryTitle}
                </h3>
                <p className="text-[11px] font-semibold mt-0.5" style={{ color: theme.highlight }}>
                  {detailPuasa.item.gregorianLabel} • {detailPuasa.item.hijriLabel}
                </p>
              </div>
              <button
                onClick={() => setDetailPuasa(null)}
                className="p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {detailPuasa.guides.map((g) => (
                <div
                  key={g.title}
                  className="rounded-2xl p-3.5 border space-y-2"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderSubtle,
                  }}
                >
                  <div className="text-xs font-bold" style={{ color: theme.highlight }}>
                    {g.title}
                  </div>
                  <div
                    className="text-right text-lg leading-loose font-semibold"
                    dir="rtl"
                    style={{ color: theme.onSurface }}
                  >
                    {g.niatArabic}
                  </div>
                  <div className="text-xs italic" style={{ color: theme.onSurface }}>
                    {g.niatLatin}
                  </div>
                  <div className="text-[11px]" style={{ color: theme.onSurfaceMuted }}>
                    Artinya: &ldquo;{g.niatMeaning}&rdquo;
                  </div>
                  <div
                    className="pt-2 border-t text-[11px] leading-relaxed"
                    style={{
                      borderColor: theme.borderSubtle,
                      color: theme.onSurfaceMuted,
                    }}
                  >
                    <strong style={{ color: theme.onSurface }}>Keutamaan: </strong>
                    {g.virtue}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
