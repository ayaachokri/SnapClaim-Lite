import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import useTheme from '../../theme/useTheme';
import { CapturedPhoto, ANGLE_GUIDES, cameraService } from '../../services/camera.service';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import OutlineButton  from '../../components/ui/OutlineButton';

const { width: SW } = Dimensions.get('window');

interface PhotoReviewProps {
  photos:     CapturedPhoto[];
  onAddMore:  () => void;
  onConfirm:  (photos: CapturedPhoto[]) => void;
  onBack:     () => void;
}

const PhotoReviewScreen: React.FC<PhotoReviewProps> = ({
  photos, onAddMore, onConfirm, onBack,
}) => {
  const { theme } = useTheme();
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={onBack}>
          <Text style={[styles.backBtn, { color: theme.text2 }]}>← Retour</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text1 }]}>Photos ({photos.length})</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Photo grid */}
      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {photos.map((photo, i) => {
          const guide = ANGLE_GUIDES[photo.angle];
          const isSel = selected === i;
          return (
            <TouchableOpacity
              key={i}
              style={[
                styles.photoCard,
                { borderColor: isSel ? '#FF4D6D' : theme.border },
                { backgroundColor: theme.surface },
              ]}
              onPress={() => setSelected(isSel ? null : i)}
              activeOpacity={0.85}
            >
              <Image source={{ uri: photo.uri }} style={styles.thumb} resizeMode="cover" />
              <View style={styles.photoMeta}>
                <Text style={styles.photoAngle}>{guide.icon} {guide.label}</Text>
                <Text style={[styles.photoSize, { color: theme.text3 }]}>
                  {cameraService.formatFileSize(photo.fileSize)}
                </Text>
              </View>
              {isSel && (
                <View style={styles.selectedBadge}>
                  <Text style={styles.selectedText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {/* Add more tile */}
        <TouchableOpacity
          style={[styles.addTile, { borderColor: theme.border, backgroundColor: theme.surface }]}
          onPress={onAddMore}
        >
          <Text style={styles.addIcon}>+</Text>
          <Text style={[styles.addLabel, { color: theme.text3 }]}>Ajouter</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <Text style={[styles.footerSub, { color: theme.text3 }]}>
          {photos.length} photo{photos.length > 1 ? 's' : ''} · Recommandé : 4–6
        </Text>
        <PrimaryButton
          label={`Valider les photos (${photos.length})`}
          onPress={() => onConfirm(photos)}
          disabled={photos.length === 0}
        />
        <OutlineButton label="Reprendre" onPress={onBack} />
      </View>
    </View>
  );
};

const CARD_W = (SW - 48) / 2;

const styles = StyleSheet.create({
  root:   { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingTop: 48, borderBottomWidth: 1 },
  backBtn:{ fontSize: 13, fontWeight: '600' },
  title:  { fontSize: 16, fontWeight: '800' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 16 },

  photoCard: { width: CARD_W, borderRadius: 12, borderWidth: 1.5, overflow: 'hidden' },
  thumb:     { width: '100%', height: CARD_W * 0.75 },
  photoMeta: { padding: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  photoAngle:{ fontSize: 11, fontWeight: '700', color: '#F0EEFF' },
  photoSize: { fontSize: 10 },
  selectedBadge: { position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, backgroundColor: '#FF4D6D', alignItems: 'center', justifyContent: 'center' },
  selectedText:  { color: '#fff', fontSize: 12, fontWeight: '800' },

  addTile:  { width: CARD_W, height: CARD_W * 0.75 + 38, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addIcon:  { fontSize: 28, color: '#6C63FF' },
  addLabel: { fontSize: 12, fontWeight: '700' },

  footer:     { padding: 16, gap: 10, borderTopWidth: 1 },
  footerSub:  { fontSize: 11, textAlign: 'center' },
});

export default PhotoReviewScreen;