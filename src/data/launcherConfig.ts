export type WallpaperMode = 'black' | 'procedural' | 'photo';
export type IconSizeOption = 'small' | 'medium' | 'large';
export type AnimationSpeedOption = 'instant' | 'fast' | 'normal' | 'smooth';
export type GridColumnsOption = 3 | 4 | 5;

export interface AccentPreset {
  id: string;
  label: string;
  hex: string; // Primary (cyan side)
  secondaryHex: string; // Secondary (purple side)
  kotlinHex: string;
  kotlinSecondaryHex: string;
}

export interface ProceduralWallpaperPreset {
  id:
    | 'starfield'
    | 'aurora'
    | 'neon_waves'
    | 'cyber_grid'
    | 'prism_rings'
    | 'nebula_mist'
    | 'rain_streaks'
    | 'hex_matrix';
  label: string;
  subtitle: string;
}

export interface AppFolder {
  id: string;
  name: string;
  packages: string[];
}

export interface LauncherAppItem {
  packageName: string;
  label: string;
  category: string;
  version: string;
  sizeMb: string;
  iconKey: string;
  permissions: string[];
  dockSlot?: boolean;
}

export interface MediaTrack {
  title: string;
  artist: string;
  durationSec: number;
}

export interface LauncherSettings {
  greetingName: string;
  favoritePackages: string[];
  hiddenPackages: string[];
  uninstalledPackages: string[];
  folders: AppFolder[];
  wallpaperMode: WallpaperMode;
  proceduralWallpaperId: ProceduralWallpaperPreset['id'];
  customPhotoDataUrl: string | null;
  wallpaperDim: number; // 0 to 0.9
  wallpaperBlur: number; // 0 to 24 px
  accentId: string;
  iconSize: IconSizeOption;
  gridColumns: GridColumnsOption;
  animationSpeed: AnimationSpeedOption;
  hapticsEnabled: boolean;
  use24HourClock: boolean;
  brightness: number; // 0.25 to 1
  volume: number; // 0 to 1
  isMuted: boolean;
  flashlightOn: boolean;
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  mediaPlaying: boolean;
  mediaTrackIndex: number;
}

export const STORAGE_KEY = 'nocturne_launcher_settings_v2';

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: 'neon_duo',
    label: 'Cyan & Purple',
    hex: '#22D3EE',
    secondaryHex: '#A855F7',
    kotlinHex: '0xFF22D3EE',
    kotlinSecondaryHex: '0xFFA855F7',
  },
  {
    id: 'violet_mint',
    label: 'Mint & Violet',
    hex: '#34D399',
    secondaryHex: '#8B5CF6',
    kotlinHex: '0xFF34D399',
    kotlinSecondaryHex: '0xFF8B5CF6',
  },
  {
    id: 'magenta_ice',
    label: 'Ice & Magenta',
    hex: '#38BDF8',
    secondaryHex: '#E879F9',
    kotlinHex: '0xFF38BDF8',
    kotlinSecondaryHex: '0xFFE879F9',
  },
  {
    id: 'indigo_rose',
    label: 'Rose & Indigo',
    hex: '#FB7185',
    secondaryHex: '#818CF8',
    kotlinHex: '0xFFFB7185',
    kotlinSecondaryHex: '0xFF818CF8',
  },
  {
    id: 'teal_amber',
    label: 'Teal & Amber',
    hex: '#2DD4BF',
    secondaryHex: '#FBBF24',
    kotlinHex: '0xFF2DD4BF',
    kotlinSecondaryHex: '0xFFFBBF24',
  },
];

export const PROCEDURAL_WALLPAPERS: ProceduralWallpaperPreset[] = [
  { id: 'aurora', label: 'Aurora', subtitle: 'Flowing ribbons' },
  { id: 'starfield', label: 'Stars', subtitle: 'Deep space' },
  { id: 'neon_waves', label: 'Neon Waves', subtitle: 'Layered crests' },
  { id: 'cyber_grid', label: 'Grid', subtitle: 'Horizon depth' },
  { id: 'prism_rings', label: 'Prism Rings', subtitle: 'Glowing halos' },
  { id: 'nebula_mist', label: 'Nebula', subtitle: 'Cosmic clouds' },
  { id: 'rain_streaks', label: 'Rain Trails', subtitle: 'Light streaks' },
  { id: 'hex_matrix', label: 'Hex Lattice', subtitle: 'AMOLED mesh' },
];

export const MEDIA_TRACKS: MediaTrack[] = [
  { title: 'Midnight Signal', artist: 'Kairo', durationSec: 214 },
  { title: 'Zero Kelvin', artist: 'Nora Vane', durationSec: 186 },
  { title: 'Violet Drift', artist: 'Subsurface', durationSec: 242 },
];

