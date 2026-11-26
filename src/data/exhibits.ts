export interface Exhibit {
  id: string;
  src: string;
  alt: string;
  title: string;
  /** Horizontal offset from center (CSS length, e.g. '-24vw') */
  x: string;
  /** Vertical offset from center (CSS length, e.g. '-5vh') */
  y: string;
  /** Depth in px along Z axis (positive = closer, negative = deeper) */
  z: number;
  /** Subtle Y-axis rotation in degrees */
  ry: number;
  /** Ambient brightness at rest (1 = full, <1 = deeper in space) */
  dim: number;
}

export const EXHIBITS: Exhibit[] = [
  {
    id: '01',
    src: '/assets/images/garden-diary.jpg',
    alt: '菜园午后',
    title: '菜园午后',
    x: '-25vw',
    y: '-4vh',
    z: 90,
    ry: 9,
    dim: 0.96,
  },
  {
    id: '02',
    src: '/assets/images/rainy-bus-stop.jpg',
    alt: '雨天站台',
    title: '雨天站台',
    x: '0vw',
    y: '4vh',
    z: -50,
    ry: 0,
    dim: 0.88,
  },
  {
    id: '03',
    src: '/assets/images/rainy-alley.jpg',
    alt: '雨巷',
    title: '雨巷',
    x: '25vw',
    y: '-3vh',
    z: -240,
    ry: -10,
    dim: 0.74,
  },
];
