export const Brand = {
  coral:      '#FF4D6D',
  coralDark:  '#D93D2F',
  violet:     '#6C63FF',
  violetDark: '#4F47E0',
  lime:       '#00E5A0',
  limeDark:   '#00A870',
  amber:      '#FFB020',
  amberDark:  '#CC8000',
  sky:        '#00C2FF',
  pink:       '#FF79C6',
};

export const LightTheme = {
  bg:           '#F4F2FF',
  bgSecondary:  '#EDE9FF',
  surface:      '#FFFFFF',
  surface2:     '#F8F6FF',
  surface3:     '#EDE9FF',
  border:       'rgba(108,99,255,0.12)',
  borderStrong: 'rgba(108,99,255,0.22)',
  text1:        '#1A1640',
  text2:        '#6B6690',
  text3:        '#9E9BBF',
  navBg:        '#FFFFFF',
  navBorder:    'rgba(108,99,255,0.10)',
  shadow:       'rgba(108,99,255,0.10)',
  headerGrad:   ['#6C63FF', '#9B5DE5', '#FF4D6D'] as string[],
};

export const DarkTheme = {
  bg:           '#0D0B1E',
  bgSecondary:  '#130F2A',
  surface:      '#1C1836',
  surface2:     '#221E3E',
  surface3:     '#2A2650',
  border:       'rgba(108,99,255,0.18)',
  borderStrong: 'rgba(108,99,255,0.30)',
  text1:        '#F0EEFF',
  text2:        '#8E89C0',
  text3:        '#5A5680',
  navBg:        '#1C1836',
  navBorder:    'rgba(108,99,255,0.15)',
  shadow:       'rgba(0,0,0,0.50)',
  headerGrad:   ['#2D1B6B', '#3D1A5E', '#5C1A2E'] as string[],
};

export const Semantic = {
  successBg:   'rgba(0,229,160,0.12)',
  successText: '#00A870',
  sharedBg:    'rgba(108,99,255,0.12)',
  sharedText:  '#4F47E0',
  pendingBg:   'rgba(255,176,32,0.12)',
  pendingText: '#B87800',
  errorBg:     'rgba(255,77,109,0.12)',
  errorText:   '#D93D2F',
};

export type Theme = typeof LightTheme;