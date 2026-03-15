import { Platform } from 'react-native';
import ImageResizer from 'react-native-image-resizer';

export type PhotoAngle = 'avant' | 'arriere' | 'gauche' | 'droite' | 'detail' | 'general';

export interface CapturedPhoto {
  uri:       string;
  width:     number;
  height:    number;
  fileSize:  number;
  angle:     PhotoAngle;
}

export const ANGLE_GUIDES: Record<PhotoAngle, { label: string; icon: string; hint: string }> = {
  avant:   { label: 'Face avant',    icon: '⬆️', hint: 'Photographiez l\'avant du véhicule' },
  arriere: { label: 'Face arrière',  icon: '⬇️', hint: 'Photographiez l\'arrière du véhicule' },
  gauche:  { label: 'Côté gauche',   icon: '⬅️', hint: 'Photographiez le côté gauche' },
  droite:  { label: 'Côté droit',    icon: '➡️', hint: 'Photographiez le côté droit' },
  detail:  { label: 'Détail dégât',  icon: '🔍', hint: 'Gros plan sur les dégâts' },
  general: { label: 'Vue générale',  icon: '🌐', hint: 'Vue d\'ensemble de la scène' },
};

export const cameraService = {

  async compressPhoto(
    uri: string,
    angle: PhotoAngle
  ): Promise<CapturedPhoto> {
    try {
      const compressed = await ImageResizer.createResizedImage(
        uri,
        1280,   // max width
        960,    // max height
        'JPEG',
        80,     // quality
        0,      // rotation
        undefined,
        false,
        { mode: 'contain', onlyScaleDown: true }
      );

      return {
        uri:      compressed.uri,
        width:    compressed.width,
        height:   compressed.height,
        fileSize: compressed.size,
        angle,
      };
    } catch {
      // If compression fails, return original
      return {
        uri,
        width:    1280,
        height:   960,
        fileSize: 0,
        angle,
      };
    }
  },

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
  },
};