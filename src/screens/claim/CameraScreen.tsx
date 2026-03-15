import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import useTheme from '../../theme/useTheme';
import { cameraService, PhotoAngle, ANGLE_GUIDES } from '../../services/camera.service';

const { width: SW, height: SH } = Dimensions.get('window');

interface CameraScreenProps {
  angle:    PhotoAngle;
  onPhoto:  (photo: any) => void;
  onCancel: () => void;
}

const CameraScreen: React.FC<CameraScreenProps> = ({ angle, onPhoto, onCancel }) => {
  const { theme } = useTheme();
  const camera     = useRef<Camera>(null);
  const device     = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  const [isCapturing, setIsCapturing] = useState(false);
  const [flash,        setFlash]       = useState<'off' | 'on'>('off');

  const guide = ANGLE_GUIDES[angle];

  const handleCapture = useCallback(async () => {
    if (!camera.current || isCapturing) return;
    setIsCapturing(true);
    try {
      const raw = await camera.current.takePhoto({
        flash,
        enableShutterSound: false,
      });

      const uri = raw.path.startsWith('file://')
        ? raw.path
        : `file://${raw.path}`;

      const photo = await cameraService.compressPhoto(uri, angle);
      onPhoto(photo);
    } catch (e: any) {
      Alert.alert('Erreur', 'Impossible de prendre la photo. Réessayez.');
    } finally {
      setIsCapturing(false);
    }
  }, [camera, flash, angle, isCapturing, onPhoto]);

  // No permission yet
  if (!hasPermission) {
    return (
      <View style={[styles.center, { backgroundColor: '#000' }]}>
        <Text style={styles.permText}>📷</Text>
        <Text style={styles.permTitle}>Accès caméra requis</Text>
        <Text style={styles.permSub}>SnapClaim a besoin de votre caméra pour documenter le sinistre</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Autoriser la caméra</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onCancel} style={{ marginTop: 16 }}>
          <Text style={{ color: 'rgba(255,255,255,.5)', fontSize: 13 }}>Annuler</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // No camera device
  if (!device) {
    return (
      <View style={[styles.center, { backgroundColor: '#000' }]}>
        <ActivityIndicator color="#fff" size="large" />
        <Text style={{ color: '#fff', marginTop: 12, fontSize: 13 }}>
          Initialisation de la caméra...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Camera preview */}
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        photo={true}
      />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={onCancel}>
          <Text style={styles.iconBtnText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.angleTag}>
          <Text style={styles.angleIcon}>{guide.icon}</Text>
          <Text style={styles.angleLabel}>{guide.label}</Text>
        </View>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => setFlash(f => f === 'off' ? 'on' : 'off')}
        >
          <Text style={styles.iconBtnText}>{flash === 'on' ? '⚡' : '🔦'}</Text>
        </TouchableOpacity>
      </View>

      {/* Guide overlay — corner brackets */}
      <View style={styles.guideOverlay} pointerEvents="none">
        <View style={styles.cornerTL} />
        <View style={styles.cornerTR} />
        <View style={styles.cornerBL} />
        <View style={styles.cornerBR} />
      </View>

      {/* Hint text */}
      <View style={styles.hintRow}>
        <Text style={styles.hintText}>{guide.hint}</Text>
      </View>

      {/* Bottom controls */}
      <View style={styles.bottomBar}>
        {/* Shutter */}
        <TouchableOpacity
          style={[styles.shutter, isCapturing && styles.shutterActive]}
          onPress={handleCapture}
          disabled={isCapturing}
          activeOpacity={0.8}
        >
          {isCapturing
            ? <ActivityIndicator color="#fff" />
            : <View style={styles.shutterInner} />
          }
        </TouchableOpacity>
      </View>
    </View>
  );
};

const CORNER = 28;
const BORDER = 3;

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },

  // top bar
  topBar: {
    position:       'absolute',
    top:            0,
    left:           0,
    right:          0,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    padding:        16,
    paddingTop:     48,
    backgroundColor: 'rgba(0,0,0,.4)',
  },
  iconBtn:     { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,.5)', alignItems: 'center', justifyContent: 'center' },
  iconBtnText: { fontSize: 16, color: '#fff' },
  angleTag:    { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(108,99,255,.7)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  angleIcon:   { fontSize: 14 },
  angleLabel:  { color: '#fff', fontSize: 12, fontWeight: '800' },

  // guide corners
  guideOverlay: { position: 'absolute', top: '25%', left: '10%', right: '10%', bottom: '25%' },
  cornerTL: { position: 'absolute', top: 0,    left: 0,  width: CORNER, height: CORNER, borderTopWidth: BORDER,    borderLeftWidth: BORDER,  borderColor: '#FF4D6D' },
  cornerTR: { position: 'absolute', top: 0,    right: 0, width: CORNER, height: CORNER, borderTopWidth: BORDER,    borderRightWidth: BORDER, borderColor: '#FF4D6D' },
  cornerBL: { position: 'absolute', bottom: 0, left: 0,  width: CORNER, height: CORNER, borderBottomWidth: BORDER, borderLeftWidth: BORDER,  borderColor: '#FF4D6D' },
  cornerBR: { position: 'absolute', bottom: 0, right: 0, width: CORNER, height: CORNER, borderBottomWidth: BORDER, borderRightWidth: BORDER, borderColor: '#FF4D6D' },

  // hint
  hintRow: { position: 'absolute', bottom: 160, left: 0, right: 0, alignItems: 'center' },
  hintText: { color: 'rgba(255,255,255,.85)', fontSize: 13, fontWeight: '600', backgroundColor: 'rgba(0,0,0,.45)', paddingHorizontal: 18, paddingVertical: 7, borderRadius: 20 },

  // bottom bar
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 140, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,.4)' },
  shutter:       { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,.25)', borderWidth: 3, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  shutterActive: { backgroundColor: 'rgba(255,77,109,.4)', borderColor: '#FF4D6D' },
  shutterInner:  { width: 54, height: 54, borderRadius: 27, backgroundColor: '#fff' },

  // permission screen
  permText:    { fontSize: 48, marginBottom: 16 },
  permTitle:   { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 8, textAlign: 'center' },
  permSub:     { fontSize: 13, color: 'rgba(255,255,255,.6)', textAlign: 'center', lineHeight: 20, marginBottom: 28 },
  permBtn:     { backgroundColor: '#6C63FF', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  permBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});

export default CameraScreen;