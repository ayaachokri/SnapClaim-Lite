// src/screens/claim/Step1_PhotoScreen.tsx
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
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { ClaimStackParamList } from '../../types/navigation.types';
import { useClaimStore } from '../../store/claimStore';
import { cameraService, PhotoAngle, ANGLE_GUIDES } from '../../services/camera.service';
import useTheme from '../../theme/useTheme';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';

type Nav = StackNavigationProp<ClaimStackParamList, 'Step1_Photo'>;

const ANGLES: PhotoAngle[] = ['avant', 'arriere', 'gauche', 'droite', 'detail', 'general'];

const Step1_PhotoScreen = () => {
  const { theme }  = useTheme();
  const navigation = useNavigation<Nav>();
  const { photos, addPhoto, removePhoto } = useClaimStore();
  const [selectedAngle, setSelectedAngle] = useState<PhotoAngle>('avant');
  const [loading, setLoading] = useState(false);

  // ── Take photo with camera ────────────────────────────────────────────────
  const handleCamera = async () => {
    launchCamera(
      { mediaType: 'photo', quality: 0.8, saveToPhotos: false },
      async response => {
        if (response.didCancel || response.errorCode) return;
        const asset = response.assets?.[0];
        if (!asset?.uri) return;
        setLoading(true);
        try {
          const photo = await cameraService.compressPhoto(asset.uri, selectedAngle);
          addPhoto(photo);
        } finally {
          setLoading(false);
        }
      }
    );
  };

  // ── Pick from gallery ────────────────────────────────────────────────────
  const handleGallery = async () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.8, selectionLimit: 1 },
      async response => {
        if (response.didCancel || response.errorCode) return;
        const asset = response.assets?.[0];
        if (!asset?.uri) return;
        setLoading(true);
        try {
          const photo = await cameraService.compressPhoto(asset.uri, selectedAngle);
          addPhoto(photo);
        } finally {
          setLoading(false);
        }
      }
    );
  };

  // ── Delete photo ──────────────────────────────────────────────────────────
  const handleDelete = (index: number) => {
    Alert.alert('Supprimer', 'Supprimer cette photo ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => removePhoto(index) },
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ÉTAPE 1 / 4</Text>
        <Text style={styles.headerTitle}>📸 Photos</Text>
        <Text style={styles.headerSub}>Photographiez les dégâts</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '25%' }]} />
        </View>
      </GradientHeader>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}>

        {/* ── Angle selector ── */}
        <Text style={[styles.sectionLabel, { color: theme.text3 }]}>
          SÉLECTIONNEZ L'ANGLE
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.angleRow}>
          {ANGLES.map(angle => (
            <TouchableOpacity
              key={angle}
              style={[
                styles.angleBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
                selectedAngle === angle && styles.angleBtnActive,
              ]}
              onPress={() => setSelectedAngle(angle)}
              activeOpacity={0.7}>
              <Text style={styles.angleIcon}>{ANGLE_GUIDES[angle].icon}</Text>
              <Text style={[
                styles.angleLabel,
                { color: selectedAngle === angle ? '#fff' : theme.text2 },
              ]}>
                {ANGLE_GUIDES[angle].label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Hint ── */}
        <View style={[styles.hintBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={styles.hintIcon}>{ANGLE_GUIDES[selectedAngle].icon}</Text>
          <Text style={[styles.hintText, { color: theme.text2 }]}>
            {ANGLE_GUIDES[selectedAngle].hint}
          </Text>
        </View>

        {/* ── Camera buttons ── */}
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.camBtn, { backgroundColor: '#FF4D6D' }]}
            onPress={handleCamera}
            activeOpacity={0.85}>
            <Text style={styles.camBtnIcon}>📷</Text>
            <Text style={styles.camBtnText}>Caméra</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.camBtn, { backgroundColor: '#6C63FF' }]}
            onPress={handleGallery}
            activeOpacity={0.85}>
            <Text style={styles.camBtnIcon}>🖼️</Text>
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
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.photoThumb}
                    resizeMode="cover"
                  />
                  <View style={styles.photoBadge}>
                    <Text style={styles.photoBadgeText}>
                      {ANGLE_GUIDES[photo.angle].icon}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.photoDelete}
                    onPress={() => handleDelete(i)}>
                    <Text style={styles.photoDeleteText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </>
        )}

        {/* ── Next button ── */}
        <PrimaryButton
          label={`Continuer → Formulaire (${photos.length} photo${photos.length > 1 ? 's' : ''})`}
          onPress={() => navigation.navigate('Step2_Form')}
          disabled={photos.length === 0}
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

  angleRow: { marginBottom: 12 },
  angleBtn: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    marginRight: 8,
    minWidth: 80,
  },
  angleBtnActive: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  angleIcon:  { fontSize: 20, marginBottom: 4 },
  angleLabel: { fontSize: 10, fontWeight: '700' },

  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    gap: 10,
  },
  hintIcon: { fontSize: 20 },
  hintText: { flex: 1, fontSize: 13, lineHeight: 18 },

  btnRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  camBtn: {
    flex: 1,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  camBtnIcon: { fontSize: 20 },
  camBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  photoWrap:   { width: 100, height: 100, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  photoThumb:  { width: '100%', height: '100%' },
  photoBadge:  { position: 'absolute', bottom: 4, left: 4, backgroundColor: 'rgba(0,0,0,.6)', borderRadius: 8, padding: 3 },
  photoBadgeText: { fontSize: 12 },
  photoDelete: { position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(255,77,109,.9)', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  photoDeleteText: { color: '#fff', fontSize: 10, fontWeight: '800' },

  skipHint: { fontSize: 11, textAlign: 'center', marginTop: 8 },
});

export default Step1_PhotoScreen;