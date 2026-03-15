import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import useTheme from '../../theme/useTheme';
import { ClaimFormData } from '../../types/claim.types';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import OutlineButton  from '../../components/ui/OutlineButton';
import LocationCard   from '../../components/ui/LocationCard';
import { useLocation } from '../../hooks/useLocation';
import GradientHeader from '../../components/layout/GradientHeader';
import { CapturedPhoto, PhotoAngle, ANGLE_GUIDES } from '../../services/camera.service';

interface Props {
  form:      ClaimFormData;
  onChange:  (data: Partial<ClaimFormData>) => void;
  onNext:    () => void;
  onBack:    () => void;
  onOpenCamera: (angle: PhotoAngle) => void;
}

const SUGGESTED_ANGLES: PhotoAngle[] = ['avant', 'arriere', 'gauche', 'droite', 'detail'];

const ClaimStep2Screen: React.FC<Props> = ({
  form, onChange, onNext, onBack, onOpenCamera,
}) => {
  const { theme } = useTheme();
  const { location, isLoading, error, fetchLocation } = useLocation();

  const handleLocationFetch = async () => {
    const loc = await fetchLocation();
    if (loc) {
      onChange({
        address:   loc.address,
        city:      loc.city,
        latitude:  loc.latitude,
        longitude: loc.longitude,
      });
    }
  };

  const takenAngles = new Set(form.photos.map((p: CapturedPhoto) => p.angle));

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ETAPE 2 / 4</Text>
        <Text style={styles.headerTitle}>Localisation & Photos</Text>
        <Text style={styles.headerSub}>Documentez la scène</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '50%' }]} />
        </View>
      </GradientHeader>

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* Location */}
        <LocationCard
          location={location}
          isLoading={isLoading}
          error={error}
          onFetch={handleLocationFetch}
        />

        {/* Photos section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text1 }]}>
              Photos ({form.photos.length})
            </Text>
            <Text style={[styles.sectionSub, { color: theme.text3 }]}>
              Recommandé : 4-6 angles
            </Text>
          </View>

          {/* Angle suggestions */}
          <View style={styles.angleRow}>
            {SUGGESTED_ANGLES.map(angle => {
              const guide   = ANGLE_GUIDES[angle];
              const isDone  = takenAngles.has(angle);
              return (
                <TouchableOpacity
                  key={angle}
                  style={[
                    styles.angleChip,
                    {
                      backgroundColor: isDone ? 'rgba(0,229,160,.1)' : theme.surface,
                      borderColor:     isDone ? '#00E5A0' : theme.border,
                    },
                  ]}
                  onPress={() => onOpenCamera(angle)}
                >
                  <Text style={styles.angleEmoji}>{isDone ? '✅' : guide.icon}</Text>
                  <Text style={[styles.angleLabel, { color: isDone ? '#00E5A0' : theme.text2 }]}>
                    {guide.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Photo thumbnails */}
          {form.photos.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbRow}>
              {form.photos.map((photo: CapturedPhoto, i: number) => (
                <View key={i} style={styles.thumbWrap}>
                  <Image source={{ uri: photo.uri }} style={styles.thumb} resizeMode="cover" />
                  <Text style={styles.thumbLabel}>{ANGLE_GUIDES[photo.angle].icon}</Text>
                </View>
              ))}
              <TouchableOpacity
                style={[styles.addThumb, { borderColor: theme.border, backgroundColor: theme.surface }]}
                onPress={() => onOpenCamera('general')}
              >
                <Text style={{ fontSize: 22, color: '#6C63FF' }}>+</Text>
              </TouchableOpacity>
            </ScrollView>
          )}

          {form.photos.length === 0 && (
            <TouchableOpacity
              style={[styles.cameraPrompt, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => onOpenCamera('avant')}
            >
              <Text style={styles.cameraPromptIcon}>📸</Text>
              <Text style={[styles.cameraPromptText, { color: theme.text2 }]}>
                Appuyez pour photographier le sinistre
              </Text>
              <Text style={[styles.cameraPromptSub, { color: theme.text3 }]}>
                Commencez par la face avant
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <PrimaryButton
          label="Suivant — Autres parties →"
          onPress={onNext}
          disabled={form.photos.length === 0}
        />
        <OutlineButton label="← Retour" onPress={onBack} />

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root:        { flex: 1 },
  backBtn:     { marginBottom: 8 },
  backText:    { color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  stepBadge:   { fontSize: 9, fontWeight: '800', letterSpacing: 2, color: 'rgba(255,255,255,.5)', marginBottom: 4 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 2 },
  headerSub:   { fontSize: 12, color: 'rgba(255,255,255,.6)', marginBottom: 12 },
  progressBar: { height: 3, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 2 },
  progressFill:{ height: 3, backgroundColor: '#FF4D6D', borderRadius: 2 },

  body:        { padding: 20, gap: 16, paddingBottom: 40 },

  section:       { gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle:  { fontSize: 14, fontWeight: '800' },
  sectionSub:    { fontSize: 11 },

  angleRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  angleChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  angleEmoji:{ fontSize: 12 },
  angleLabel:{ fontSize: 10, fontWeight: '700' },

  thumbRow:  { marginTop: 4 },
  thumbWrap: { marginRight: 10, position: 'relative' },
  thumb:     { width: 80, height: 80, borderRadius: 10 },
  thumbLabel:{ position: 'absolute', bottom: 4, right: 4, fontSize: 14 },
  addThumb:  { width: 80, height: 80, borderRadius: 10, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },

  cameraPrompt:     { borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', padding: 24, alignItems: 'center', gap: 6 },
  cameraPromptIcon: { fontSize: 32 },
  cameraPromptText: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  cameraPromptSub:  { fontSize: 11, textAlign: 'center' },
});

export default ClaimStep2Screen;