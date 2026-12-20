import { useWindowDimensions } from 'react-native';

export const colors = {
  bg: '#0B1020',
  bgRaised: '#141A2E',
  card: '#1B2238',
  border: '#2A3352',
  orange: '#FF6B2C',
  amber: '#FFB547',
  cream: '#FFF7EE',
  text: '#FFF7EE',
  textDim: '#A9B1CC',
  textMuted: '#6F789A',
  green: '#3DDC97',
  red: '#FF5A5F',
};

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };

/**
 * Responsive layout numbers. Content is capped at a readable width on tablets and
 * large web windows, and type scales down slightly on small phones (iPhone SE, 320pt).
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const isSmall = width < 360 || height < 640;
  const isTablet = Math.min(width, height) >= 600;
  const isLargeTablet = isTablet && width >= 900;
  const contentWidth = Math.min(width, isLargeTablet ? 680 : isTablet ? 560 : 520);
  const scale = isSmall ? 0.88 : isLargeTablet ? 1.25 : isTablet ? 1.1 : 1;
  const pad = isSmall ? 16 : 20;
  return { width, height, isSmall, isTablet, contentWidth, scale, pad };
}

export const font = {
  hero: 44,
  h1: 30,
  h2: 22,
  body: 16,
  small: 13,
};
