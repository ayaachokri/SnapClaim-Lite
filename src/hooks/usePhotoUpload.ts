import { useState } from 'react';
import { photosService, UploadedPhoto } from '../services/photos.service';
import { CapturedPhoto } from '../services/camera.service';

interface UploadState {
  isUploading: boolean;
  progress:    number; // 0-100
  uploaded:    UploadedPhoto[];
  error:       string | null;
}

export const usePhotoUpload = () => {
  const [state, setState] = useState<UploadState>({
    isUploading: false,
    progress:    0,
    uploaded:    [],
    error:       null,
  });

  const uploadPhotos = async (
    photos:  CapturedPhoto[],
    claimId: string,
    userId:  string
  ): Promise<UploadedPhoto[] | null> => {
    if (photos.length === 0) return [];

    setState({ isUploading: true, progress: 0, uploaded: [], error: null });

    try {
      const results = await photosService.uploadMultiple(
        photos,
        claimId,
        userId,
        (done, total) => {
          setState(s => ({
            ...s,
            progress: Math.round((done / total) * 100),
          }));
        }
      );

      setState(s => ({
        ...s,
        isUploading: false,
        progress:    100,
        uploaded:    results,
      }));

      return results;
    } catch (e: any) {
      setState(s => ({
        ...s,
        isUploading: false,
        error: e.message || 'Erreur lors de l\'upload',
      }));
      return null;
    }
  };

  const reset = () => {
    setState({ isUploading: false, progress: 0, uploaded: [], error: null });
  };

  return {
    isUploading:  state.isUploading,
    progress:     state.progress,
    uploaded:     state.uploaded,
    error:        state.error,
    uploadPhotos,
    reset,
  };
};