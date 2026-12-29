import {
  BatteryCharging,
  Bluetooth,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Flashlight,
  Folder,
  FolderPlus,
  Info,
  Palette,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Star,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ACCENT_PRESETS,
  getAnimationMs,
  getGreetingForHour,
  MEDIA_TRACKS,
  PROCEDURAL_WALLPAPERS,
  triggerHaptic,
  type AnimationSpeedOption,
  type AppFolder,
  type GridColumnsOption,
  type IconSizeOption,
  type LauncherAppItem,
  type LauncherSettings,
} from '../data/launcherConfig';
import { AppGlyph } from './AppGlyph';
import { ProceduralWallpaper } from './ProceduralWallpaper';

export type ActiveSheet = 'home' | 'drawer' | 'controls' | 'wallpaper' | 'settings';

interface PhoneLauncherProps {
  settings: LauncherSettings;
  apps: LauncherAppItem[];
  activeSheet: ActiveSheet;
  onChangeSheet: (sheet: ActiveSheet) => void;
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  onPickPhotoClick: () => void;
  onToggleFavorite: (packageName: string) => void;
  onToggleHidden: (packageName: string) => void;
  onUninstallApp: (packageName: string) => void;
  onCreateFolder: (name: string, initialPkg?: string) => void;
  onToggleAppInFolder: (folderId: string, packageName: string) => void;
}

