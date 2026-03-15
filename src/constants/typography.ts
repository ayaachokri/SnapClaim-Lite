import { StyleSheet } from 'react-native';

export const Fonts = {
  display:  'System',
  heading:  'System',
  body:     'System',
  bodyMed:  'System',
  bodySemi: 'System',
  bodyBold: 'System',
};

export const TextStyles = StyleSheet.create({
  display: {
    fontSize:      28,
    lineHeight:    33,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize:      24,
    lineHeight:    29,
    letterSpacing: -0.3,
  },
  h2: {
    fontSize:      20,
    lineHeight:    24,
    letterSpacing: -0.2,
  },
  h3: {
    fontSize:   16,
    lineHeight: 20,
  },
  body: {
    fontSize:   14,
    lineHeight: 22,
  },
  bodyMed: {
    fontSize:   14,
    lineHeight: 22,
  },
  bodySm: {
    fontSize:   12,
    lineHeight: 18,
  },
  caption: {
    fontSize:   11,
    lineHeight: 15,
  },
  label: {
    fontSize:      9,
    lineHeight:    12,
    letterSpacing: 1.8,
  },
  button: {
    fontSize:      15,
    lineHeight:    20,
    letterSpacing: 0.2,
  },
  chip: {
    fontSize:   10,
    lineHeight: 13,
  },
});