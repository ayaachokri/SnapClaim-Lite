import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Svg, { Path, Rect, Circle, Polyline, Line } from 'react-native-svg';
import { ClaimStackParamList } from '../../types/navigation.types';
import { useClaimStore } from '../../store/claimStore';
import { cameraService, PhotoAngle, ANGLE_GUIDES } from '../../services/camera.service';
import useTheme from '../../theme/useTheme';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import { showToast } from '../../components/ui/Toast';

type Nav = StackNavigationProp<ClaimStackParamList, 'Step1_Photo'>;

const ANGLES: PhotoAngle[] = ['avant', 'arriere', 'gauche', 'droite', 'detail', 'general'];

// ── SVG angle icons ──────────────────────────────────────────────────────────
const AngleIcon = ({ angle, color, size = 22 }: { angle: PhotoAngle; color: string; size?: number }) => {
  const s = { stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (angle) {
    case 'avant':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 5L19 9V15L12 19L5 15V9L12 5Z" {...s} />
          <Path d="M12 5V19M5 9L19 9M5 15L19 15" {...s} strokeOpacity={0.4} />
          <Circle cx="12" cy="12" r="2" fill={color} />
        </Svg>
      );
    case 'arriere':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="4" y="7" width="16" height="10" rx="2" {...s} />
          <Path d="M8 7V5M16 7V5" {...s} />
          <Path d="M4 12H20" {...s} strokeOpacity={0.4} />
          <Circle cx="8"  cy="17" r="1.5" fill={color} />
          <Circle cx="16" cy="17" r="1.5" fill={color} />
        </Svg>
      );
    case 'gauche':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M4 12H20M4 12L9 7M4 12L9 17" {...s} />
        </Svg>
      );
    case 'droite':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M20 12H4M20 12L15 7M20 12L15 17" {...s} />
        </Svg>
      );
    case 'detail':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="11" cy="11" r="6" {...s} />
          <Path d="M15.5 15.5L20 20" {...s} />
          <Path d="M11 8V14M8 11H14" {...s} strokeOpacity={0.5} />
        </Svg>
      );
    case 'general':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M3 9V5H7M21 9V5H17M3 15V19H7M21 15V19H17" {...s} />
          <Rect x="7" y="7" width="10" height="10" rx="1" {...s} strokeOpacity={0.5} />
        </Svg>
      );
    default:
      return null;
  }
};

