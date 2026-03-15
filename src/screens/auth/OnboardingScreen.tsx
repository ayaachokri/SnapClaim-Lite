import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types/navigation.types';
import useTheme from '../../theme/useTheme';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import OutlineButton  from '../../components/ui/OutlineButton';
import GradientHeader from '../../components/layout/GradientHeader';

type Nav = StackNavigationProp<AuthStackParamList, 'Onboarding'>;

const FEATURES = [
  {
    icon:  '📸',
    title: 'Photos guidées',
    desc:  'Capturez chaque angle du sinistre avec nos guides visuels intégrés.',
  },
  {
    icon:  '📍',
    title: 'Localisation automatique',
    desc:  'Le GPS remplit l\'adresse automatiquement — plus d\'erreurs de saisie.',
  },
  {
    icon:  '✍️',
    title: 'Signature électronique',
    desc:  'Signez votre constat directement sur l\'écran, certifié et horodaté.',
  },
];

const OnboardingScreen = () => {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<Nav>();

  // animation values for each feature card
  const anims = useRef(FEATURES.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // stagger cards in
    Animated.stagger(
      120,
      anims.map(anim =>
        Animated.timing(anim, {
          toValue:         1,
          duration:        400,
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, []);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="light-content" />

      {/* ── GRADIENT HEADER ── */}
      <GradientHeader minHeight={320}>
        {/* logo row */}
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            <Text style={styles.logoEmoji}>📸</Text>
          </View>
          <Text style={styles.logoName}>SnapClaim</Text>
          <View style={[styles.liteBadge, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Text style={styles.liteText}>LITE</Text>
          </View>
        </View>

        {/* hero text */}
        <Text style={styles.heroTitle}>
          Votre constat{'\n'}
          <Text style={{ color: '#FFB020' }}>en 3 minutes</Text>
        </Text>
        <Text style={styles.heroSub}>
          Documentez, signez et partagez depuis votre téléphone
        </Text>
      </GradientHeader>

      {/* ── FEATURE CARDS ── */}
      <View style={[styles.body, { backgroundColor: theme.bg }]}>
        {FEATURES.map((f, i) => {
          const opacity     = anims[i];
          const translateY  = anims[i].interpolate({
            inputRange:  [0, 1],
            outputRange: [24, 0],
          });

          return (
            <Animated.View
              key={i}
              style={[
                styles.featureCard,
                {
                  backgroundColor: theme.surface,
                  borderColor:     theme.border,
                  opacity,
                  transform: [{ translateY }],
                },
              ]}
            >
              <View style={[styles.featureIcon, { backgroundColor: theme.surface2 }]}>
                <Text style={styles.featureEmoji}>{f.icon}</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={[styles.featureTitle, { color: theme.text1 }]}>{f.title}</Text>
                <Text style={[styles.featureDesc,  { color: theme.text2 }]}>{f.desc}</Text>
              </View>
            </Animated.View>
          );
        })}

        {/* ── CTA SECTION ── */}
        <View style={[styles.ctaCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.ctaLabel, { color: theme.text3 }]}>COMMENCER</Text>

          <PrimaryButton
            label="Se connecter"
            onPress={() => navigation.navigate('Login')}
          />
          <OutlineButton
            label="Créer mon compte gratuit"
            onPress={() => navigation.navigate('Register')}
          />

          <Text style={[styles.terms, { color: theme.text3 }]}>
            Gratuit · Sans engagement · Données sécurisées 🔒
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },

  // header
  logoRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            10,
    marginBottom:   24,
  },
  logoBox: {
    width:        40,
    height:       40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems:     'center',
    justifyContent: 'center',
  },
  logoEmoji:  { fontSize: 20 },
  logoName: {
    fontSize:   20,
    fontWeight: '800',
    color:      '#fff',
  },
  liteBadge: {
    borderRadius:    6,
    paddingHorizontal: 8,
    paddingVertical:   3,
  },
  liteText: {
    fontSize:      9,
    fontWeight:    '800',
    color:         '#fff',
    letterSpacing: 1.5,
  },
  heroTitle: {
    fontSize:   32,
    fontWeight: '800',
    color:      '#fff',
    lineHeight: 40,
    marginBottom: 10,
  },
  heroSub: {
    fontSize:   14,
    color:      'rgba(255,255,255,0.6)',
    lineHeight: 20,
  },

  // body
  body: {
    flex:    1,
    padding: 20,
    gap:     12,
  },
  featureCard: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            14,
    borderRadius:   16,
    borderWidth:    1,
    padding:        16,
  },
  featureIcon: {
    width:        48,
    height:       48,
    borderRadius: 14,
    alignItems:     'center',
    justifyContent: 'center',
    flexShrink:     0,
  },
  featureEmoji: { fontSize: 22 },
  featureText:  { flex: 1 },
  featureTitle: {
    fontSize:     13,
    fontWeight:   '800',
    marginBottom: 3,
  },
  featureDesc: {
    fontSize:   12,
    lineHeight: 17,
  },

  // cta
  ctaCard: {
    borderRadius: 20,
    borderWidth:  1,
    padding:      20,
    gap:          12,
    marginTop:    4,
  },
  ctaLabel: {
    fontSize:      9,
    fontWeight:    '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign:     'center',
    marginBottom:  2,
  },
  terms: {
    fontSize:  11,
    textAlign: 'center',
    marginTop: 4,
  },
});

export default OnboardingScreen;