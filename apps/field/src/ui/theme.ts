import { colors as shared, radii as sharedRadii } from '@agrobays/ui/tokens';
import { Platform, type TextStyle } from 'react-native';

export const colors = {
  forest: shared.forest,
  forestRaised: '#24543C',
  lime: shared.lime,
  limeDeep: '#9FD84A',
  limeWash: shared.limeSoft,
  limeInk: '#2E5A1E',
  leaf: shared.forestSoft,
  canvas: shared.canvas,
  mist: '#EEF3EA',
  white: shared.surface,
  ink: '#0F2A1F',
  inkMuted: '#5E7568',
  inkFaint: shared.label,
  onDarkMuted: shared.sage,
  amber: '#B4541A',
  amberInk: '#8A4A14',
  amberWash: '#FFF6EC',
  amberBubble: '#FFE3C7',
  amberSoft: '#FFF1E6',
  offlineBg: '#5A3E0B',
  offlineInk: '#FFD88A',
  danger: shared.dangerInk,
  dangerWash: shared.dangerBg,
} as const;

export const radii = {
  sm: 14,
  md: 16,
  lg: 18,
  card: sharedRadii.card + 2,
  sheet: 26,
  pill: 999,
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
  mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_600SemiBold',
} as const;

export const shadows = {
  card: {
    shadowColor: colors.forest,
    shadowOpacity: 0.12,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  sheet: {
    shadowColor: colors.forest,
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -10 },
    elevation: 12,
  },
} as const;

export const tapTarget = 56;

export type FontWeight = keyof Omit<typeof fonts, 'mono' | 'monoBold'>;

/** Removes the browser focus ring in web previews; the field styles their own focus. */
export const noOutline = (
  Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : {}
) as TextStyle;
