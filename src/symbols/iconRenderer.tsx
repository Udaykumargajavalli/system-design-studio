import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Bell,
  Bot,
  Box,
  Boxes,
  Braces,
  Brain,
  BrainCircuit,
  Cable,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Cloud,
  CloudCog,
  CloudLightning,
  Code2,
  Compass,
  Container,
  Cpu,
  Database,
  Diamond,
  Eye,
  FileCode2,
  FileText,
  Filter,
  Flame,
  FolderGit2,
  Gauge,
  GitBranch,
  Globe,
  HardDrive,
  Hexagon,
  Inbox,
  KeyRound,
  Layers,
  LayoutDashboard,
  Link2,
  ListOrdered,
  Lock,
  MemoryStick,
  MessageSquare,
  Network,
  Orbit,
  Package,
  Plug,
  Radar,
  Radio,
  RefreshCw,
  Repeat,
  Route,
  Scale,
  ScanSearch,
  Scissors,
  ScrollText,
  Search,
  Server,
  Share2,
  Shield,
  ShieldCheck,
  Shuffle,
  Sliders,
  Smartphone,
  Sparkles,
  Square,
  StickyNote,
  TableProperties,
  Terminal,
  Type,
  User,
  Users,
  Waypoints,
  Webhook,
  Workflow,
  Wrench,
  Zap,
  BarChart3,
  LineChart,
  TrendingUp,
  Monitor,
  Settings2,
  Binary,
  BookOpen,
  Blocks,
  Archive,
  Clock,
  Layers3,
  Split,
  Send,
  Download,
  Upload,
} from 'lucide-react';

export const LUCIDE_ICON_MAP: Record<string, React.ComponentType<{ className?: string; size?: number; strokeWidth?: number; style?: React.CSSProperties }>> = {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Bell,
  Binary,
  Blocks,
  BookOpen,
  Bot,
  Box,
  Boxes,
  Braces,
  Brain,
  BrainCircuit,
  Cable,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Cloud,
  CloudCog,
  CloudLightning,
  Code2,
  Compass,
  Container,
  Cpu,
  Database,
  Diamond,
  Download,
  Eye,
  FileCode2,
  FileText,
  Filter,
  Flame,
  FolderGit2,
  Gauge,
  GitBranch,
  Globe,
  HardDrive,
  Hexagon,
  Inbox,
  KeyRound,
  Layers,
  Layers3,
  LayoutDashboard,
  LineChart,
  Link2,
  ListOrdered,
  Lock,
  MemoryStick,
  MessageSquare,
  Monitor,
  Network,
  Orbit,
  Package,
  Plug,
  Radar,
  Radio,
  RefreshCw,
  Repeat,
  Route,
  Scale,
  ScanSearch,
  Scissors,
  ScrollText,
  Search,
  Send,
  Server,
  Settings2,
  Share2,
  Shield,
  ShieldCheck,
  Shuffle,
  Sliders,
  Smartphone,
  Sparkles,
  Split,
  Square,
  StickyNote,
  TableProperties,
  Terminal,
  TrendingUp,
  Type,
  Upload,
  User,
  Users,
  Waypoints,
  Webhook,
  Workflow,
  Wrench,
  Zap,
  Archive,
};

export const LUCIDE_ICON_NAMES = Object.keys(LUCIDE_ICON_MAP).sort();

/**
 * Clean, locally bundled stylized SVG architecture marks for major technologies.
 * All icons are original simplified vector glyphs designed for dark & light UIs.
 */
