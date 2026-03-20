import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectDarkMode } from '../store/slices/settingsSlice';
import { COLORS } from '../theme';

/**
 * useTheme - Centralized theme hook for dark/light mode.
 *
 * Returns a `colors` object with all theme-aware color values
 * and a `darkMode` boolean. Use in any screen or component:
 *
 *   const { darkMode, colors } = useTheme();
 */
const useTheme = () => {
  const darkMode = useSelector(selectDarkMode);

  const colors = useMemo(
    () => ({
      bg: darkMode ? COLORS.background.dark : COLORS.background.light,
      card: darkMode ? COLORS.card.dark : COLORS.white,
      surface: darkMode ? COLORS.surface.dark : COLORS.grey50,
      text: darkMode ? COLORS.text.dark : COLORS.text.light,
      textSecondary: darkMode ? COLORS.textSecondary.dark : COLORS.textSecondary.light,
      border: darkMode ? COLORS.border.dark : COLORS.grey200,
      statusBar: darkMode ? 'light-content' : 'dark-content',
      icon: darkMode ? COLORS.grey400 : COLORS.grey600,
      inputBg: darkMode ? COLORS.surface.dark : COLORS.white,
      buttonBg: darkMode ? COLORS.grey800 : COLORS.white,
      overlay: darkMode ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.4)',
      placeholder: darkMode ? COLORS.grey600 : COLORS.grey400,
    }),
    [darkMode],
  );

  return { darkMode, colors };
};

export default useTheme;
