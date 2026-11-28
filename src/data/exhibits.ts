export interface Exhibit {
  id: string;
  src: string;
  alt: string;
  /** Subtle deep-space ambient tint as "R, G, B" */
  ambient: string;
}

export const EXHIBITS: Exhibit[] = [
  {
    id: '01',
    src: '/assets/images/garden-diary.jpg',
    alt: '菜园午后',
    ambient: '34, 72, 54',
  },
  {
    id: '02',
    src: '/assets/images/rainy-bus-stop.jpg',
    alt: '雨天站台',
    ambient: '46, 62, 84',
  },
  {
    id: '03',
    src: '/assets/images/rainy-alley.jpg',
    alt: '雨巷',
    ambient: '74, 54, 48',
  },
];