function renderCustomSvg(key: string, size: number, color: string): React.ReactNode | null {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    style: { display: 'block', flexShrink: 0 },
  };

  switch (key) {
    case 'svg:kafka':
      return (
        <svg {...props}>
          <circle cx="9" cy="12" r="2.6" stroke={color} strokeWidth="1.9" />
          <circle cx="9" cy="4.5" r="2" stroke={color} strokeWidth="1.8" />
          <circle cx="9" cy="19.5" r="2" stroke={color} strokeWidth="1.8" />
          <circle cx="17.5" cy="7.5" r="2" stroke={color} strokeWidth="1.8" />
          <circle cx="17.5" cy="16.5" r="2" stroke={color} strokeWidth="1.8" />
          <path d="M9 6.5V9.4M9 14.6V17.5M11.3 10.8L15.7 8.4M11.3 13.2L15.7 15.6" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'svg:postgres':
      return (
        <svg {...props}>
          <path d="M6.5 9.5C6.5 5.8 9.2 3.5 12.6 3.5C16.2 3.5 18.8 5.9 18.8 9.4C18.8 12.6 16.9 15 15 16.2V19.2C15 20.1 14.3 20.8 13.4 20.8C12.5 20.8 11.8 20.1 11.8 19.2V16.8C8.6 16.5 6.5 13.6 6.5 9.5Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="14.2" cy="8.8" r="1.1" fill={color} />
          <path d="M6.8 10.8C5 10.8 4 9.6 4.2 8C4.4 6.5 5.5 5.6 7.4 5.9" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12.5 16.8C12.5 14.5 13.1 12.6 14.8 12.2" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'svg:mysql':
      return (
        <svg {...props}>
          <ellipse cx="11" cy="6.5" rx="6.5" ry="2.6" stroke={color} strokeWidth="1.7" />
          <path d="M4.5 6.5V16.5C4.5 17.9 7.4 19.1 11 19.1C14.6 19.1 17.5 17.9 17.5 16.5V6.5" stroke={color} strokeWidth="1.7" />
          <path d="M4.5 11.5C4.5 12.9 7.4 14.1 11 14.1C14.6 14.1 17.5 12.9 17.5 11.5" stroke={color} strokeWidth="1.6" />
          <path d="M19.5 11C19.5 9 18 7.5 16.5 7.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'svg:mongodb':
      return (
        <svg {...props}>
          <path d="M12 2.8C12 2.8 17.5 7.6 17.5 13.2C17.5 17.1 15 19.8 12 20.8C9 19.8 6.5 17.1 6.5 13.2C6.5 7.6 12 2.8 12 2.8Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 5.5V21.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'svg:cassandra':
      return (
        <svg {...props}>
          <ellipse cx="12" cy="12" rx="9" ry="5.2" stroke={color} strokeWidth="1.7" />
          <circle cx="12" cy="12" r="2.7" stroke={color} strokeWidth="1.7" />
          <circle cx="12" cy="12" r="1" fill={color} />
          <path d="M5 7L6.5 8.5M19 7L17.5 8.5M5 17L6.5 15.5M19 17L17.5 15.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'svg:redis':
      return (
        <svg {...props}>
          <path d="M12 4L20.5 8L12 12L3.5 8L12 4Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M3.5 12L12 16L20.5 12" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M3.5 16L12 20L20.5 16" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="8" r="1.2" fill={color} />
        </svg>
      );

    case 'svg:rabbitmq':
      return (
        <svg {...props}>
          <rect x="4" y="10" width="16" height="10" rx="2" stroke={color} strokeWidth="1.7" />
          <rect x="6.5" y="4" width="3" height="6" rx="1.2" stroke={color} strokeWidth="1.6" />
          <rect x="11.5" y="4" width="3" height="6" rx="1.2" stroke={color} strokeWidth="1.6" />
          <rect x="13.5" y="13.5" width="3.5" height="3.5" rx="0.8" fill={color} />
          <circle cx="8.5" cy="15" r="1.1" fill={color} />
        </svg>
      );

    case 'svg:elastic':
      return (
        <svg {...props}>
          <path d="M5 7.5C5 5.6 6.6 4 8.5 4H16.5C18.2 4 19.5 5.2 19.5 6.8C19.5 8.4 18.2 9.6 16.5 9.6H7C5.9 9.6 5 8.7 5 7.5Z" stroke={color} strokeWidth="1.7" />
          <path d="M4.5 12H15.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M19 16.5C19 18.4 17.4 20 15.5 20H7.5C5.8 20 4.5 18.8 4.5 17.2C4.5 15.6 5.8 14.4 7.5 14.4H17C18.1 14.4 19 15.3 19 16.5Z" stroke={color} strokeWidth="1.7" />
        </svg>
      );

    case 'svg:vector-db':
      return (
        <svg {...props}>
          <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="1.6" fill={color} />
          <circle cx="8" cy="9.5" r="1.1" fill={color} />
          <circle cx="16" cy="9.5" r="1.1" fill={color} />
          <circle cx="12" cy="16.5" r="1.1" fill={color} />
          <path d="M12 12L8 9.5M12 12L16 9.5M12 12V16.5" stroke={color} strokeWidth="1.3" opacity="0.85" />
        </svg>
      );

    case 'svg:pinecone':
      return (
        <svg {...props}>
          <path d="M12 3L19 10L16 14L19 17L12 21L5 17L8 14L5 10L12 3Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 3V21M8 10L16 10M8 14H16" stroke={color} strokeWidth="1.2" opacity="0.7" />
        </svg>
      );

    case 'svg:chroma':
      return (
        <svg {...props}>
          <circle cx="8.5" cy="12" r="4.5" stroke={color} strokeWidth="1.8" />
          <circle cx="15.5" cy="12" r="4.5" stroke={color} strokeWidth="1.8" opacity="0.75" />
          <circle cx="12" cy="12" r="1.8" fill={color} />
        </svg>
      );

    case 'svg:docker':
      return (
        <svg {...props}>
          <rect x="6" y="9" width="2.8" height="2.6" rx="0.4" stroke={color} strokeWidth="1.3" />
          <rect x="9.5" y="9" width="2.8" height="2.6" rx="0.4" stroke={color} strokeWidth="1.3" />
          <rect x="13" y="9" width="2.8" height="2.6" rx="0.4" stroke={color} strokeWidth="1.3" />
          <rect x="9.5" y="5.8" width="2.8" height="2.6" rx="0.4" stroke={color} strokeWidth="1.3" />
          <path d="M3 13.5H18.5C19.5 13.5 20.5 12.8 21 11.8C21.5 12.8 21 14.5 19.6 15.6C17.8 18 14.2 19.3 10.4 19.3C6.2 19.3 3.4 17 3 13.5Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );

    case 'svg:kubernetes':
      return (
        <svg {...props}>
          <polygon points="12,3 20,7.2 21,15.5 15.5,21 8.5,21 3,15.5 4,7.2" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="3.4" stroke={color} strokeWidth="1.5" />
          <path d="M12 5.2V8.6M12 15.4V18.8M6 9L9 10.6M15 13.4L18 15M18 9L15 10.6M9 13.4L6 15" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'svg:aws':
      return (
        <svg {...props}>
          <path d="M4.5 16.2C8.5 19.4 15.5 19.4 19.5 16.2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M17.5 15.4L20.1 15.8L19.1 18.2" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6.5 12L8.4 6.5L10.3 12M7.2 10.4H9.6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11.8 6.5L12.9 12L14.2 8.1L15.4 12L16.7 6.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'svg:azure':
      return (
        <svg {...props}>
          <path d="M11.2 4L4.5 19H9.5L12.8 11.2L15.8 19H20L13.5 4H11.2Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9 16H15.2" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'svg:gcp':
      return (
        <svg {...props}>
          <path d="M7.5 17.5H16.8C19 17.5 20.5 16 20.5 14C20.5 12.1 19.1 10.6 17.3 10.5C16.7 7.6 14.3 5.5 11.3 5.5C8.5 5.5 6.1 7.4 5.4 10C3.8 10.5 2.8 12 2.8 13.7C2.8 15.8 4.8 17.5 7.5 17.5Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M9.5 12.5L12 10L14.5 12.5L12 15L9.5 12.5Z" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );

    case 'svg:grafana':
      return (
        <svg {...props}>
          <path d="M12 4C7.6 4 4 7.6 4 12C4 16.4 7.6 20 12 20C15.9 20 19.2 17.2 19.8 13.4C19.8 10 17.4 7.6 14.4 7.6C11.8 7.6 9.8 9.6 9.8 12.2C9.8 14.1 11.3 15.5 13 15.5C14.2 15.5 15 14.6 15 13.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="1.2" fill={color} />
        </svg>
      );

    case 'svg:prometheus':
      return (
        <svg {...props}>
          <path d="M12 3.5C12.8 6.5 16.5 8 16.5 12.5C16.5 15 14.5 16.8 12 16.8C9.5 16.8 7.5 15 7.5 12.5C7.5 8 11.2 6.5 12 3.5Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M7.5 19H16.5M9.5 21H14.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'svg:mlflow':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.2" stroke={color} strokeWidth="1.7" strokeDasharray="36 16" />
          <path d="M8.5 14.5L11.2 11.2L13.5 13.2L16.5 9.2" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16.5" cy="9.2" r="1.2" fill={color} />
        </svg>
      );

    case 'svg:llm':
      return (
        <svg {...props}>
          <path d="M12 3L14.3 8.7L20 11L14.3 13.3L12 19L9.7 13.3L4 11L9.7 8.7L12 3Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="18.5" cy="5.5" r="1.2" fill={color} />
          <circle cx="5.5" cy="17.5" r="1" fill={color} />
        </svg>
      );

    case 'svg:dynamodb':
      return (
        <svg {...props}>
          <ellipse cx="12" cy="6.2" rx="7" ry="2.4" stroke={color} strokeWidth="1.6" />
          <path d="M5 6.2V17.8C5 19.1 8.1 20.2 12 20.2C15.9 20.2 19 19.1 19 17.8V6.2" stroke={color} strokeWidth="1.6" />
          <path d="M13.2 9.5L9.8 14H12.4L11 17.5L14.5 13H11.9L13.2 9.5Z" fill={color} />
        </svg>
      );

    case 'svg:graphql':
      return (
        <svg {...props}>
          <polygon points="12,3.5 19.4,7.8 19.4,16.2 12,20.5 4.6,16.2 4.6,7.8" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="12,4.5 18.6,16 5.4,16" stroke={color} strokeWidth="1.2" strokeLinejoin="round" opacity="0.7" />
          <circle cx="12" cy="3.5" r="1.4" fill={color} />
          <circle cx="19.4" cy="7.8" r="1.4" fill={color} />
          <circle cx="19.4" cy="16.2" r="1.4" fill={color} />
          <circle cx="12" cy="20.5" r="1.4" fill={color} />
          <circle cx="4.6" cy="16.2" r="1.4" fill={color} />
          <circle cx="4.6" cy="7.8" r="1.4" fill={color} />
        </svg>
      );

    case 'svg:nginx':
      return (
        <svg {...props}>
          <polygon points="12,3 20,7.6 20,16.4 12,21 4,16.4 4,7.6" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M9 15.5V8.5L15 15.5V8.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'svg:lambda':
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke={color} strokeWidth="1.6" />
          <path d="M8.5 7.5H10.7L15.2 16.5H13L11.7 13.7L9.3 16.5H7.2L10.8 12.1L8.5 7.5Z" fill={color} />
        </svg>
      );

    case 'svg:bucket':
      return (
        <svg {...props}>
          <path d="M5.5 7.5L7.2 19C7.3 19.7 7.9 20.2 8.6 20.2H15.4C16.1 20.2 16.7 19.7 16.8 19L18.5 7.5" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <ellipse cx="12" cy="7.5" rx="6.5" ry="2.5" stroke={color} strokeWidth="1.7" />
          <path d="M6.2 12.5C8.5 14.2 15.5 14.2 17.8 12.5" stroke={color} strokeWidth="1.3" opacity="0.7" />
        </svg>
      );

    case 'svg:bigquery':
      return (
        <svg {...props}>
          <circle cx="10.8" cy="10.8" r="6.2" stroke={color} strokeWidth="1.7" />
          <path d="M15.4 15.4L20 20" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M8.3 12.5V10.5M10.8 12.5V8.5M13.3 12.5V9.8" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    default:
      return null;
  }
}

export const CUSTOM_SVG_KEYS = [
  'svg:kafka',
  'svg:postgres',
  'svg:mysql',
  'svg:mongodb',
  'svg:cassandra',
  'svg:redis',
  'svg:rabbitmq',
  'svg:elastic',
  'svg:vector-db',
  'svg:pinecone',
  'svg:chroma',
  'svg:docker',
  'svg:kubernetes',
  'svg:aws',
  'svg:azure',
  'svg:gcp',
  'svg:grafana',
  'svg:prometheus',
  'svg:mlflow',
  'svg:llm',
  'svg:dynamodb',
  'svg:graphql',
  'svg:nginx',
  'svg:lambda',
  'svg:bucket',
  'svg:bigquery',
];

interface SymbolIconProps {
  icon: string;
  size?: number;
  color?: string;
  className?: string;
}

export const SymbolIcon: React.FC<SymbolIconProps> = React.memo(
  ({ icon, size = 20, color = '#38bdf8', className }) => {
    if (!icon) {
      return <Box size={size} style={{ color }} className={className} />;
    }

    if (icon.startsWith('data:') || icon.startsWith('http://') || icon.startsWith('https://')) {
      return (
        <img
          src={icon}
          alt=""
          width={size}
          height={size}
          style={{ width: size, height: size, objectFit: 'contain', display: 'block' }}
          className={className}
          draggable={false}
        />
      );
    }

    if (icon.startsWith('svg:')) {
      const custom = renderCustomSvg(icon, size, color);
      if (custom) return <span className={className} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{custom}</span>;
    }

    const LucideIcon = LUCIDE_ICON_MAP[icon] ?? Box;
    return <LucideIcon size={size} strokeWidth={1.85} style={{ color }} className={className} />;
  }
);

SymbolIcon.displayName = 'SymbolIcon';
