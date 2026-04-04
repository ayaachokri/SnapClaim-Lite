import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, StatusBar, Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types/navigation.types';
import useTheme from '../../theme/useTheme';
import PrimaryButton from '../../components/ui/PrimaryButton';
import OutlineButton from '../../components/ui/OutlineButton';

type Nav = StackNavigationProp<AuthStackParamList, 'Onboarding'>;
const { width: SW, height: SH } = Dimensions.get('window');

const OnboardingScreen = () => {
  const { theme }  = useTheme();
  const { t }      = useTranslation();
  const navigation = useNavigation<Nav>();

  const FEATURES = [
    { icon: '📸', title: t('onboarding.f1title'), desc: t('onboarding.f1desc'), color: '#4F46E5', colorLight: 'rgba(79,70,229,.12)'   },
    { icon: '📍', title: t('onboarding.f2title'), desc: t('onboarding.f2desc'), color: '#7C3AED', colorLight: 'rgba(124,58,237,.12)'  },
    { icon: '✍️', title: t('onboarding.f3title'), desc: t('onboarding.f3desc'), color: '#6366F1', colorLight: 'rgba(99,102,241,.12)'  },
    { icon: '📤', title: t('onboarding.f4title'), desc: t('onboarding.f4desc'), color: '#A78BFA', colorLight: 'rgba(167,139,250,.12)' },
  ];

  const STATS = [
    { n: t('onboarding.stat1n'), l: t('onboarding.stat1l') },
    { n: t('onboarding.stat2n'), l: t('onboarding.stat2l') },
    { n: t('onboarding.stat3n'), l: t('onboarding.stat3l') },
  ];

  const scrollY     = useRef(new Animated.Value(0)).current;
  const logoScale   = useRef(new Animated.Value(0)).current;
  const logoPulse   = useRef(new Animated.Value(1)).current;
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroY       = useRef(new Animated.Value(30)).current;
  const cardAnims   = useRef(FEATURES.map(() => ({
    opacity:    new Animated.Value(0),
    translateY: new Animated.Value(40),
    scale:      new Animated.Value(0.92),
  }))).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaY       = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.spring(logoScale, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true, delay: 100 }).start();

    const pulse = () => {
      Animated.sequence([
        Animated.timing(logoPulse, { toValue: 1.06, duration: 1200, useNativeDriver: true }),
        Animated.timing(logoPulse, { toValue: 1,    duration: 1200, useNativeDriver: true }),
      ]).start(() => pulse());
    };
    setTimeout(pulse, 800);

    Animated.parallel([
      Animated.timing(heroOpacity, { toValue: 1, duration: 500, delay: 300, useNativeDriver: true }),
      Animated.spring(heroY, { toValue: 0, tension: 60, friction: 8, delay: 300, useNativeDriver: true }),
    ]).start();

    Animated.stagger(100, cardAnims.map(anim =>
      Animated.parallel([
        Animated.spring(anim.translateY, { toValue: 0, tension: 70, friction: 9, useNativeDriver: true }),
        Animated.timing(anim.opacity,    { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.spring(anim.scale,      { toValue: 1, tension: 70, friction: 9, useNativeDriver: true }),
      ])
    )).start();

    Animated.parallel([
      Animated.timing(ctaOpacity, { toValue: 1, duration: 500, delay: 700, useNativeDriver: true }),
      Animated.spring(ctaY,       { toValue: 0, tension: 60, friction: 8, delay: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  const blob1Y = scrollY.interpolate({ inputRange: [0, 300], outputRange: [0, -60], extrapolate: 'clamp' });
  const blob2Y = scrollY.interpolate({ inputRange: [0, 300], outputRange: [0, -30], extrapolate: 'clamp' });

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerBg} />
          <Animated.View style={[styles.blob1, { transform: [{ translateY: blob1Y }] }]} pointerEvents="none" />
          <Animated.View style={[styles.blob2, { transform: [{ translateY: blob2Y }] }]} pointerEvents="none" />
          <View style={styles.blob3} pointerEvents="none" />

          <View style={styles.headerContent}>
            <Animated.View style={[styles.logoRow, { transform: [{ scale: logoScale }, { scale: logoPulse }] }]}>
              <View style={styles.logoBox}>
                <Text style={styles.logoEmoji}>📸</Text>
              </View>
              <Text style={styles.logoName}>SnapClaim</Text>
              <View style={styles.liteBadge}>
                <Text style={styles.liteText}>LITE</Text>
              </View>
            </Animated.View>

            <Animated.View style={{ opacity: heroOpacity, transform: [{ translateY: heroY }] }}>
              <Text style={styles.heroTitle}>
                {t('onboarding.heroTitle')}{'\n'}
                <Text style={styles.heroAccent}>{t('onboarding.heroAccent')}</Text>
              </Text>
              <Text style={styles.heroSub}>{t('onboarding.heroSub')}</Text>
              <View style={styles.statsRow}>
                {STATS.map((s, i) => (
                  <View key={i} style={styles.statItem}>
                    <Text style={styles.statN}>{s.n}</Text>
                    <Text style={styles.statL}>{s.l}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>
          </View>
        </View>

        {/* BODY */}
        <View style={[styles.body, { backgroundColor: theme.bg }]}>
          <Text style={[styles.sectionLabel, { color: theme.text3 }]}>
            {t('onboarding.features')}
          </Text>

          {FEATURES.map((f, i) => (
            <Animated.View
              key={i}
              style={[
                styles.featureCard,
                {
                  backgroundColor: theme.surface,
                  borderColor:     theme.border,
                  opacity:         cardAnims[i].opacity,
                  transform: [
                    { translateY: cardAnims[i].translateY },
                    { scale: cardAnims[i].scale },
                  ],
                },
              ]}
            >
              <View style={[styles.featureBar, { backgroundColor: f.color }]} />
              <View style={[styles.featureIconWrap, { backgroundColor: f.colorLight }]}>
                <Text style={styles.featureEmoji}>{f.icon}</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={[styles.featureTitle, { color: theme.text1 }]}>{f.title}</Text>
                <Text style={[styles.featureDesc,  { color: theme.text2 }]}>{f.desc}</Text>
              </View>
              <Text style={[styles.featureArrow, { color: f.color }]}>›</Text>
            </Animated.View>
          ))}

          {/* CTA */}
          <Animated.View
            style={[
              styles.ctaCard,
              { borderColor: theme.border, opacity: ctaOpacity, transform: [{ translateY: ctaY }] },
            ]}
          >
            <View style={styles.ctaBg} />
            <View style={styles.ctaBlob} />
            <View style={styles.ctaContent}>
              <Text style={styles.ctaTitle}>{t('onboarding.ctaTitle')}</Text>
              <Text style={[styles.ctaSub, { color: theme.text2 }]}>{t('onboarding.ctaSub')}</Text>
              <PrimaryButton label={t('onboarding.login')}    onPress={() => navigation.navigate('Login')}    />
              <OutlineButton label={t('onboarding.register')} onPress={() => navigation.navigate('Register')} />
              <View style={styles.trustRow}>
                {[t('onboarding.trust1'), t('onboarding.trust2'), t('onboarding.trust3')].map((label, i) => (
                  <View key={i} style={[styles.trustBadge, { backgroundColor: theme.surface2 }]}>
                    <Text style={[styles.trustText, { color: theme.text3 }]}>{label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </Animated.View>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root:           { flex: 1 },
  header:         { minHeight: 360, position: 'relative', overflow: 'hidden', paddingBottom: 32 },
  headerBg:       { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#1E1B4B' },
  blob1:          { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(99,102,241,.22)',  top: -80,  right: -60 },
  blob2:          { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(124,58,237,.15)', bottom: -60, left: -40 },
  blob3:          { position: 'absolute', width: 150, height: 150, borderRadius: 75,  backgroundColor: 'rgba(167,139,250,.08)', top: '40%' as any, right: '20%' as any },
  headerContent:  { padding: 24, paddingTop: 56, gap: 20, position: 'relative', zIndex: 1 },
  logoRow:        { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start' },
  logoBox:        { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,.2)', alignItems: 'center', justifyContent: 'center' },
  logoEmoji:      { fontSize: 22 },
  logoName:       { fontSize: 22, fontWeight: '800', color: '#fff' },
  liteBadge:      { backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  liteText:       { fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 1.5 },
  heroTitle:      { fontSize: 34, fontWeight: '800', color: '#fff', lineHeight: 42, marginBottom: 10 },
  heroAccent:     { color: '#A78BFA' },
  heroSub:        { fontSize: 14, color: 'rgba(255,255,255,.55)', lineHeight: 22, marginBottom: 20 },
  statsRow:       { flexDirection: 'row', gap: 12 },
  statItem:       { backgroundColor: 'rgba(255,255,255,.08)', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14, alignItems: 'center', gap: 2 },
  statN:          { fontSize: 15, fontWeight: '800', color: '#fff' },
  statL:          { fontSize: 9, color: 'rgba(255,255,255,.45)', fontWeight: '600' },
  body:           { padding: 16, gap: 10, paddingBottom: 40 },
  sectionLabel:   { fontSize: 9, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4, marginLeft: 4 },
  featureCard:    { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 16, borderWidth: 1, padding: 14, paddingLeft: 0, overflow: 'hidden' },
  featureBar:     { width: 3, alignSelf: 'stretch', borderRadius: 0, marginRight: 2 },
  featureIconWrap:{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  featureEmoji:   { fontSize: 22 },
  featureText:    { flex: 1 },
  featureTitle:   { fontSize: 13, fontWeight: '800', marginBottom: 3 },
  featureDesc:    { fontSize: 12, lineHeight: 17 },
  featureArrow:   { fontSize: 22, fontWeight: '300', marginRight: 8 },
  ctaCard:        { borderRadius: 20, borderWidth: 1, overflow: 'hidden', marginTop: 6, position: 'relative' },
  ctaBg:          { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(79,70,229,.06)' },
  ctaBlob:        { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(79,70,229,.08)', top: -80, right: -60 },
  ctaContent:     { padding: 20, gap: 12, position: 'relative', zIndex: 1 },
  ctaTitle:       { fontSize: 20, fontWeight: '800', color: '#fff', textAlign: 'center' },
  ctaSub:         { fontSize: 13, textAlign: 'center', lineHeight: 19, marginBottom: 4 },
  trustRow:       { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 4 },
  trustBadge:     { borderRadius: 20, paddingVertical: 5, paddingHorizontal: 12 },
  trustText:      { fontSize: 11, fontWeight: '700' },
});

export default OnboardingScreen;