export const DEFAULT_FOLDERS: AppFolder[] = [
  {
    id: 'folder_media',
    name: 'Media',
    packages: [
      'com.spotify.music',
      'com.google.android.apps.photos',
      'com.google.android.apps.recorder',
      'com.google.android.apps.books',
    ],
  },
  {
    id: 'folder_tools',
    name: 'Utilities',
    packages: [
      'com.google.android.calculator',
      'com.google.android.deskclock',
      'com.google.android.apps.weather',
      'com.google.android.apps.nbu.files',
      'com.android.settings',
    ],
  },
];

export const INSTALLED_APPS: LauncherAppItem[] = [
  {
    packageName: 'com.android.dialer',
    label: 'Phone',
    category: 'Communication',
    version: '14.2.1',
    sizeMb: '42.8 MB',
    iconKey: 'phone',
    permissions: ['Phone', 'Contacts', 'Microphone'],
    dockSlot: true,
  },
  {
    packageName: 'com.android.messaging',
    label: 'Messages',
    category: 'Communication',
    version: '11.4.0',
    sizeMb: '64.2 MB',
    iconKey: 'messages',
    permissions: ['SMS', 'Notifications', 'Contacts'],
    dockSlot: true,
  },
  {
    packageName: 'com.android.chrome',
    label: 'Browser',
    category: 'Internet',
    version: '132.0.68',
    sizeMb: '188.4 MB',
    iconKey: 'browser',
    permissions: ['Internet', 'Location', 'Storage'],
    dockSlot: true,
  },
  {
    packageName: 'com.android.camera2',
    label: 'Camera',
    category: 'Photography',
    version: '9.6.1',
    sizeMb: '112.0 MB',
    iconKey: 'camera',
    permissions: ['Camera', 'Microphone', 'Location'],
    dockSlot: true,
  },
  {
    packageName: 'com.spotify.music',
    label: 'Music',
    category: 'Audio',
    version: '8.9.98',
    sizeMb: '124.5 MB',
    iconKey: 'music',
    permissions: ['Notifications', 'Media audio'],
  },
  {
    packageName: 'com.google.android.apps.maps',
    label: 'Maps',
    category: 'Navigation',
    version: '11.152.0',
    sizeMb: '146.9 MB',
    iconKey: 'maps',
    permissions: ['Location', 'Notifications'],
  },
  {
    packageName: 'com.google.android.keep',
    label: 'Notes',
    category: 'Productivity',
    version: '5.24.48',
    sizeMb: '38.1 MB',
    iconKey: 'notes',
    permissions: ['Notifications', 'Microphone'],
  },
  {
    packageName: 'com.google.android.calendar',
    label: 'Calendar',
    category: 'Productivity',
    version: '2024.49',
    sizeMb: '49.6 MB',
    iconKey: 'calendar',
    permissions: ['Calendar', 'Notifications'],
  },
  {
    packageName: 'com.google.android.deskclock',
    label: 'Clock',
    category: 'Utilities',
    version: '7.10',
    sizeMb: '22.3 MB',
    iconKey: 'clock',
    permissions: ['Alarms', 'Notifications'],
  },
  {
    packageName: 'com.google.android.calculator',
    label: 'Calculator',
    category: 'Utilities',
    version: '8.6.1',
    sizeMb: '14.2 MB',
    iconKey: 'calculator',
    permissions: ['None requested'],
  },
  {
    packageName: 'com.google.android.gm',
    label: 'Mail',
    category: 'Communication',
    version: '2024.12',
    sizeMb: '98.4 MB',
    iconKey: 'mail',
    permissions: ['Contacts', 'Notifications'],
  },
  {
    packageName: 'com.google.android.apps.photos',
    label: 'Gallery',
    category: 'Photography',
    version: '7.11.0',
    sizeMb: '134.0 MB',
    iconKey: 'gallery',
    permissions: ['Photos & videos'],
  },
  {
    packageName: 'com.google.android.apps.weather',
    label: 'Weather',
    category: 'Utilities',
    version: '1.0.2',
    sizeMb: '26.7 MB',
    iconKey: 'weather',
    permissions: ['Location'],
  },
  {
    packageName: 'com.android.settings',
    label: 'Settings',
    category: 'System',
    version: '15',
    sizeMb: '18.0 MB',
    iconKey: 'settings',
    permissions: ['System settings'],
  },
  {
    packageName: 'com.google.android.apps.nbu.files',
    label: 'Files',
    category: 'Utilities',
    version: '1.5842',
    sizeMb: '32.9 MB',
    iconKey: 'files',
    permissions: ['Storage'],
  },
  {
    packageName: 'com.google.android.apps.books',
    label: 'Reader',
    category: 'Reading',
    version: '2024.11',
    sizeMb: '51.4 MB',
    iconKey: 'reader',
    permissions: ['Notifications'],
  },
  {
    packageName: 'com.google.android.apps.fitness',
    label: 'Health',
    category: 'Lifestyle',
    version: '2024.10',
    sizeMb: '61.2 MB',
    iconKey: 'health',
    permissions: ['Physical activity', 'Notifications'],
  },
  {
    packageName: 'com.google.android.apps.walletnfcrel',
    label: 'Wallet',
    category: 'Finance',
    version: '24.48.0',
    sizeMb: '44.0 MB',
    iconKey: 'wallet',
    permissions: ['NFC', 'Notifications'],
  },
  {
    packageName: 'com.termux',
    label: 'Terminal',
    category: 'Developer',
    version: '0.118.1',
    sizeMb: '118.2 MB',
    iconKey: 'terminal',
    permissions: ['Storage', 'Notifications'],
  },
  {
    packageName: 'com.google.android.apps.recorder',
    label: 'Recorder',
    category: 'Audio',
    version: '4.2.69',
    sizeMb: '55.8 MB',
    iconKey: 'recorder',
    permissions: ['Microphone', 'Notifications'],
  },
];

