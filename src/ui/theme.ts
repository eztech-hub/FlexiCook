import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  background: '#F8F6F1',
  surface: '#FFFFFF',
  surfaceMuted: '#F1EEE7',
  ink: '#1D2923',
  inkMuted: '#67716B',
  line: '#E4E0D8',
  accent: '#D85E3B',
  accentDark: '#B84428',
  accentSoft: '#FBE9E1',
  herb: '#315E49',
  herbSoft: '#E5EFE9',
  gold: '#BD7D2A',
  danger: '#B23A32',
  overlay: 'rgba(24, 31, 27, 0.45)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', web: 'Georgia' }),
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.6,
  } satisfies TextStyle,
  title: {
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', web: 'Georgia' }),
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.3,
  } satisfies TextStyle,
  heading: {
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '700',
    color: colors.ink,
  } satisfies TextStyle,
  body: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  } satisfies TextStyle,
  small: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkMuted,
  } satisfies TextStyle,
  label: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: 0.15,
  } satisfies TextStyle,
};

export const shadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#15241C',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
  },
  android: { elevation: 4 },
  web: { boxShadow: '0 8px 24px rgba(25, 38, 31, 0.09)' },
  default: {},
});