// ── Camera SVG icon ──────────────────────────────────────────────────────────
const CameraIcon = ({ color = '#fff', size = 22 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z"
      stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
    />
    <Circle cx="12" cy="13" r="4" stroke={color} strokeWidth={1.8} />
  </Svg>
);

// ── Gallery SVG icon ──────────────────────────────────────────────────────────
const GalleryIcon = ({ color = '#fff', size = 22 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="3" width="18" height="18" rx="2" stroke={color} strokeWidth={1.8} />
    <Path
      d="M3 15L8 10L11 13L15 8L21 15"
      stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
    />
    <Circle cx="8.5" cy="8.5" r="1.5" fill={color} />
  </Svg>
);

// ── Main ─────────────────────────────────────────────────────────────────────
const Step1_PhotoScreen = () => {
  const { theme }  = useTheme();
  const navigation = useNavigation<Nav>();
  const { photos, addPhoto, removePhoto } = useClaimStore();
  const [selectedAngle, setSelectedAngle] = useState<PhotoAngle>('avant');
  const [loading, setLoading] = useState(false);

  const handleCamera = async () => {
    launchCamera({ mediaType: 'photo', quality: 0.8, saveToPhotos: false }, async response => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets?.[0];
      if (!asset?.uri) return;
      setLoading(true);
      try {
        const photo = await cameraService.compressPhoto(asset.uri, selectedAngle);
        addPhoto(photo);
        showToast.success('Photo ajoutée ✅', `Angle ${selectedAngle} capturé`);
      } finally { setLoading(false); }
    });
  };

  const handleGallery = async () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8, selectionLimit: 1 }, async response => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets?.[0];
      if (!asset?.uri) return;
      setLoading(true);
      try {
        const photo = await cameraService.compressPhoto(asset.uri, selectedAngle);
        addPhoto(photo);
      } finally { setLoading(false); }
    });
  };

  const handleDelete = (index: number) => {
    Alert.alert('Supprimer', 'Supprimer cette photo ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => removePhoto(index) },
    ]);
  };

  const guide = ANGLE_GUIDES[selectedAngle];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ÉTAPE 1 / 4</Text>
        <Text style={styles.headerTitle}>Photos du sinistre</Text>
        <Text style={styles.headerSub}>Sélectionnez un angle et photographiez</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '25%' }]} />
        </View>
      </GradientHeader>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* ── Angle selector ── */}
        <Text style={[styles.sectionLabel, { color: theme.text3 }]}>
          ANGLE DE PRISE DE VUE
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.angleRow}>
          {ANGLES.map(angle => {
            const isActive  = selectedAngle === angle;
            const hasDone   = photos.some(p => p.angle === angle);
            return (
              <TouchableOpacity
                key={angle}
                style={[
                  styles.angleBtn,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  isActive && { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
                  hasDone && !isActive && { borderColor: '#00E5A0' },
                ]}
                onPress={() => setSelectedAngle(angle)}
                activeOpacity={0.75}
              >
                {hasDone && !isActive && (
                  <View style={styles.doneDot} />
                )}
                <AngleIcon
                  angle={angle}
                  color={isActive ? '#fff' : hasDone ? '#00E5A0' : theme.text2}
                  size={22}
                />
                <Text style={[
                  styles.angleLabel,
                  { color: isActive ? '#fff' : hasDone ? '#00E5A0' : theme.text2 },
                ]}>
                  {ANGLE_GUIDES[angle].label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── Hint ── */}
        <View style={[styles.hintBox, { backgroundColor: theme.surface, borderColor: '#6C63FF' + '40' }]}>
          <View style={styles.hintIconWrap}>
            <AngleIcon angle={selectedAngle} color="#6C63FF" size={20} />
          </View>
          <Text style={[styles.hintText, { color: theme.text2 }]}>
            {guide.hint}
          </Text>
          {photos.filter(p => p.angle === selectedAngle).length > 0 && (
            <View style={styles.hintDone}>
              <Text style={styles.hintDoneText}>✓</Text>
            </View>
          )}
        </View>

        {/* ── Camera & Gallery buttons ── */}
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.camBtn, { backgroundColor: '#FF4D6D' }]}
            onPress={handleCamera}
            activeOpacity={0.85}
          >
            <CameraIcon color="#fff" size={20} />
            <Text style={styles.camBtnText}>Caméra</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.camBtn, { backgroundColor: '#6C63FF' }]}
            onPress={handleGallery}
            activeOpacity={0.85}
          >
            <GalleryIcon color="#fff" size={20} />
            <Text style={styles.camBtnText}>Galerie</Text>
          </TouchableOpacity>
        </View>

        {/* ── Photos grid ── */}
        {photos.length > 0 && (
          <>
            <Text style={[styles.sectionLabel, { color: theme.text3, marginTop: 8 }]}>
              PHOTOS AJOUTÉES ({photos.length})
            </Text>
            <View style={styles.photoGrid}>
              {photos.map((photo, i) => (
                <View key={i} style={styles.photoWrap}>
                  <Image source={{ uri: photo.uri }} style={styles.photoThumb} resizeMode="cover" />
                  <View style={[styles.photoBadge, { backgroundColor: 'rgba(0,0,0,.65)' }]}>
                    <AngleIcon angle={photo.angle} color="#fff" size={12} />
                  </View>
                  <TouchableOpacity style={styles.photoDelete} onPress={() => handleDelete(i)}>
                    <Text style={styles.photoDeleteText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </>
        )}

        {/* ── Progress indicators ── */}
        <View style={styles.progressIndicators}>
          {ANGLES.map(angle => (
            <View
              key={angle}
              style={[
                styles.progressDot,
                {
                  backgroundColor: photos.some(p => p.angle === angle)
                    ? '#00E5A0'
                    : theme.surface2,
                },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.progressCount, { color: theme.text3 }]}>
          {photos.length} / 6 angles couverts
        </Text>

        {/* ── Next button ── */}
        <PrimaryButton
          label={`Continuer → Formulaire${photos.length > 0 ? ` (${photos.length} photo${photos.length > 1 ? 's' : ''})` : ''}`}
          onPress={() => navigation.navigate('Step2_Form')}
          disabled={photos.length === 0}
          loading={loading}
          style={{ marginTop: 8 }}
        />

        {photos.length === 0 && (
          <Text style={[styles.skipHint, { color: theme.text3 }]}>
            Ajoutez au moins une photo pour continuer
          </Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root:    { flex: 1 },
  backBtn: { marginBottom: 8 },
  backText:{ color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  stepBadge:    { fontSize: 9, fontWeight: '800', letterSpacing: 2, color: 'rgba(255,255,255,.5)', marginBottom: 4 },
  headerTitle:  { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 2 },
  headerSub:    { fontSize: 12, color: 'rgba(255,255,255,.6)', marginBottom: 12 },
  progressBar:  { height: 3, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 2 },
  progressFill: { height: 3, backgroundColor: '#00E5A0', borderRadius: 2 },
  body: { padding: 20, paddingBottom: 40 },
  sectionLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 10 },
  angleRow: { marginBottom: 14 },
  angleBtn: {
    alignItems:   'center',
    paddingHorizontal: 14,
    paddingVertical:   10,
    borderRadius:      12,
    borderWidth:       1.5,
    marginRight:       8,
    minWidth:          76,
    gap:               5,
    position:          'relative',
  },
  angleLabel: { fontSize: 10, fontWeight: '700' },
  doneDot: {
    position:        'absolute',
    top:             5,
    right:           5,
    width:           6,
    height:          6,
    borderRadius:    3,
    backgroundColor: '#00E5A0',
  },
  hintBox: {
    flexDirection:  'row',
    alignItems:     'center',
    borderWidth:    1.5,
    borderRadius:   12,
    padding:        14,
    marginBottom:   16,
    gap:            12,
  },
  hintIconWrap: {
    width:          38,
    height:         38,
    borderRadius:   10,
    backgroundColor: 'rgba(108,99,255,.12)',
    alignItems:     'center',
    justifyContent: 'center',
    flexShrink:     0,
  },
  hintText:    { flex: 1, fontSize: 13, lineHeight: 18 },
  hintDone: {
    width:          24,
    height:         24,
    borderRadius:   12,
    backgroundColor: '#00E5A0',
    alignItems:     'center',
    justifyContent: 'center',
  },
  hintDoneText: { color: '#002A1A', fontSize: 12, fontWeight: '800' },
  btnRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  camBtn: {
    flex:           1,
    height:         54,
    borderRadius:   14,
    alignItems:     'center',
    justifyContent: 'center',
    flexDirection:  'row',
    gap:            8,
  },
  camBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  photoWrap:   { width: 100, height: 100, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  photoThumb:  { width: '100%', height: '100%' },
  photoBadge:  { position: 'absolute', bottom: 4, left: 4, borderRadius: 7, padding: 4 },
  photoDelete: { position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(255,77,109,.9)', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  photoDeleteText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  progressIndicators: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginBottom: 6 },
  progressDot:  { width: 28, height: 4, borderRadius: 2 },
  progressCount:{ fontSize: 11, textAlign: 'center', fontWeight: '600', marginBottom: 16 },
  skipHint:     { fontSize: 11, textAlign: 'center', marginTop: 8 },
});

export default Step1_PhotoScreen;