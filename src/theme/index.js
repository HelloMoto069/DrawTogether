import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const COLORS = {
  primary: '#FF6B6B',
  primaryLight: '#FF8E8E',
  primaryDark: '#E85555',
  secondary: '#4ECDC4',
  secondaryLight: '#6FD9D2',
  secondaryDark: '#3BB8B0',
  accent: '#FFE66D',
  accentLight: '#FFED99',
  accentDark: '#F5D84A',
  purple: '#6C5CE7',
  purpleLight: '#8B7FEE',
  pink: '#FD79A8',
  pinkLight: '#FE9DBF',
  orange: '#FF9F43',
  success: '#2ED573',
  error: '#FF4757',
  warning: '#FFA502',
  info: '#3742FA',
  white: '#FFFFFF',
  black: '#000000',
  grey50: '#FAFAFA',
  grey100: '#F5F5F5',
  grey200: '#EEEEEE',
  grey300: '#E0E0E0',
  grey400: '#BDBDBD',
  grey500: '#9E9E9E',
  grey600: '#757575',
  grey700: '#616161',
  grey800: '#424242',
  grey900: '#212121',
  background: {
    light: '#F8F9FE',
    dark: '#0D0D1A',
  },
  surface: {
    light: '#FFFFFF',
    dark: '#1A1A2E',
  },
  card: {
    light: '#FFFFFF',
    dark: '#16213E',
  },
  text: {
    light: '#1A1A2E',
    dark: '#F8F9FE',
  },
  textSecondary: {
    light: '#6B7280',
    dark: '#9CA3AF',
  },
  border: {
    light: '#E5E7EB',
    dark: '#2D2D44',
  },
  partner1Cursor: '#6C5CE7',
  partner2Cursor: '#FD79A8',
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  transparent: 'transparent',
  gradient: {
    primary: ['#FF6B6B', '#FF8E53'],
    secondary: ['#4ECDC4', '#44B09E'],
    sunset: ['#FF6B6B', '#FFE66D'],
    ocean: ['#667eea', '#764ba2'],
    love: ['#FF6B6B', '#FD79A8'],
    night: ['#0D0D1A', '#1A1A2E'],
    aurora: ['#4ECDC4', '#6C5CE7', '#FD79A8'],
  },
};

export const FONTS = {
  heading: {
    bold: 'Poppins-Bold',
    semiBold: 'Poppins-SemiBold',
    medium: 'Poppins-Medium',
  },
  body: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semiBold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
  },
  fun: {
    regular: 'Quicksand-Regular',
    medium: 'Quicksand-Medium',
    bold: 'Quicksand-Bold',
  },
};

export const SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  title: 36,
  hero: 48,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
};

export const RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  full: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  colored: (color) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  }),
};

export const SCREEN = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  isSmall: SCREEN_WIDTH < 375,
  isMedium: SCREEN_WIDTH >= 375 && SCREEN_WIDTH < 414,
  isLarge: SCREEN_WIDTH >= 414,
};

export const DRAWING = {
  minBrushSize: 1,
  maxBrushSize: 50,
  defaultBrushSize: 5,
  syncInterval: 50,
  maxUndoSteps: 30,
  defaultColors: [
    '#000000', '#FFFFFF', '#FF0000', '#FF6B6B', '#FF9F43',
    '#FFE66D', '#2ED573', '#4ECDC4', '#3742FA', '#6C5CE7',
    '#FD79A8', '#A29BFE', '#636E72', '#DFE6E9', '#B2BEC3',
    '#74B9FF', '#55EFC4', '#FFEAA7', '#FAB1A0', '#E17055',
  ],
  tools: ['brush', 'pencil', 'marker', 'eraser', 'fill', 'shape', 'text', 'sticker'],
  shapes: ['rectangle', 'circle', 'line', 'arrow', 'triangle', 'star', 'heart'],
};

export const ANIMATION = {
  fast: 200,
  normal: 300,
  slow: 500,
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
  bounce: {
    damping: 8,
    stiffness: 200,
    mass: 0.8,
  },
};
