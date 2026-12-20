import { useWindowDimensions } from 'react-native';

/**
 * RiseRep design tokens. A calm, warm dark palette for early mornings:
 * cream text on warm black, one sunrise accent used sparingly.
 */
export const colors = {
  bg: '#0F0E0D',
  surface: '#171614',
  surface2: '#1F1D1A',
  hairline: 'rgba(255, 244, 230, 0.09)',
  hairlineStrong: 'rgba(255, 244, 230, 0.16)',
  text: '#F5EFE6',
  textDim: '#A39B90',
  textMuted: '#6E675F',
  accent: '#FF7A45',
  accentSoft: 'rgba(255, 122, 69, 0.14)',
  accentLine: 'rgba(255, 122, 69, 0.55)',
  cream: '#F5EFE6',
  ink: '#14120F',
  success: '#86D5AC',
  danger: '#F2726B',
  // kept for the store-screenshot scenes
  orange: '#FF7A45',
  amber: '#FFB36B',
};

export const fonts = {
  display: 'InstrumentSerif_400Regular',
  displayItalic: 'InstrumentSerif_400Regular_Italic',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
};

export const radius = { sm: 12, md: 18, lg: 26, pill: 999 };

/**
 * Responsive layout numbers. Content is capped at a readable width on tablets and
 * large web windows, and type scales a little for small phones and big tablets.
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const isSmall = width < 360 || height < 640;
  const isTablet = Math.min(width, height) >= 600;
  const isLargeTablet = isTablet && width >= 900;
  const contentWidth = Math.min(width, isLargeTablet ? 640 : isTablet ? 560 : 520);
  const scale = isSmall ? 0.9 : isLargeTablet ? 1.2 : isTablet ? 1.1 : 1;
  const pad = isSmall ? 20 : 24;
  return { width, height, isSmall, isTablet, contentWidth, scale, pad };
}
