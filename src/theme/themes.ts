import { LightTheme, DarkTheme, Brand, Semantic } from '../constants/colors';
import { spacing, radius, shadows } from '../constants/spacing';
import { Fonts } from '../constants/typography';

export const lightTheme = {
  ...LightTheme,
  brand:    Brand,
  semantic: Semantic,
  fonts:    Fonts,
  spacing,
  radius,
  shadows,
  isDark: false,
};

export const darkTheme = {
  ...DarkTheme,
  brand:    Brand,
  semantic: Semantic,
  fonts:    Fonts,
  spacing,
  radius,
  shadows,
  isDark: true,
};

export type AppTheme = typeof lightTheme;