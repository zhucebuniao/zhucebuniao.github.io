export type TileSize = 'sm' | 'md' | 'wide';
export type TileVariant = 'accent' | 'accent-dim' | 'dark' | 'accent-btn';
export type AppKind = 'game' | 'app' | 'widget' | 'link' | 'action';

export interface AppEntry {
  id: string;
  title: string;
  subtitle: string;
  href?: string;
  external?: boolean;
  icon: string;
  tileSize: TileSize;
  variant: TileVariant;
  kind: AppKind;
  defaultPinned: boolean;
  live?: '2048' | 'clock' | 'cube' | 'github' | 'notes' | 'focus' | 'snake';
  action?: 'toggle-accent' | 'toggle-wallpaper';
}

export const APPS: AppEntry[] = [
  {
    id: '2048',
    title: '2048',
    subtitle: 'Deep-space number puzzle',
    href: '/2048/',
    icon: '2048',
    tileSize: 'wide',
    variant: 'accent',
    kind: 'game',
    defaultPinned: true,
    live: '2048',
  },
  {
    id: 'cube',
    title: '3×3 Cube',
    subtitle: 'Interactive 3D Rubik’s Cube',
    href: '/cube/',
    icon: '3×3',
    tileSize: 'md',
    variant: 'dark',
    kind: 'app',
    defaultPinned: true,
    live: 'cube',
  },
  {
    id: 'clock',
    title: 'Clock',
    subtitle: 'Live time & year progress',
    icon: '◷',
    tileSize: 'md',
    variant: 'accent-dim',
    kind: 'widget',
    defaultPinned: true,
    live: 'clock',
  },
  {
    id: 'notes',
    title: 'Notes',
    subtitle: 'Offline Markdown quick notes',
    href: '/notes/',
    icon: '✎',
    tileSize: 'md',
    variant: 'accent',
    kind: 'app',
    defaultPinned: true,
    live: 'notes',
  },
  {
    id: 'focus',
    title: 'Focus',
    subtitle: 'Pomodoro & rain ambient noise',
    href: '/focus/',
    icon: '◎',
    tileSize: 'md',
    variant: 'accent-dim',
    kind: 'app',
    defaultPinned: true,
    live: 'focus',
  },
  {
    id: 'github',
    title: 'GitHub',
    subtitle: '12-week activity heatmap',
    href: 'https://github.com/zhucebuniao',
    external: true,
    icon: '{ }',
    tileSize: 'wide',
    variant: 'dark',
    kind: 'widget',
    defaultPinned: true,
    live: 'github',
  },
  {
    id: 'snake',
    title: 'Snake',
    subtitle: 'One-handed Metro arcade',
    href: '/snake/',
    icon: '◈',
    tileSize: 'md',
    variant: 'accent',
    kind: 'game',
    defaultPinned: true,
    live: 'snake',
  },
  {
    id: 'projects',
    title: 'Projects',
    subtitle: 'Panorama repository hub',
    href: '/projects/',
    icon: '▦',
    tileSize: 'md',
    variant: 'accent-dim',
    kind: 'app',
    defaultPinned: true,
  },
  {
    id: 'settings',
    title: 'Settings',
    subtitle: 'GitHub Gist cloud sync & backup',
    href: '/settings/',
    icon: '⚙',
    tileSize: 'sm',
    variant: 'dark',
    kind: 'app',
    defaultPinned: true,
  },
  {
    id: 'sh',
    title: 'Terminal',
    subtitle: 'wp / sh command console',
    href: '/sh/',
    icon: '>_',
    tileSize: 'sm',
    variant: 'dark',
    kind: 'app',
    defaultPinned: true,
  },
  {
    id: 'typemaster',
    title: 'TypeMaster',
    subtitle: 'Typing practice project',
    href: 'https://github.com/zhucebuniao/typemaster',
    external: true,
    icon: 'Aa',
    tileSize: 'sm',
    variant: 'accent',
    kind: 'link',
    defaultPinned: true,
  },
  {
    id: 'mobile-game',
    title: 'Mobile Game',
    subtitle: 'Vue mobile game prototype',
    href: 'https://github.com/zhucebuniao/mobile-game',
    external: true,
    icon: '▶',
    tileSize: 'sm',
    variant: 'accent',
    kind: 'link',
    defaultPinned: true,
  },
  {
    id: 'accent',
    title: 'Theme Accent',
    subtitle: 'Cycle classic WP accent colors',
    icon: '■',
    tileSize: 'sm',
    variant: 'accent-btn',
    kind: 'action',
    defaultPinned: false,
    action: 'toggle-accent',
  },
  {
    id: 'wallpaper',
    title: 'Start Background',
    subtitle: 'Switch WP 8.1 parallax wallpaper',
    icon: '◧',
    tileSize: 'sm',
    variant: 'accent-dim',
    kind: 'action',
    defaultPinned: false,
    action: 'toggle-wallpaper',
  },
];

export interface AppGroup {
  letter: string;
  items: AppEntry[];
}

export function getAlphabeticalGroups(entries: AppEntry[] = APPS): AppGroup[] {
  const sorted = [...entries].sort((a, b) =>
    a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }),
  );
  const map = new Map<string, AppEntry[]>();

  for (const app of sorted) {
    const first = app.title.trim().charAt(0).toUpperCase();
    const letter = /^[A-Z]$/.test(first) ? first : '#';
    const list = map.get(letter);
    if (list) {
      list.push(app);
    } else {
      map.set(letter, [app]);
    }
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => {
      if (a === '#') return -1;
      if (b === '#') return 1;
      return a.localeCompare(b);
    })
    .map(([letter, items]) => ({ letter, items }));
}