export const DEFAULT_SETTINGS: LauncherSettings = {
  greetingName: 'Theophilux',
  favoritePackages: [
    'com.spotify.music',
    'com.google.android.apps.maps',
    'com.google.android.keep',
    'com.google.android.calendar',
  ],
  hiddenPackages: [],
  uninstalledPackages: [],
  folders: DEFAULT_FOLDERS,
  wallpaperMode: 'procedural',
  proceduralWallpaperId: 'aurora',
  customPhotoDataUrl: null,
  wallpaperDim: 0.35,
  wallpaperBlur: 0,
  accentId: 'neon_duo',
  iconSize: 'medium',
  gridColumns: 4,
  animationSpeed: 'normal',
  hapticsEnabled: true,
  use24HourClock: false,
  brightness: 0.94,
  volume: 0.68,
  isMuted: false,
  flashlightOn: false,
  wifiEnabled: true,
  bluetoothEnabled: true,
  mediaPlaying: false,
  mediaTrackIndex: 0,
};

export function getAnimationMs(speed: AnimationSpeedOption): number {
  switch (speed) {
    case 'instant':
      return 0;
    case 'fast':
      return 190;
    case 'smooth':
      return 480;
    case 'normal':
    default:
      return 320;
  }
}

export function triggerHaptic(enabled: boolean, durationMs = 10): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Ignore vibration denial on restricted devices/browsers.
  }
}

export function getGreetingForHour(hour: number, name: string): string {
  const safeName = name.trim() || 'Theophilux';
  if (hour >= 5 && hour < 12) return `Good morning, ${safeName}`;
  if (hour >= 12 && hour < 17) return `Good afternoon, ${safeName}`;
  if (hour >= 17 && hour < 22) return `Good evening, ${safeName}`;
  return `Good night, ${safeName}`;
}

export function loadLauncherSettings(): LauncherSettings {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('nocturne_launcher_settings_v1');
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<LauncherSettings>;
    const validWallpaper = PROCEDURAL_WALLPAPERS.some(
      (w) => w.id === parsed.proceduralWallpaperId,
    )
      ? (parsed.proceduralWallpaperId as ProceduralWallpaperPreset['id'])
      : DEFAULT_SETTINGS.proceduralWallpaperId;

    const validAccent = ACCENT_PRESETS.some((a) => a.id === parsed.accentId)
      ? (parsed.accentId as string)
      : DEFAULT_SETTINGS.accentId;

    const validCols: GridColumnsOption =
      parsed.gridColumns === 3 || parsed.gridColumns === 4 || parsed.gridColumns === 5
        ? parsed.gridColumns
        : DEFAULT_SETTINGS.gridColumns;

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      accentId: validAccent,
      proceduralWallpaperId: validWallpaper,
      gridColumns: validCols,
      greetingName:
        typeof parsed.greetingName === 'string' && parsed.greetingName.trim()
          ? parsed.greetingName.trim().slice(0, 24)
          : DEFAULT_SETTINGS.greetingName,
      favoritePackages: Array.isArray(parsed.favoritePackages)
        ? parsed.favoritePackages.slice(0, 4)
        : DEFAULT_SETTINGS.favoritePackages,
      hiddenPackages: Array.isArray(parsed.hiddenPackages) ? parsed.hiddenPackages : [],
      uninstalledPackages: Array.isArray(parsed.uninstalledPackages)
        ? parsed.uninstalledPackages
        : [],
      folders: Array.isArray(parsed.folders) ? parsed.folders : DEFAULT_FOLDERS,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveLauncherSettings(settings: LauncherSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    try {
      const fallback = { ...settings, customPhotoDataUrl: null };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    } catch {
      // Ignore storage write failures safely.
    }
  }
}
