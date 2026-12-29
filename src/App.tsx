import { Download, ImagePlus, RotateCcw } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CodeBrowser } from './components/CodeBrowser';
import { PhoneLauncher, type ActiveSheet } from './components/PhoneLauncher';
import { ProceduralWallpaper } from './components/ProceduralWallpaper';
import { SetupGuide } from './components/SetupGuide';
import {
  ACCENT_PRESETS,
  DEFAULT_SETTINGS,
  INSTALLED_APPS,
  loadLauncherSettings,
  PROCEDURAL_WALLPAPERS,
  saveLauncherSettings,
  triggerHaptic,
  type AnimationSpeedOption,
  type GridColumnsOption,
  type IconSizeOption,
  type LauncherSettings,
} from './data/launcherConfig';
import { downloadAndroidProjectZip } from './utils/exportProjectZip';

type StudioTab = 'preview' | 'code' | 'setup';

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [settings, setSettings] = useState<LauncherSettings>(() => loadLauncherSettings());
  const [activeTab, setActiveTab] = useState<StudioTab>('preview');
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('home');
  const [isDownloading, setIsDownloading] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const accentPreset = useMemo(
    () => ACCENT_PRESETS.find((p) => p.id === settings.accentId) ?? ACCENT_PRESETS[0],
    [settings.accentId],
  );
  const accentHex = accentPreset.hex;
  const secondaryHex = accentPreset.secondaryHex;

  useEffect(() => {
    document.documentElement.style.setProperty('--launcher-accent', accentHex);
    document.documentElement.style.setProperty('--launcher-secondary', secondaryHex);
  }, [accentHex, secondaryHex]);

  useEffect(() => {
    saveLauncherSettings(settings);
  }, [settings]);

  const updateSettings = (patch: Partial<LauncherSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleFavorite = (packageName: string) => {
    setSettings((prev) => {
      const exists = prev.favoritePackages.includes(packageName);
      if (exists) {
        return {
          ...prev,
          favoritePackages: prev.favoritePackages.filter((p) => p !== packageName),
        };
      }
      const next = [...prev.favoritePackages];
      if (next.length >= 4) next.pop();
      next.push(packageName);
      return { ...prev, favoritePackages: next };
    });
  };

  const handleToggleHidden = (packageName: string) => {
    setSettings((prev) => {
      const isHidden = prev.hiddenPackages.includes(packageName);
      if (isHidden) {
        return {
          ...prev,
          hiddenPackages: prev.hiddenPackages.filter((p) => p !== packageName),
        };
      }
      return {
        ...prev,
        hiddenPackages: [...prev.hiddenPackages, packageName],
        favoritePackages: prev.favoritePackages.filter((p) => p !== packageName),
      };
    });
  };

  const handleUninstallApp = (packageName: string) => {
    setSettings((prev) => ({
      ...prev,
      uninstalledPackages: [...prev.uninstalledPackages, packageName],
      favoritePackages: prev.favoritePackages.filter((p) => p !== packageName),
      hiddenPackages: prev.hiddenPackages.filter((p) => p !== packageName),
      folders: prev.folders.map((f) => ({
        ...f,
        packages: f.packages.filter((p) => p !== packageName),
      })),
    }));
  };

  const handleCreateFolder = (name: string, initialPkg?: string) => {
    const clean = name.trim();
    if (!clean) return;
    setSettings((prev) => ({
      ...prev,
      folders: [
        ...prev.folders,
        {
          id: `folder_${Date.now()}`,
          name: clean,
          packages: initialPkg ? [initialPkg] : [],
        },
      ],
    }));
  };

  const handleToggleAppInFolder = (folderId: string, packageName: string) => {
    setSettings((prev) => ({
      ...prev,
      folders: prev.folders.map((f) => {
        if (f.id !== folderId) return f;
        const exists = f.packages.includes(packageName);
        return {
          ...f,
          packages: exists
            ? f.packages.filter((p) => p !== packageName)
            : [...f.packages, packageName],
        };
      }),
    }));
  };

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      updateSettings({
        wallpaperMode: 'photo',
        customPhotoDataUrl: dataUrl,
      });
    } catch {
      setExportNotice('Could not load that image file.');
      setTimeout(() => setExportNotice(null), 2600);
    }
  };

  const handleDownloadZip = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const count = await downloadAndroidProjectZip(accentHex, secondaryHex);
      setExportNotice(`Downloaded ${count} Android project files.`);
      setTimeout(() => setExportNotice(null), 3000);
    } catch {
      setExportNotice('Could not generate ZIP archive.');
      setTimeout(() => setExportNotice(null), 3000);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleResetAll = () => {
    triggerHaptic(settings.hapticsEnabled, 12);
    setSettings(DEFAULT_SETTINGS);
    setActiveSheet('home');
  };

  const sheetButtons: { id: ActiveSheet; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'drawer', label: 'App Drawer' },
    { id: 'controls', label: 'Controls' },
    { id: 'wallpaper', label: 'Wallpapers' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-[#030305] text-[#F2F2F7]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoSelected}
      />

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#030305]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-6">
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className="shrink-0 whitespace-nowrap text-[17px] font-semibold tracking-tight text-[#F5F7FF]"
          >
            Nocturne
          </button>

          <nav className="flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-5 transition-colors ${
                activeTab === 'preview'
                  ? 'text-[#F5F7FF]'
                  : 'border-transparent text-[#8E929D] hover:text-[#E2E5EC]'
              }`}
              style={activeTab === 'preview' ? { borderColor: accentHex } : undefined}
            >
              Preview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-5 transition-colors ${
                activeTab === 'code'
                  ? 'text-[#F5F7FF]'
                  : 'border-transparent text-[#8E929D] hover:text-[#E2E5EC]'
              }`}
              style={activeTab === 'code' ? { borderColor: accentHex } : undefined}
            >
              Kotlin Code
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('setup')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-5 transition-colors ${
                activeTab === 'setup'
                  ? 'text-[#F5F7FF]'
                  : 'border-transparent text-[#8E929D] hover:text-[#E2E5EC]'
              }`}
              style={activeTab === 'setup' ? { borderColor: accentHex } : undefined}
            >
              Manifest & Setup
            </button>
          </nav>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isDownloading}
            className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 text-xs font-semibold text-black transition-transform duration-150 hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            style={{ background: `linear-gradient(135deg, ${accentHex}, ${secondaryHex})` }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isDownloading ? 'Exporting…' : 'Download ZIP'}</span>
          </button>
        </div>
      </header>

      <main>
        {activeTab === 'preview' && (
          <div className="mx-auto grid max-w-[1200px] items-start gap-12 px-6 py-10 lg:grid-cols-[404px_1fr] lg:gap-16 lg:py-12">
            {/* Left: Interactive AMOLED Phone */}
            <PhoneLauncher
              settings={settings}
              apps={INSTALLED_APPS}
              activeSheet={activeSheet}
              onChangeSheet={setActiveSheet}
              onUpdateSettings={updateSettings}
              onPickPhotoClick={() => fileInputRef.current?.click()}
              onToggleFavorite={handleToggleFavorite}
              onToggleHidden={handleToggleHidden}
              onUninstallApp={handleUninstallApp}
              onCreateFolder={handleCreateFolder}
              onToggleAppInFolder={handleToggleAppInFolder}
            />

            {/* Right: Companion Studio Rail */}
            <div className="flex flex-col lg:pt-2">
              <div className="border-b border-white/[0.08] pb-6">
                <h1
                  className="text-3xl font-semibold tracking-tight text-[#F5F7FF] sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  Neon AMOLED launcher built for {settings.greetingName || 'Theophilux'}
                </h1>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#9A9EA8]">
                  Double-tap the home screen or swipe down for controls and media, swipe up for the
                  A–Z drawer and folders, or hold any icon for quick actions.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#8E929D]">
                  <span>{settings.favoritePackages.length} favorites</span>
                  <span aria-hidden="true">·</span>
                  <span>{settings.folders.length} folders</span>
                  <span aria-hidden="true">·</span>
                  <span>{settings.hiddenPackages.length} hidden</span>
                  <span aria-hidden="true">·</span>
                  <span>8 code-drawn wallpapers</span>
                </div>
              </div>

              {/* Screen View Switcher */}
              <div className="border-b border-white/[0.08] py-6">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#F5F7FF]">Screen view</h2>
                  <span className="text-xs text-[#7F8491]">Double-tap, swipe, or jump here</span>
                </div>
                <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-white/[0.04] p-1">
                  {sheetButtons.map((btn) => {
                    const active = activeSheet === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic(settings.hapticsEnabled, 8);
                          setActiveSheet(btn.id);
                        }}
                        className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-white/[0.12] text-[#F5F7FF]'
                            : 'text-[#8E929D] hover:text-[#E2E5EC]'
                        }`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wallpapers Gallery (Pure Black + 8 Procedural + Photo + Dim & Blur) */}
              <div className="border-b border-white/[0.08] py-6">
                <div className="mb-3.5 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#F5F7FF]">Wallpapers</h2>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                    style={{ color: accentHex }}
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Upload photo
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  <button
                    type="button"
                    onClick={() => updateSettings({ wallpaperMode: 'black' })}
                    className="flex h-14 flex-col justify-end rounded-xl border bg-black p-2 text-left text-[10.5px] font-medium text-[#F5F7FF] transition-transform hover:scale-[1.02]"
                    style={{
                      borderColor:
                        settings.wallpaperMode === 'black' ? accentHex : 'rgba(255,255,255,0.14)',
                    }}
                  >
                    Black
                  </button>

                  {PROCEDURAL_WALLPAPERS.map((wp) => {
                    const selected =
                      settings.wallpaperMode === 'procedural' &&
                      settings.proceduralWallpaperId === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() =>
                          updateSettings({
                            wallpaperMode: 'procedural',
                            proceduralWallpaperId: wp.id,
                          })
                        }
                        className="relative h-14 overflow-hidden rounded-xl border text-left transition-transform hover:scale-[1.02]"
                        style={{
                          borderColor: selected ? accentHex : 'rgba(255,255,255,0.12)',
                          boxShadow: selected ? `0 0 14px -5px ${accentHex}` : 'none',
                        }}
                      >
                        <ProceduralWallpaper
                          wallpaperId={wp.id}
                          primaryHex={accentHex}
                          secondaryHex={secondaryHex}
                          animate={false}
                          className="absolute inset-0"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-2 pt-3 pb-1 text-[10px] font-medium text-[#F5F7FF]">
                          {wp.label}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() =>
                      settings.customPhotoDataUrl
                        ? updateSettings({ wallpaperMode: 'photo' })
                        : fileInputRef.current?.click()
                    }
                    className="relative flex h-14 flex-col justify-end overflow-hidden rounded-xl border bg-white/[0.04] p-2 text-left text-[10.5px] font-medium text-[#F5F7FF] transition-transform hover:scale-[1.02]"
                    style={{
                      borderColor:
                        settings.wallpaperMode === 'photo' ? accentHex : 'rgba(255,255,255,0.12)',
                    }}
                  >
                    {settings.customPhotoDataUrl && (
                      <>
                        <img
                          src={settings.customPhotoDataUrl}
                          alt="Uploaded gallery thumbnail"
                          className="absolute inset-0 h-full w-full object-cover opacity-75"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
                      </>
                    )}
                    <span className="relative z-10">
                      {settings.customPhotoDataUrl ? 'Photo' : 'Gallery'}
                    </span>
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-[#C7CBD4]">Dim overlay</span>
                      <span className="tabular-nums text-[#8E929D]">
                        {Math.round(settings.wallpaperDim * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.9}
                      step={0.02}
                      value={settings.wallpaperDim}
                      onChange={(e) => updateSettings({ wallpaperDim: Number(e.target.value) })}
                      className="amoled-slider"
                      aria-label="Wallpaper dim slider"
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-[#C7CBD4]">Wallpaper blur</span>
                      <span className="tabular-nums text-[#8E929D]">
                        {settings.wallpaperBlur} px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      step={1}
                      value={settings.wallpaperBlur}
                      onChange={(e) => updateSettings({ wallpaperBlur: Number(e.target.value) })}
                      className="amoled-slider"
                      aria-label="Wallpaper blur slider"
                    />
                  </div>
                </div>
              </div>

              {/* Appearance & Tuning */}
              <div className="border-b border-white/[0.08] py-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-[#F5F7FF]">Accent palette</h2>
                    <p className="mt-0.5 text-xs text-[#8E929D]">
                      Syncs preview glowing borders and exported Theme.kt
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {ACCENT_PRESETS.map((preset) => {
                      const active = preset.id === settings.accentId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => updateSettings({ accentId: preset.id })}
                          title={preset.label}
                          aria-label={`Set accent palette to ${preset.label}`}
                          className="h-7 w-7 rounded-full transition-transform duration-150 hover:scale-110"
                          style={{
                            background: `linear-gradient(135deg, ${preset.hex}, ${preset.secondaryHex})`,
                            boxShadow: active
                              ? `0 0 0 2px #030305, 0 0 0 4px ${preset.hex}`
                              : 'none',
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  <div>
                    <div className="mb-1.5 text-xs text-[#8E929D]">Icon size</div>
                    <div className="flex gap-1 rounded-xl bg-white/[0.04] p-1">
                      {(['small', 'medium', 'large'] as IconSizeOption[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => updateSettings({ iconSize: sz })}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] font-medium capitalize transition-colors ${
                            settings.iconSize === sz
                              ? 'bg-white/[0.12] text-[#F5F7FF]'
                              : 'text-[#8E929D] hover:text-white'
                          }`}
                        >
                          {sz[0].toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-xs text-[#8E929D]">Drawer grid</div>
                    <div className="flex gap-1 rounded-xl bg-white/[0.04] p-1">
                      {([3, 4, 5] as GridColumnsOption[]).map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => updateSettings({ gridColumns: cols })}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                            settings.gridColumns === cols
                              ? 'bg-white/[0.12] text-[#F5F7FF]'
                              : 'text-[#8E929D] hover:text-white'
                          }`}
                        >
                          {cols} cols
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-xs text-[#8E929D]">Animation speed</div>
                    <div className="flex gap-1 rounded-xl bg-white/[0.04] p-1">
                      {(['instant', 'fast', 'normal', 'smooth'] as AnimationSpeedOption[]).map(
                        (spd) => (
                          <button
                            key={spd}
                            type="button"
                            onClick={() => updateSettings({ animationSpeed: spd })}
                            className={`flex-1 rounded-lg py-1.5 text-[10px] font-medium capitalize transition-colors ${
                              settings.animationSpeed === spd
                                ? 'bg-white/[0.12] text-[#F5F7FF]'
                                : 'text-[#8E929D] hover:text-white'
                            }`}
                          >
                            {spd === 'instant' ? 'Off' : spd.slice(0, 4)}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[#C7CBD4]">24-hour clock</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.use24HourClock}
                      onClick={() => updateSettings({ use24HourClock: !settings.use24HourClock })}
                      className="relative h-6 w-11 rounded-full transition-colors"
                      style={{
                        background: settings.use24HourClock
                          ? `linear-gradient(90deg, ${secondaryHex}, ${accentHex})`
                          : 'rgba(255,255,255,0.16)',
                      }}
                    >
                      <span
                        className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-[#030305] transition-transform"
                        style={{
                          transform: settings.use24HourClock
                            ? 'translateX(20px)'
                            : 'translateX(0px)',
                        }}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[#C7CBD4]">Tap vibration</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.hapticsEnabled}
                      onClick={() => updateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
                      className="relative h-6 w-11 rounded-full transition-colors"
                      style={{
                        background: settings.hapticsEnabled
                          ? `linear-gradient(90deg, ${secondaryHex}, ${accentHex})`
                          : 'rgba(255,255,255,0.16)',
                      }}
                    >
                      <span
                        className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-[#030305] transition-transform"
                        style={{
                          transform: settings.hapticsEnabled
                            ? 'translateX(20px)'
                            : 'translateX(0px)',
                        }}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Project Links & Reset */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('code')}
                    className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border border-white/12 bg-white/[0.04] px-4 text-sm font-medium text-[#F5F7FF] transition-colors hover:bg-white/[0.08]"
                  >
                    Browse Kotlin files
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('setup')}
                    className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl px-3 text-sm font-medium text-[#9A9EA8] transition-colors hover:text-[#F5F7FF]"
                  >
                    Manifest & permissions
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex h-9 items-center gap-1.5 text-xs font-medium text-[#8E929D] transition-colors hover:text-[#F5F7FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset defaults
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <CodeBrowser
            accentHex={accentHex}
            secondaryHex={secondaryHex}
            onDownloadZip={handleDownloadZip}
            isDownloading={isDownloading}
          />
        )}

        {activeTab === 'setup' && (
          <SetupGuide
            accentHex={accentHex}
            onDownloadZip={handleDownloadZip}
            isDownloading={isDownloading}
          />
        )}
      </main>

      {exportNotice && (
        <div
          className="fixed right-6 bottom-6 z-50 rounded-xl border bg-[#0C0E18]/95 px-4 py-3 text-sm font-medium text-[#F5F7FF] backdrop-blur-xl"
          style={{ borderColor: `${accentHex}55` }}
        >
          {exportNotice}
        </div>
      )}
    </div>
  );
}
