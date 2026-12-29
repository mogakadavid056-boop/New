import {
  Activity,
  BookOpen,
  Calculator,
  Calendar,
  Camera,
  Clock,
  CloudMoon,
  Compass,
  FileText,
  Folder,
  Globe,
  Image as ImageIcon,
  Mail,
  MessageSquare,
  Mic,
  Music,
  Phone,
  Settings,
  Terminal,
  Wallet,
} from 'lucide-react';
import type { IconSizeOption } from '../data/launcherConfig';

interface AppGlyphProps {
  iconKey: string;
  accentHex: string;
  secondaryHex?: string;
  size?: 'sm' | 'md' | 'lg';
  iconScale?: IconSizeOption;
  highlighted?: boolean;
}

const ICON_MAP = {
  phone: Phone,
  messages: MessageSquare,
  browser: Globe,
  camera: Camera,
  music: Music,
  maps: Compass,
  notes: FileText,
  calendar: Calendar,
  clock: Clock,
  calculator: Calculator,
  mail: Mail,
  gallery: ImageIcon,
  weather: CloudMoon,
  settings: Settings,
  files: Folder,
  reader: BookOpen,
  health: Activity,
  wallet: Wallet,
  terminal: Terminal,
  recorder: Mic,
} as const;

export function AppGlyph({
  iconKey,
  accentHex,
  secondaryHex = '#A855F7',
  size = 'md',
  iconScale = 'medium',
  highlighted = false,
}: AppGlyphProps) {
  const Icon = ICON_MAP[iconKey as keyof typeof ICON_MAP] ?? Globe;

  const basePx = size === 'sm' ? 38 : size === 'lg' ? 50 : 44;
  const scaleFactor = iconScale === 'small' ? 0.86 : iconScale === 'large' ? 1.12 : 1;
  const px = Math.round(basePx * scaleFactor);
  const radius = Math.round(px * 0.31);
  const iconPx = Math.round(px * 0.44);

  return (
    <div
      className="flex shrink-0 items-center justify-center border transition-transform duration-150"
      style={{
        width: `${px}px`,
        height: `${px}px`,
        borderRadius: `${radius}px`,
        background: highlighted
          ? `linear-gradient(145deg, ${accentHex}2E, ${secondaryHex}22)`
          : `linear-gradient(145deg, rgba(255,255,255,0.11), rgba(168,85,247,0.08))`,
        borderColor: highlighted ? `${accentHex}88` : `${secondaryHex}44`,
        boxShadow: highlighted
          ? `0 0 14px -4px ${accentHex}80, inset 0 0 10px -4px ${secondaryHex}66`
          : `0 0 10px -6px ${accentHex}55`,
        color: highlighted ? accentHex : '#F2F2F7',
      }}
    >
      <Icon style={{ width: `${iconPx}px`, height: `${iconPx}px` }} strokeWidth={1.75} />
    </div>
  );
}