interface BatterySnapshot {
  percent: number;
  charging: boolean;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<{
    level: number;
    charging: boolean;
    addEventListener: (name: string, listener: () => void) => void;
    removeEventListener: (name: string, listener: () => void) => void;
  }>;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function PhoneLauncher({
  settings,
  apps,
  activeSheet,
  onChangeSheet,
  onUpdateSettings,
  onPickPhotoClick,
  onToggleFavorite,
  onToggleHidden,
  onUninstallApp,
  onCreateFolder,
  onToggleAppInFolder,
}: PhoneLauncherProps) {
  const [now, setNow] = useState(() => new Date());
  const [battery, setBattery] = useState<BatterySnapshot>({ percent: 86, charging: true });
  const [searchQuery, setSearchQuery] = useState('');
  const [showHiddenInDrawer, setShowHiddenInDrawer] = useState(false);
  const [activeFolder, setActiveFolder] = useState<AppFolder | null>(null);
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [contextApp, setContextApp] = useState<LauncherAppItem | null>(null);
  const [appInfoModal, setAppInfoModal] = useState<LauncherAppItem | null>(null);
  const [confirmUninstallApp, setConfirmUninstallApp] = useState<LauncherAppItem | null>(null);
  const [pressingPkg, setPressingPkg] = useState<string | null>(null);
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [mediaProgressSec, setMediaProgressSec] = useState(64);
  const [toast, setToast] = useState<string | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  const toastTimerRef = useRef<number | null>(null);
  const letterTimerRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const dragStartYRef = useRef<number | null>(null);
  const drawerScrollRef = useRef<HTMLDivElement | null>(null);
  const appItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const accentPreset = useMemo(
    () => ACCENT_PRESETS.find((p) => p.id === settings.accentId) ?? ACCENT_PRESETS[0],
    [settings.accentId],
  );
  const primaryHex = accentPreset.hex;
  const secondaryHex = accentPreset.secondaryHex;
  const animMs = getAnimationMs(settings.animationSpeed);
  const springTiming = 'cubic-bezier(0.22, 1.12, 0.36, 1)';

  const buzz = (ms = 10) => triggerHaptic(settings.hapticsEnabled, ms);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2000);
  };

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!settings.mediaPlaying) return;
    const track = MEDIA_TRACKS[settings.mediaTrackIndex % MEDIA_TRACKS.length];
    const id = window.setInterval(() => {
      setMediaProgressSec((prev) => (prev + 1 >= track.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [settings.mediaPlaying, settings.mediaTrackIndex]);

  useEffect(() => {
    const nav = navigator as NavigatorWithBattery;
    if (!nav.getBattery) return;
    let cleanup: (() => void) | undefined;

    nav
      .getBattery()
      .then((bat) => {
        const sync = () => {
          setBattery({ percent: Math.round(bat.level * 100), charging: bat.charging });
        };
        sync();
        bat.addEventListener('levelchange', sync);
        bat.addEventListener('chargingchange', sync);
        cleanup = () => {
          bat.removeEventListener('levelchange', sync);
          bat.removeEventListener('chargingchange', sync);
        };
      })
      .catch(() => {
        // Keep calm fallback readout when Battery API is unavailable/denied.
      });

    return () => cleanup?.();
  }, []);

  const installedApps = useMemo(
    () => apps.filter((a) => !settings.uninstalledPackages.includes(a.packageName)),
    [apps, settings.uninstalledPackages],
  );

  const dockApps = useMemo(
    () => installedApps.filter((a) => a.dockSlot).slice(0, 4),
    [installedApps],
  );

  const favoriteApps = useMemo(() => {
    const map = new Map(installedApps.map((a) => [a.packageName, a]));
    const picked = settings.favoritePackages
      .map((pkg) => map.get(pkg))
      .filter((a): a is LauncherAppItem => Boolean(a));
    if (picked.length > 0) return picked.slice(0, 4);
    return installedApps.filter((a) => !a.dockSlot).slice(0, 4);
  }, [installedApps, settings.favoritePackages]);

  const drawerApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return installedApps
      .filter((a) => showHiddenInDrawer || !settings.hiddenPackages.includes(a.packageName))
      .filter((a) => !q || a.label.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [installedApps, searchQuery, settings.hiddenPackages, showHiddenInDrawer]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const app of drawerApps) {
      const first = app.label.charAt(0).toUpperCase();
      if (first) set.add(first);
    }
    return set;
  }, [drawerApps]);

  const hiddenCount = useMemo(
    () => installedApps.filter((a) => settings.hiddenPackages.includes(a.packageName)).length,
    [installedApps, settings.hiddenPackages],
  );

  const resolvedActiveFolder = useMemo(() => {
    if (!activeFolder) return null;
    return settings.folders.find((f) => f.id === activeFolder.id) ?? null;
  }, [activeFolder, settings.folders]);

  const currentTrack = MEDIA_TRACKS[settings.mediaTrackIndex % MEDIA_TRACKS.length];

  const timeString = useMemo(() => {
    if (settings.use24HourClock) {
      return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    }
    return now
      .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
      .replace(/\s?(AM|PM)$/i, '');
  }, [now, settings.use24HourClock]);

  const periodLabel = useMemo(() => {
    if (settings.use24HourClock) return '';
    return now.getHours() >= 12 ? 'PM' : 'AM';
  }, [now, settings.use24HourClock]);

  const greetingText = useMemo(
    () => getGreetingForHour(now.getHours(), settings.greetingName),
    [now, settings.greetingName],
  );

  const dateString = useMemo(
    () =>
      now.toLocaleDateString([], {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    [now],
  );

  const startLongPress = (app: LauncherAppItem) => {
    longPressTriggeredRef.current = false;
    setPressingPkg(app.packageName);
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setPressingPkg(null);
      buzz(16);
      setContextApp(app);
    }, 430);
  };

  const cancelLongPress = () => {
    setPressingPkg(null);
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleAppClick = (app: LauncherAppItem) => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    buzz(8);
    setActiveFolder(null);
    if (activeSheet === 'drawer') onChangeSheet('home');
    showToast(`Launching ${app.label}`);
  };

  const handleLetterJump = (letter: string) => {
    const match = drawerApps.find((a) => a.label.toUpperCase().startsWith(letter));
    setActiveLetter(letter);
    if (letterTimerRef.current) window.clearTimeout(letterTimerRef.current);
    letterTimerRef.current = window.setTimeout(() => setActiveLetter(null), 650);
    if (match) {
      buzz(6);
      const el = appItemRefs.current[match.packageName];
      el?.scrollIntoView({ behavior: animMs === 0 ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleAlphabetScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (e.clientY - rect.top) / rect.height));
    const idx = Math.floor(ratio * ALPHABET.length);
    const letter = ALPHABET[idx];
    if (letter && letter !== activeLetter) handleLetterJump(letter);
  };

  const handleSurfacePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('input, button, [data-no-swipe="true"]')) return;
    dragStartYRef.current = e.clientY;
  };

  const handleSurfacePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const delta = e.clientY - dragStartYRef.current;
    setDragOffsetY(Math.max(-140, Math.min(140, delta)));
  };

  const handleSurfacePointerUp = () => {
    if (dragStartYRef.current === null) return;
    const delta = dragOffsetY;
    dragStartYRef.current = null;
    setDragOffsetY(0);

    if (delta < -60) {
      buzz(10);
      if (activeSheet === 'controls' || activeSheet === 'wallpaper' || activeSheet === 'settings') {
        onChangeSheet('home');
      } else {
        onChangeSheet('drawer');
      }
    } else if (delta > 60) {
      buzz(10);
      if (activeSheet === 'drawer') onChangeSheet('home');
      else if (activeSheet === 'home') onChangeSheet('controls');
    }
  };

  const handleHomeDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    buzz(14);
    onChangeSheet('controls');
    showToast('Double-tap · Controls');
  };

  const handleAddFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    buzz(12);
    onCreateFolder(trimmed);
    setNewFolderName('');
    setShowNewFolderInput(false);
    showToast(`Created folder "${trimmed}"`);
  };

  const effectiveVolume = settings.isMuted ? 0 : settings.volume;
  const ringRadius = 25;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - Math.max(0, Math.min(100, battery.percent)) / 100);
  const trackPct = Math.min(100, (mediaProgressSec / currentTrack.durationSec) * 100);
  const gridColsClass =
    settings.gridColumns === 3
      ? 'grid-cols-3'
      : settings.gridColumns === 5
        ? 'grid-cols-5'
        : 'grid-cols-4';

  const wallpaperBlurStyle: React.CSSProperties =
    settings.wallpaperBlur > 0
      ? {
          filter: `blur(${settings.wallpaperBlur}px)`,
          transform: 'scale(1.08)',
        }
      : {};

  return (
    <div className="relative mx-auto w-full max-w-[396px] select-none">
      {/* Sleek obsidian frame with subtle neon dual edge glow */}
      <div
        className="relative overflow-hidden rounded-[48px] border bg-[#07070B] p-[9px]"
        style={{
          borderColor: `${secondaryHex}38`,
          boxShadow: `0 32px 90px -24px rgba(0,0,0,0.95), 0 0 42px -22px ${secondaryHex}66, 0 0 36px -24px ${primaryHex}66`,
        }}
      >
        <div
          onPointerDown={handleSurfacePointerDown}
          onPointerMove={handleSurfacePointerMove}
          onPointerUp={handleSurfacePointerUp}
          onPointerCancel={handleSurfacePointerUp}
          onPointerLeave={handleSurfacePointerUp}
          onDoubleClick={handleHomeDoubleTap}
          className="relative flex h-[770px] w-full flex-col overflow-hidden rounded-[39px] bg-[#000000] touch-none"
        >
          {/* Wallpaper Layer */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {settings.wallpaperMode === 'procedural' && (
              <div className="h-full w-full" style={wallpaperBlurStyle}>
                <ProceduralWallpaper
                  wallpaperId={settings.proceduralWallpaperId}
                  primaryHex={primaryHex}
                  secondaryHex={secondaryHex}
                  animate={activeSheet === 'home' && settings.animationSpeed !== 'instant'}
                />
              </div>
            )}
            {settings.wallpaperMode === 'photo' && settings.customPhotoDataUrl && (
              <img
                src={settings.customPhotoDataUrl}
                alt="Custom launcher wallpaper"
                className="h-full w-full object-cover"
                style={wallpaperBlurStyle}
              />
            )}
          </div>

          {/* Dim overlay scrim */}
          {settings.wallpaperMode !== 'black' && (
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{ backgroundColor: `rgba(0, 0, 0, ${settings.wallpaperDim})` }}
            />
          )}

          {/* Flashlight ambient beam */}
          {settings.flashlightOn && (
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-48 transition-opacity duration-300"
              style={{
                background:
                  'radial-gradient(ellipse 78% 100% at 50% 0%, rgba(255,252,240,0.3) 0%, rgba(34,211,238,0.12) 48%, transparent 100%)',
              }}
            />
          )}

          {/* Status Bar */}
          <div className="relative z-30 flex items-center justify-between px-7 pt-4 pb-1 text-[12px] font-medium text-[#F2F2F7]/90">
            <span className="tabular-nums">{timeString}</span>
            <div
              className="h-[21px] w-[21px] rounded-full bg-[#020204]"
              style={{ boxShadow: `0 0 0 1px ${primaryHex}33` }}
            />
            <div className="flex items-center gap-1.5">
              {settings.wifiEnabled && <Wifi className="h-3.5 w-3.5" style={{ color: primaryHex }} />}
              <span className="tabular-nums text-[11px]">{battery.percent}%</span>
            </div>
          </div>

          {/* HOME SCREEN */}
          <div
            className="relative z-10 flex flex-1 flex-col px-5 pt-2 pb-5"
            style={{
              opacity: activeSheet === 'home' ? 1 : 0.2,
              transform:
                activeSheet === 'drawer'
                  ? 'scale(0.94) translateY(-18px)'
                  : activeSheet === 'controls'
                    ? 'scale(0.95) translateY(14px)'
                    : activeSheet === 'wallpaper' || activeSheet === 'settings'
                      ? 'scale(0.94) translateY(-10px)'
                      : `translateY(${dragOffsetY * 0.16}px)`,
              transition: `transform ${animMs}ms ${springTiming}, opacity ${animMs}ms ease`,
            }}
          >
            {/* Top Controls Pull Button */}
            <div className="flex justify-center pb-1">
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onChangeSheet('controls');
                }}
                className="flex min-h-[28px] items-center gap-1 rounded-full px-3 text-[11px] font-medium text-[#9CA3B2] transition-colors hover:text-[#F2F2F7]"
              >
                <ChevronDown className="h-3.5 w-3.5" style={{ color: primaryHex }} />
                <span>Controls</span>
              </button>
            </div>

            {/* Greeting + Big Glowing Clock + Battery Ring */}
            <div className="mt-4 flex items-start justify-between gap-3 px-1">
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-[13px] font-medium tracking-wide"
                  style={{ color: primaryHex }}
                >
                  {greetingText}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      buzz(8);
                      onUpdateSettings({ use24HourClock: !settings.use24HourClock });
                    }}
                    title="Tap to switch 12h / 24h clock"
                    className="text-left text-[62px] font-semibold leading-[1.0] tracking-[-0.04em] text-[#F8FAFF] tabular-nums transition-opacity hover:opacity-90"
                    style={{
                      textShadow: `0 0 28px ${secondaryHex}88, 0 0 12px ${primaryHex}66`,
                    }}
                  >
                    {timeString}
                  </button>
                  {periodLabel && (
                    <span className="text-[15px] font-semibold text-[#A8B0C2]">{periodLabel}</span>
                  )}
                </div>
                <p className="mt-2 text-[13px] text-[#AEB4C4]">{dateString}</p>
              </div>

              {/* Animated SVG Battery Ring */}
              <div
                className="relative mt-4 flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full"
                style={{
                  boxShadow: `0 0 22px -8px ${battery.charging ? primaryHex : secondaryHex}`,
                }}
              >
                <svg className="h-full w-full -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                  <defs>
                    <linearGradient id="batteryRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={primaryHex} />
                      <stop offset="100%" stopColor={secondaryHex} />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="rgba(8,9,14,0.65)"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#batteryRingGrad)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    style={{ transition: `stroke-dashoffset ${animMs}ms ease` }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  {battery.charging && (
                    <BatteryCharging className="mb-0.5 h-3 w-3" style={{ color: primaryHex }} />
                  )}
                  <span className="tabular-nums text-[12px] font-semibold text-[#F8FAFF]">
                    {battery.percent}%
                  </span>
                </div>
              </div>
            </div>

            {/* Breathing Pure Black Center (Double-tap opens Controls) */}
            <div
              className="flex flex-1 flex-col items-center justify-center gap-2.5"
              onContextMenu={(e) => {
                e.preventDefault();
                buzz(12);
                onChangeSheet('wallpaper');
              }}
            >
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onChangeSheet('wallpaper');
                }}
                className="flex items-center gap-1.5 rounded-full border bg-black/45 px-3.5 py-1.5 text-[11px] font-medium text-[#C2C8D6] backdrop-blur-md transition-colors hover:text-white"
                style={{ borderColor: `${secondaryHex}44` }}
              >
                <Palette className="h-3.5 w-3.5" style={{ color: primaryHex }} />
                <span>Double-tap for controls</span>
              </button>
            </div>

            {/* 4 Favorite Frosted-Glass Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              {favoriteApps.map((app) => (
                <button
                  key={app.packageName}
                  type="button"
                  onPointerDown={() => startLongPress(app)}
                  onPointerUp={cancelLongPress}
                  onPointerLeave={cancelLongPress}
                  onPointerCancel={cancelLongPress}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    cancelLongPress();
                    buzz(14);
                    setContextApp(app);
                  }}
                  onClick={() => handleAppClick(app)}
                  className="glass-card flex min-h-[66px] items-center gap-3 rounded-[22px] p-3 text-left transition-transform duration-150 hover:scale-[1.015]"
                  style={{
                    transform: pressingPkg === app.packageName ? 'scale(0.95)' : undefined,
                  }}
                >
                  <AppGlyph
                    iconKey={app.iconKey}
                    accentHex={primaryHex}
                    secondaryHex={secondaryHex}
                    size="sm"
                    iconScale={settings.iconSize}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-semibold text-[#F5F7FF]">
                      {app.label}
                    </div>
                    <div className="truncate text-[11px] text-[#98A0B2]">{app.category}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Swipe-Up Handle */}
            <button
              type="button"
              onClick={() => {
                buzz(8);
                onChangeSheet('drawer');
              }}
              className="mx-auto mt-3.5 mb-2 flex items-center gap-1 rounded-full px-4 py-1 text-[11px] font-medium text-[#A4ACC0] transition-colors hover:text-white"
            >
              <ChevronUp className="h-3.5 w-3.5" style={{ color: primaryHex }} />
              <span>App drawer</span>
            </button>

            {/* Favorites Dock */}
            <div className="glass-dock flex items-center justify-between rounded-[28px] px-4 py-3">
              {dockApps.map((app) => (
                <button
                  key={app.packageName}
                  type="button"
                  title={app.label}
                  aria-label={app.label}
                  onPointerDown={() => startLongPress(app)}
                  onPointerUp={cancelLongPress}
                  onPointerLeave={cancelLongPress}
                  onPointerCancel={cancelLongPress}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    cancelLongPress();
                    buzz(14);
                    setContextApp(app);
                  }}
                  onClick={() => handleAppClick(app)}
                  className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-[16px] transition-transform duration-150 hover:scale-105"
                  style={{
                    transform: pressingPkg === app.packageName ? 'scale(0.9)' : undefined,
                  }}
                >
                  <AppGlyph
                    iconKey={app.iconKey}
                    accentHex={primaryHex}
                    secondaryHex={secondaryHex}
                    size="md"
                    iconScale={settings.iconSize}
                    highlighted={app.iconKey === 'phone'}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* APP DRAWER (Search, Folders, Hidden Apps, A-Z Scroll Bar) */}
          <div
            data-no-swipe="true"
            className="absolute inset-x-0 bottom-0 top-9 z-40 flex flex-col rounded-t-[34px] border-t bg-[#05050A]/[0.95] backdrop-blur-2xl"
            style={{
              borderColor: `${secondaryHex}44`,
              transform: activeSheet === 'drawer' ? 'translateY(0%)' : 'translateY(106%)',
              opacity: activeSheet === 'drawer' ? 1 : 0,
              pointerEvents: activeSheet === 'drawer' ? 'auto' : 'none',
              transition: `transform ${animMs}ms ${springTiming}, opacity ${animMs}ms ease`,
            }}
          >
            <div className="flex flex-col items-center pt-2.5 pb-1.5">
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onChangeSheet('home');
                }}
                aria-label="Close app drawer"
                className="flex h-5 w-20 items-center justify-center"
              >
                <span
                  className="h-1 w-11 rounded-full"
                  style={{ background: `linear-gradient(90deg, ${secondaryHex}, ${primaryHex})` }}
                />
              </button>
            </div>

            {/* Search & Hidden toggle */}
            <div className="px-4 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                    style={{ color: primaryHex }}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search apps"
                    className="h-10 w-full rounded-[16px] border bg-white/[0.05] pl-10 pr-8 text-[13.5px] text-[#F5F7FF] placeholder:text-[#8E929D] focus:outline-none"
                    style={{ borderColor: `${secondaryHex}40` }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8E929D] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    buzz(8);
                    setShowNewFolderInput((v) => !v);
                  }}
                  title="New folder"
                  aria-label="Create folder"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border bg-white/[0.04] text-[#F2F2F7] transition-colors hover:bg-white/[0.09]"
                  style={{ borderColor: `${secondaryHex}35` }}
                >
                  <FolderPlus className="h-4 w-4" style={{ color: primaryHex }} />
                </button>

                {hiddenCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      buzz(8);
                      setShowHiddenInDrawer((v) => !v);
                    }}
                    title={showHiddenInDrawer ? 'Hide hidden apps' : `Show ${hiddenCount} hidden`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border bg-white/[0.04] text-[#F2F2F7]"
                    style={{
                      borderColor: showHiddenInDrawer ? primaryHex : 'rgba(255,255,255,0.12)',
                      color: showHiddenInDrawer ? primaryHex : '#A5ACB9',
                    }}
                  >
                    {showHiddenInDrawer ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                )}
              </div>

              {/* Optional Create Folder Input */}
              {showNewFolderInput && (
                <form onSubmit={handleAddFolderSubmit} className="mt-2.5 flex items-center gap-2">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="Folder name (e.g. Work)"
                    maxLength={18}
                    autoFocus
                    className="h-9 flex-1 rounded-xl border bg-black/60 px-3 text-[12.5px] text-[#F5F7FF] placeholder:text-[#7F8698] focus:outline-none"
                    style={{ borderColor: primaryHex }}
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-xl px-3 text-xs font-semibold text-black"
                    style={{ backgroundColor: primaryHex }}
                  >
                    Add
                  </button>
                </form>
              )}

              {/* Folders Strip */}
              {settings.folders.length > 0 && (
                <div className="thin-scroll mt-3 flex gap-2 overflow-x-auto pb-1">
                  {settings.folders.map((folder) => {
                    const count = folder.packages.filter((p) =>
                      installedApps.some((a) => a.packageName === p),
                    ).length;
                    return (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => {
                          buzz(8);
                          setActiveFolder(folder);
                        }}
                        className="glass-card flex shrink-0 items-center gap-2 rounded-[14px] px-3 py-2 text-left transition-colors hover:bg-white/[0.08]"
                      >
                        <Folder className="h-3.5 w-3.5" style={{ color: primaryHex }} />
                        <span className="text-[12px] font-medium text-[#F5F7FF]">{folder.name}</span>
                        <span className="tabular-nums text-[10px] text-[#98A0B2]">{count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Grid + A–Z Fast-Scroll Rail */}
            <div className="relative flex flex-1 overflow-hidden pl-3 pr-1">
              <div ref={drawerScrollRef} className="thin-scroll flex-1 overflow-y-auto pr-1 pb-8">
                {drawerApps.length === 0 ? (
                  <div className="flex h-48 flex-col items-center justify-center text-center">
                    <p className="text-sm font-medium text-[#F2F2F7]">No matching apps</p>
                    <p className="mt-1 text-xs text-[#8E929D]">Try another search word.</p>
                  </div>
                ) : (
                  <div className={`grid ${gridColsClass} gap-x-1.5 gap-y-4 pt-1`}>
                    {drawerApps.map((app) => {
                      const isHidden = settings.hiddenPackages.includes(app.packageName);
                      const isFav = settings.favoritePackages.includes(app.packageName);
                      return (
                        <button
                          key={app.packageName}
                          ref={(el) => {
                            appItemRefs.current[app.packageName] = el;
                          }}
                          type="button"
                          onPointerDown={() => startLongPress(app)}
                          onPointerUp={cancelLongPress}
                          onPointerLeave={cancelLongPress}
                          onPointerCancel={cancelLongPress}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            cancelLongPress();
                            buzz(14);
                            setContextApp(app);
                          }}
                          onClick={() => handleAppClick(app)}
                          className="flex flex-col items-center rounded-[16px] px-1 py-1.5 transition-colors hover:bg-white/[0.05]"
                          style={{
                            opacity: isHidden ? 0.45 : 1,
                            transform: pressingPkg === app.packageName ? 'scale(0.92)' : undefined,
                          }}
                        >
                          <AppGlyph
                            iconKey={app.iconKey}
                            accentHex={primaryHex}
                            secondaryHex={secondaryHex}
                            size="md"
                            iconScale={settings.iconSize}
                            highlighted={isFav}
                          />
                          <span className="mt-1.5 w-full truncate text-center text-[10.5px] font-medium text-[#E8EAF2]">
                            {app.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Interactive A–Z Scroll Bar */}
              <div
                onPointerDown={handleAlphabetScrub}
                onPointerMove={(e) => {
                  if (e.buttons === 1) handleAlphabetScrub(e);
                }}
                className="flex w-5 shrink-0 flex-col items-center justify-between py-1 text-[8.5px] font-semibold"
                aria-label="A to Z app index"
              >
                {ALPHABET.map((letter) => {
                  const hasLetter = availableLetters.has(letter);
                  const active = activeLetter === letter;
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handleLetterJump(letter)}
                      className="flex h-[17px] w-full items-center justify-center rounded transition-transform"
                      style={{
                        color: active ? '#000000' : hasLetter ? primaryHex : '#4A5060',
                        backgroundColor: active ? primaryHex : 'transparent',
                        transform: active ? 'scale(1.15)' : 'none',
                      }}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>

              {/* Floating Letter Indicator */}
              {activeLetter && (
                <div
                  className="pointer-events-none absolute right-10 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-2xl border text-2xl font-bold text-white backdrop-blur-xl"
                  style={{
                    backgroundColor: 'rgba(10,11,18,0.88)',
                    borderColor: primaryHex,
                    boxShadow: `0 0 24px -6px ${primaryHex}`,
                  }}
                >
                  {activeLetter}
                </div>
              )}
            </div>
          </div>

          {/* EXPANDED FOLDER OVERLAY */}
          {resolvedActiveFolder && (
            <div
              data-no-swipe="true"
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
              onClick={() => setActiveFolder(null)}
            >
              <div
                className="glass-card-strong w-full rounded-[28px] p-5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Folder className="h-4 w-4" style={{ color: primaryHex }} />
                    <h4 className="text-[16px] font-semibold text-[#F5F7FF]">
                      {resolvedActiveFolder.name}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveFolder(null)}
                    className="text-xs font-semibold"
                    style={{ color: primaryHex }}
                  >
                    Done
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {installedApps
                    .filter((a) => resolvedActiveFolder.packages.includes(a.packageName))
                    .map((app) => (
                      <button
                        key={app.packageName}
                        type="button"
                        onClick={() => handleAppClick(app)}
                        className="flex flex-col items-center rounded-2xl py-2 transition-colors hover:bg-white/[0.06]"
                      >
                        <AppGlyph
                          iconKey={app.iconKey}
                          accentHex={primaryHex}
                          secondaryHex={secondaryHex}
                          size="md"
                          iconScale={settings.iconSize}
                        />
                        <span className="mt-1.5 w-full truncate text-center text-[11px] text-[#F2F2F7]">
                          {app.label}
                        </span>
                      </button>
                    ))}
                </div>
                {resolvedActiveFolder.packages.length === 0 && (
                  <p className="py-4 text-center text-xs text-[#8E929D]">
                    Hold any app to add it to this folder.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* CONTROL PANEL (Large rounded tiles, Media Controls, Sliders, Shortcuts) */}
          <div
            data-no-swipe="true"
            className="absolute inset-x-0 top-0 z-40 rounded-b-[34px] border-b bg-[#06070E]/[0.96] px-5 pt-10 pb-5 backdrop-blur-2xl"
            style={{
              borderColor: `${primaryHex}3D`,
              transform: activeSheet === 'controls' ? 'translateY(0%)' : 'translateY(-106%)',
              opacity: activeSheet === 'controls' ? 1 : 0,
              pointerEvents: activeSheet === 'controls' ? 'auto' : 'none',
              transition: `transform ${animMs}ms ${springTiming}, opacity ${animMs}ms ease`,
            }}
          >
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="text-[17px] font-semibold text-[#F5F7FF]">Controls</h3>
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onChangeSheet('home');
                }}
                className="text-[13px] font-semibold"
                style={{ color: primaryHex }}
              >
                Done
              </button>
            </div>

            {/* Large Flashlight & Wallpaper Tiles */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  buzz(12);
                  const next = !settings.flashlightOn;
                  onUpdateSettings({ flashlightOn: next });
                  showToast(next ? 'Flashlight on' : 'Flashlight off');
                }}
                className="flex min-h-[92px] flex-col justify-between rounded-[24px] border p-4 text-left transition-transform hover:scale-[1.015]"
                style={{
                  background: settings.flashlightOn
                    ? `linear-gradient(145deg, ${primaryHex}33, ${secondaryHex}22)`
                    : 'rgba(18,20,30,0.68)',
                  borderColor: settings.flashlightOn ? primaryHex : `${secondaryHex}44`,
                  boxShadow: settings.flashlightOn ? `0 0 22px -8px ${primaryHex}` : 'none',
                }}
              >
                <Flashlight
                  className="h-6 w-6"
                  style={{ color: settings.flashlightOn ? primaryHex : '#F5F7FF' }}
                />
                <div>
                  <div className="text-[14px] font-semibold text-[#F5F7FF]">Flashlight</div>
                  <div className="text-[11px] text-[#9CA3B2]">
                    {settings.flashlightOn ? 'Active' : 'Off'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  buzz(10);
                  onChangeSheet('wallpaper');
                }}
                className="glass-card flex min-h-[92px] flex-col justify-between rounded-[24px] p-4 text-left transition-transform hover:scale-[1.015]"
              >
                <Palette className="h-6 w-6" style={{ color: secondaryHex }} />
                <div>
                  <div className="text-[14px] font-semibold text-[#F5F7FF]">Wallpapers</div>
                  <div className="text-[11px] text-[#9CA3B2]">8 styles + photo</div>
                </div>
              </button>
            </div>

            {/* Media Controls Tile */}
            <div className="glass-card mt-2.5 rounded-[24px] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold text-[#F5F7FF]">
                    {currentTrack.title}
                  </div>
                  <div className="truncate text-[11px] text-[#9CA3B2]">
                    {currentTrack.artist} · {settings.mediaPlaying ? 'Playing' : 'Paused'}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous track"
                    onClick={() => {
                      buzz(8);
                      setMediaProgressSec(0);
                      onUpdateSettings({
                        mediaTrackIndex:
                          (settings.mediaTrackIndex - 1 + MEDIA_TRACKS.length) %
                          MEDIA_TRACKS.length,
                      });
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#DCE0EC] hover:bg-white/[0.08]"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={settings.mediaPlaying ? 'Pause' : 'Play'}
                    onClick={() => {
                      buzz(10);
                      onUpdateSettings({ mediaPlaying: !settings.mediaPlaying });
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-black transition-transform active:scale-95"
                    style={{
                      background: `linear-gradient(135deg, ${primaryHex}, ${secondaryHex})`,
                    }}
                  >
                    {settings.mediaPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Next track"
                    onClick={() => {
                      buzz(8);
                      setMediaProgressSec(0);
                      onUpdateSettings({
                        mediaTrackIndex: (settings.mediaTrackIndex + 1) % MEDIA_TRACKS.length,
                      });
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#DCE0EC] hover:bg-white/[0.08]"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${trackPct}%`,
                    background: `linear-gradient(90deg, ${secondaryHex}, ${primaryHex})`,
                  }}
                />
              </div>
            </div>

            {/* Brightness Slider Card */}
            <div className="glass-card mt-2.5 rounded-[22px] p-3.5">
              <div className="mb-2 flex items-center justify-between text-[12.5px]">
                <span className="inline-flex items-center gap-2 font-medium text-[#F5F7FF]">
                  <Sun className="h-4 w-4" style={{ color: primaryHex }} />
                  Brightness
                </span>
                <span className="tabular-nums text-[11px] text-[#9CA3B2]">
                  {Math.round(settings.brightness * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={1}
                step={0.01}
                value={settings.brightness}
                onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
                className="amoled-slider"
                aria-label="Brightness"
              />
            </div>

            {/* Volume Slider Card */}
            <div className="glass-card mt-2.5 rounded-[22px] p-3.5">
              <div className="mb-2 flex items-center justify-between text-[12.5px]">
                <button
                  type="button"
                  onClick={() => {
                    buzz(8);
                    onUpdateSettings({ isMuted: !settings.isMuted });
                  }}
                  className="inline-flex items-center gap-2 font-medium text-[#F5F7FF]"
                >
                  {settings.isMuted || settings.volume === 0 ? (
                    <VolumeX className="h-4 w-4 text-[#8E929D]" />
                  ) : (
                    <Volume2 className="h-4 w-4" style={{ color: secondaryHex }} />
                  )}
                  Volume
                </button>
                <span className="tabular-nums text-[11px] text-[#9CA3B2]">
                  {Math.round(effectiveVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={effectiveVolume}
                onChange={(e) =>
                  onUpdateSettings({ volume: Number(e.target.value), isMuted: false })
                }
                className="amoled-slider"
                aria-label="Volume"
              />
            </div>

            {/* Settings Shortcuts Row */}
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onUpdateSettings({ wifiEnabled: !settings.wifiEnabled });
                  showToast('Wi-Fi settings shortcut');
                }}
                className="glass-card flex flex-col items-center gap-1 rounded-[18px] py-3 text-[11px] font-medium"
                style={{
                  borderColor: settings.wifiEnabled ? `${primaryHex}77` : `${secondaryHex}30`,
                }}
              >
                <Wifi
                  className="h-4 w-4"
                  style={{ color: settings.wifiEnabled ? primaryHex : '#8E929D' }}
                />
                <span>Wi-Fi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onUpdateSettings({ bluetoothEnabled: !settings.bluetoothEnabled });
                  showToast('Bluetooth settings shortcut');
                }}
                className="glass-card flex flex-col items-center gap-1 rounded-[18px] py-3 text-[11px] font-medium"
                style={{
                  borderColor: settings.bluetoothEnabled ? `${primaryHex}77` : `${secondaryHex}30`,
                }}
              >
                <Bluetooth
                  className="h-4 w-4"
                  style={{ color: settings.bluetoothEnabled ? primaryHex : '#8E929D' }}
                />
                <span>BT</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  showToast('System battery settings');
                }}
                className="glass-card flex flex-col items-center gap-1 rounded-[18px] py-3 text-[11px] font-medium text-[#F5F7FF]"
              >
                <BatteryCharging className="h-4 w-4" style={{ color: secondaryHex }} />
                <span>Battery</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onChangeSheet('settings');
                }}
                className="glass-card flex flex-col items-center gap-1 rounded-[18px] py-3 text-[11px] font-medium text-[#F5F7FF]"
              >
                <SlidersHorizontal className="h-4 w-4" style={{ color: primaryHex }} />
                <span>Tune</span>
              </button>
            </div>
          </div>

          {/* WALLPAPERS SHEET (8 Code-Drawn + Gallery Photo + Dim + Blur) */}
          <div
            data-no-swipe="true"
            className="absolute inset-x-0 bottom-0 z-40 rounded-t-[32px] border-t bg-[#070810]/[0.96] p-5 pb-7 backdrop-blur-2xl"
            style={{
              borderColor: `${secondaryHex}44`,
              transform: activeSheet === 'wallpaper' ? 'translateY(0%)' : 'translateY(106%)',
              opacity: activeSheet === 'wallpaper' ? 1 : 0,
              pointerEvents: activeSheet === 'wallpaper' ? 'auto' : 'none',
              transition: `transform ${animMs}ms ${springTiming}, opacity ${animMs}ms ease`,
            }}
          >
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="text-[17px] font-semibold text-[#F5F7FF]">Wallpapers</h3>
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onChangeSheet('home');
                }}
                className="text-[13px] font-semibold"
                style={{ color: primaryHex }}
              >
                Done
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onUpdateSettings({ wallpaperMode: 'black' });
                }}
                className="h-12 rounded-[14px] border bg-black px-3 text-left text-[12px] font-semibold text-[#F5F7FF]"
                style={{
                  borderColor:
                    settings.wallpaperMode === 'black' ? primaryHex : 'rgba(255,255,255,0.16)',
                }}
              >
                Pure Black
              </button>
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onPickPhotoClick();
                }}
                className="h-12 rounded-[14px] px-3 text-[12.5px] font-semibold text-black"
                style={{
                  background: `linear-gradient(135deg, ${primaryHex}, ${secondaryHex})`,
                }}
              >
                Gallery Photo
              </button>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {PROCEDURAL_WALLPAPERS.map((wp) => {
                const selected =
                  settings.wallpaperMode === 'procedural' &&
                  settings.proceduralWallpaperId === wp.id;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => {
                      buzz(8);
                      onUpdateSettings({
                        wallpaperMode: 'procedural',
                        proceduralWallpaperId: wp.id,
                      });
                    }}
                    className="relative h-14 overflow-hidden rounded-[12px] border text-left"
                    style={{
                      borderColor: selected ? primaryHex : 'rgba(255,255,255,0.14)',
                      boxShadow: selected ? `0 0 12px -4px ${primaryHex}` : 'none',
                    }}
                  >
                    <ProceduralWallpaper
                      wallpaperId={wp.id}
                      primaryHex={primaryHex}
                      secondaryHex={secondaryHex}
                      animate={false}
                      className="absolute inset-0"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-1.5 pt-2 pb-1 text-[9.5px] font-medium text-[#F5F7FF]">
                      {wp.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[12px]">
                  <span className="text-[#E0E4EE]">Dim overlay</span>
                  <span className="tabular-nums text-[#9CA3B2]">
                    {Math.round(settings.wallpaperDim * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.9}
                  step={0.02}
                  value={settings.wallpaperDim}
                  onChange={(e) => onUpdateSettings({ wallpaperDim: Number(e.target.value) })}
                  className="amoled-slider"
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[12px]">
                  <span className="text-[#E0E4EE]">Wallpaper blur</span>
                  <span className="tabular-nums text-[#9CA3B2]">{settings.wallpaperBlur} px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  step={1}
                  value={settings.wallpaperBlur}
                  onChange={(e) => onUpdateSettings({ wallpaperBlur: Number(e.target.value) })}
                  className="amoled-slider"
                />
              </div>
            </div>
          </div>

          {/* LAUNCHER SETTINGS SHEET (Accent, Icon Size, Grid Size, Animation Speed, Haptics) */}
          <div
            data-no-swipe="true"
            className="absolute inset-x-0 bottom-0 z-40 rounded-t-[32px] border-t bg-[#070810]/[0.97] p-5 pb-7 backdrop-blur-2xl"
            style={{
              borderColor: `${primaryHex}44`,
              transform: activeSheet === 'settings' ? 'translateY(0%)' : 'translateY(106%)',
              opacity: activeSheet === 'settings' ? 1 : 0,
              pointerEvents: activeSheet === 'settings' ? 'auto' : 'none',
              transition: `transform ${animMs}ms ${springTiming}, opacity ${animMs}ms ease`,
            }}
          >
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4" style={{ color: primaryHex }} />
                <h3 className="text-[17px] font-semibold text-[#F5F7FF]">Launcher Settings</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  buzz(8);
                  onChangeSheet('home');
                }}
                className="text-[13px] font-semibold"
                style={{ color: primaryHex }}
              >
                Done
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[12px] text-[#B8C0D0]">Greeting name</label>
                <input
                  type="text"
                  value={settings.greetingName}
                  maxLength={24}
                  onChange={(e) => onUpdateSettings({ greetingName: e.target.value })}
                  className="h-10 w-full rounded-xl border bg-white/[0.04] px-3 text-[13.5px] text-[#F5F7FF] focus:outline-none"
                  style={{ borderColor: `${secondaryHex}44` }}
                />
              </div>

              <div>
                <div className="mb-1.5 text-[12px] text-[#B8C0D0]">Accent palette</div>
                <div className="flex gap-2.5">
                  {ACCENT_PRESETS.map((preset) => {
                    const active = preset.id === settings.accentId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        title={preset.label}
                        onClick={() => {
                          buzz(8);
                          onUpdateSettings({ accentId: preset.id });
                        }}
                        className="h-7 w-7 rounded-full transition-transform hover:scale-110"
                        style={{
                          background: `linear-gradient(135deg, ${preset.hex}, ${preset.secondaryHex})`,
                          boxShadow: active
                            ? `0 0 0 2px #070810, 0 0 0 4px ${preset.hex}`
                            : 'none',
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="mb-1.5 text-[12px] text-[#B8C0D0]">Icon size</div>
                  <div className="flex gap-1 rounded-xl bg-white/[0.05] p-1">
                    {(['small', 'medium', 'large'] as IconSizeOption[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          buzz(6);
                          onUpdateSettings({ iconSize: sz });
                        }}
                        className="flex-1 rounded-lg py-1.5 text-[11px] font-medium capitalize transition-colors"
                        style={{
                          backgroundColor:
                            settings.iconSize === sz ? `${primaryHex}2A` : 'transparent',
                          color: settings.iconSize === sz ? primaryHex : '#9CA3B2',
                        }}
                      >
                        {sz[0].toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 text-[12px] text-[#B8C0D0]">Drawer grid</div>
                  <div className="flex gap-1 rounded-xl bg-white/[0.05] p-1">
                    {([3, 4, 5] as GridColumnsOption[]).map((cols) => (
                      <button
                        key={cols}
                        type="button"
                        onClick={() => {
                          buzz(6);
                          onUpdateSettings({ gridColumns: cols });
                        }}
                        className="flex-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors"
                        style={{
                          backgroundColor:
                            settings.gridColumns === cols ? `${secondaryHex}30` : 'transparent',
                          color: settings.gridColumns === cols ? '#F5F7FF' : '#9CA3B2',
                        }}
                      >
                        {cols}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[12px] text-[#B8C0D0]">Animation speed</div>
                <div className="grid grid-cols-4 gap-1 rounded-xl bg-white/[0.05] p-1">
                  {(['instant', 'fast', 'normal', 'smooth'] as AnimationSpeedOption[]).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => {
                        buzz(6);
                        onUpdateSettings({ animationSpeed: spd });
                      }}
                      className="rounded-lg py-1.5 text-[10.5px] font-medium capitalize transition-colors"
                      style={{
                        backgroundColor:
                          settings.animationSpeed === spd ? `${primaryHex}2A` : 'transparent',
                        color: settings.animationSpeed === spd ? primaryHex : '#9CA3B2',
                      }}
                    >
                      {spd}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[13px] text-[#E0E4EE]">Light vibration on taps</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.hapticsEnabled}
                  onClick={() => onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
                  className="relative h-6 w-11 rounded-full transition-colors"
                  style={{
                    background: settings.hapticsEnabled
                      ? `linear-gradient(90deg, ${secondaryHex}, ${primaryHex})`
                      : 'rgba(255,255,255,0.16)',
                  }}
                >
                  <span
                    className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-[#07070B] transition-transform"
                    style={{
                      transform: settings.hapticsEnabled ? 'translateX(20px)' : 'translateX(0px)',
                    }}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* LONG-PRESS APP CONTEXT MENU */}
          {contextApp && (
            <div
              data-no-swipe="true"
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/72 px-6 backdrop-blur-sm"
              onClick={() => setContextApp(null)}
            >
              <div
                className="glass-card-strong w-full rounded-[28px] p-5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3.5 flex items-center gap-3 border-b border-white/[0.08] pb-3.5">
                  <AppGlyph
                    iconKey={contextApp.iconKey}
                    accentHex={primaryHex}
                    secondaryHex={secondaryHex}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[16px] font-semibold text-[#F5F7FF]">
                      {contextApp.label}
                    </div>
                    <div className="truncate text-[11px] text-[#98A0B2]">
                      {contextApp.packageName}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      buzz(10);
                      onToggleFavorite(contextApp.packageName);
                      const already = settings.favoritePackages.includes(contextApp.packageName);
                      showToast(
                        already ? `Removed from favorites` : `Added ${contextApp.label} to favorites`,
                      );
                      setContextApp(null);
                    }}
                    className="flex min-h-[42px] items-center gap-3 rounded-[14px] px-3 text-[13.5px] font-medium text-[#F5F7FF] hover:bg-white/[0.07]"
                  >
                    <Star
                      className="h-[17px] w-[17px]"
                      style={{
                        color: settings.favoritePackages.includes(contextApp.packageName)
                          ? primaryHex
                          : '#F5F7FF',
                      }}
                    />
                    {settings.favoritePackages.includes(contextApp.packageName)
                      ? 'Remove from favorites'
                      : 'Add to favorites'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      buzz(10);
                      onToggleHidden(contextApp.packageName);
                      const hidden = settings.hiddenPackages.includes(contextApp.packageName);
                      showToast(hidden ? `Unhid ${contextApp.label}` : `Hid ${contextApp.label}`);
                      setContextApp(null);
                    }}
                    className="flex min-h-[42px] items-center gap-3 rounded-[14px] px-3 text-[13.5px] font-medium text-[#F5F7FF] hover:bg-white/[0.07]"
                  >
                    {settings.hiddenPackages.includes(contextApp.packageName) ? (
                      <Eye className="h-[17px] w-[17px]" />
                    ) : (
                      <EyeOff className="h-[17px] w-[17px]" />
                    )}
                    {settings.hiddenPackages.includes(contextApp.packageName)
                      ? 'Show in drawer'
                      : 'Hide app'}
                  </button>

                  {settings.folders.slice(0, 2).map((folder) => {
                    const inside = folder.packages.includes(contextApp.packageName);
                    return (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => {
                          buzz(8);
                          onToggleAppInFolder(folder.id, contextApp.packageName);
                          showToast(
                            inside ? `Removed from ${folder.name}` : `Added to ${folder.name}`,
                          );
                          setContextApp(null);
                        }}
                        className="flex min-h-[42px] items-center gap-3 rounded-[14px] px-3 text-[13.5px] font-medium text-[#F5F7FF] hover:bg-white/[0.07]"
                      >
                        <Plus className="h-[17px] w-[17px]" style={{ color: secondaryHex }} />
                        {inside ? `Remove from ${folder.name}` : `Add to ${folder.name}`}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setAppInfoModal(contextApp);
                      setContextApp(null);
                    }}
                    className="flex min-h-[42px] items-center gap-3 rounded-[14px] px-3 text-[13.5px] font-medium text-[#F5F7FF] hover:bg-white/[0.07]"
                  >
                    <Info className="h-[17px] w-[17px]" />
                    App info
                  </button>

                  {!contextApp.dockSlot && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmUninstallApp(contextApp);
                        setContextApp(null);
                      }}
                      className="flex min-h-[42px] items-center gap-3 rounded-[14px] px-3 text-[13.5px] font-medium text-[#FCA5A5] hover:bg-red-500/10"
                    >
                      <Trash2 className="h-[17px] w-[17px]" />
                      Uninstall
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* APP INFO SHEET */}
          {appInfoModal && (
            <div
              data-no-swipe="true"
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 px-6 backdrop-blur-sm"
              onClick={() => setAppInfoModal(null)}
            >
              <div
                className="glass-card-strong w-full rounded-[28px] p-5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 flex items-center gap-3">
                  <AppGlyph
                    iconKey={appInfoModal.iconKey}
                    accentHex={primaryHex}
                    secondaryHex={secondaryHex}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <h4 className="truncate text-[17px] font-semibold text-[#F5F7FF]">
                      {appInfoModal.label}
                    </h4>
                    <p className="text-[12px] text-[#98A0B2]">Version {appInfoModal.version}</p>
                  </div>
                </div>
                <div className="space-y-3 border-t border-white/[0.08] pt-4 text-[13px]">
                  <div>
                    <div className="text-[11px] text-[#8E929D]">Package</div>
                    <div className="mt-0.5 break-all font-mono text-[12px] text-[#DCE0EC]">
                      {appInfoModal.packageName}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-[11px] text-[#8E929D]">Category</div>
                      <div className="mt-0.5 text-[#F5F7FF]">{appInfoModal.category}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#8E929D]">Storage</div>
                      <div className="mt-0.5 tabular-nums text-[#F5F7FF]">
                        {appInfoModal.sizeMb}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#8E929D]">Permissions</div>
                    <div className="mt-0.5 text-[#C9CDD6]">
                      {appInfoModal.permissions.join(' · ')}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAppInfoModal(null)}
                  className="mt-5 h-10 w-full rounded-[14px] bg-white/10 text-[13px] font-semibold text-[#F5F7FF] hover:bg-white/15"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* UNINSTALL CONFIRMATION */}
          {confirmUninstallApp && (
            <div
              data-no-swipe="true"
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 px-6 backdrop-blur-sm"
              onClick={() => setConfirmUninstallApp(null)}
            >
              <div
                className="glass-card-strong w-full rounded-[28px] p-5"
                onClick={(e) => e.stopPropagation()}
              >
                <h4 className="text-[17px] font-semibold text-[#F5F7FF]">
                  Uninstall {confirmUninstallApp.label}?
                </h4>
                <p className="mt-2 text-[13px] leading-relaxed text-[#9A9EA8]">
                  Opens Android’s native uninstall confirmation safely via Intent.ACTION_DELETE.
                </p>
                <div className="mt-5 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmUninstallApp(null)}
                    className="h-10 flex-1 rounded-[14px] bg-white/10 text-[13px] font-semibold text-[#F5F7FF]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      buzz(14);
                      onUninstallApp(confirmUninstallApp.packageName);
                      showToast(`Uninstalled ${confirmUninstallApp.label}`);
                      setConfirmUninstallApp(null);
                    }}
                    className="h-10 flex-1 rounded-[14px] bg-red-500/20 text-[13px] font-semibold text-[#FCA5A5]"
                  >
                    Uninstall
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Brightness dim layer */}
          <div
            className="pointer-events-none absolute inset-0 z-[55] transition-opacity duration-150"
            style={{
              backgroundColor: '#000000',
              opacity: Math.max(0, 1 - settings.brightness) * 0.78,
            }}
          />

          {/* Subtle Action Toast */}
          {toast && (
            <div className="pointer-events-none absolute inset-x-0 bottom-24 z-[60] flex justify-center px-6">
              <div
                className="rounded-full border bg-[#0E101A]/94 px-4 py-1.5 text-[11.5px] font-medium text-[#F5F7FF] backdrop-blur-xl"
                style={{ borderColor: `${primaryHex}55` }}
              >
                {toast}
              </div>
            </div>
          )}

          {/* Bottom Android Gesture Pill */}
          <div className="pointer-events-none absolute inset-x-0 bottom-2 z-[52] flex justify-center">
            <div
              className="h-[4px] w-[112px] rounded-full opacity-55"
              style={{ background: `linear-gradient(90deg, ${secondaryHex}, ${primaryHex})` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
