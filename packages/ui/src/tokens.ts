/**
 * Design tokens shared by the web and field apps. Plain values only, so React Native
 * can import this file without any DOM dependency.
 */
export const colors = {
  forest: '#0F2A1F',
  forestSoft: '#1F6B48',
  lime: '#C4EB6B',
  limeSoft: '#E8F5D0',
  ink: '#10201A',
  inkSoft: '#3D4A42',
  muted: '#5E6B62',
  sage: '#A9BDB1',
  sageDim: '#8FA89A',
  label: '#7F9A8B',
  canvas: '#F3F5F1',
  surface: '#FFFFFF',
  subtle: '#F7F9F5',
  line: '#E4E9E1',
  lineSoft: '#EEF1EC',
  amber: '#F2C14E',
  successBg: '#E6F4EA',
  successInk: '#17603A',
  dangerBg: '#FDE7E5',
  dangerInk: '#A12A20',
  dangerSoft: '#FFF5F4',
  warningBg: '#FDF1D6',
  warningInk: '#7A5200',
  infoBg: '#E6EEF8',
  infoInk: '#2B4F7A',
} as const;

export const radii = {
  sm: 10,
  md: 12,
  lg: 14,
  xl: 16,
  card: 20,
  pill: 999,
} as const;

export const shadows = {
  card: '0 1px 2px rgba(15,42,31,.04), 0 12px 32px -12px rgba(15,42,31,.14)',
  raised: '0 2px 4px rgba(15,42,31,.04), 0 24px 48px -16px rgba(15,42,31,.22)',
  control: '0 1px 2px rgba(15,42,31,.06)',
  node: '0 1px 2px rgba(15,42,31,.06), 0 6px 16px -8px rgba(15,42,31,.16)',
} as const;

export const fonts = {
  sans: 'Plus Jakarta Sans',
  mono: 'JetBrains Mono',
} as const;

export const tokens = { colors, radii, shadows, fonts } as const;

export type ColorToken = keyof typeof colors;
export type Tone = 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'lime';
