export const Brand = {
  coral:      '#4F46E5',
  coralDark:  '#4338CA',
  violet:     '#7C3AED',
  violetDark: '#6D28D9',
  lime:       '#10B981',
  limeDark:   '#059669',
  amber:      '#F59E0B',
  amberDark:  '#D97706',
  sky:        '#6366F1',
  pink:       '#A78BFA',
};

export const LightTheme = {
  bg:           '#F5F3FF',
  bgSecondary:  '#EDE9FE',
  surface:      '#FFFFFF',
  surface2:     '#F5F3FF',
  surface3:     '#EDE9FE',
  border:       'rgba(79,70,229,0.10)',
  borderStrong: 'rgba(79,70,229,0.22)',
  text1:        '#1E1B4B',
  text2:        '#4338CA',
  text3:        '#6B7280',
  navBg:        '#FFFFFF',
  navBorder:    'rgba(79,70,229,0.10)',
  shadow:       'rgba(79,70,229,0.10)',
  headerGrad:   ['#4F46E5', '#7C3AED', '#6366F1'] as string[],
};

export const DarkTheme = {
  bg:           '#0F0B2A',
  bgSecondary:  '#16123A',
  surface:      '#1A1640',
  surface2:     '#221E50',
  surface3:     '#2A2660',
  border:       'rgba(129,140,248,0.15)',
  borderStrong: 'rgba(129,140,248,0.28)',
  text1:        '#E0E7FF',
  text2:        '#A5B4FC',
  text3:        '#6366F1',
  navBg:        '#1A1640',
  navBorder:    'rgba(129,140,248,0.12)',
  shadow:       'rgba(0,0,0,0.50)',
  headerGrad:   ['#1E1B4B', '#2D1B69', '#3730A3'] as string[],
};

export const Semantic = {
  successBg:   'rgba(16,185,129,0.12)',
  successText: '#059669',
  sharedBg:    'rgba(99,102,241,0.12)',
  sharedText:  '#4F46E5',
  pendingBg:   'rgba(245,158,11,0.12)',
  pendingText: '#D97706',
  errorBg:     'rgba(220,38,38,0.12)',
  errorText:   '#DC2626',
};

export type Theme = typeof LightTheme;