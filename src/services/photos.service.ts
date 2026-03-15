import { supabase } from '../lib/supabase';
import { CapturedPhoto } from './camera.service';

export interface UploadedPhoto {
  url:       string;
  path:      string;
  angle:     string;
  fileSize:  number;
}

export const photosService = {

  async uploadPhoto(
    photo: CapturedPhoto,
    claimId: string,
    userId:  string
  ): Promise<UploadedPhoto> {
    const ext      = 'jpg';
    const fileName = `${claimId}/${photo.angle}_${Date.now()}.${ext}`;
    const path     = `${userId}/${fileName}`;

    // Read file as blob
    const response = await fetch(photo.uri);
    const blob     = await response.blob();

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('claim-photos')
      .upload(path, blob, {
        contentType:  'image/jpeg',
        upsert:       false,
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('claim-photos')
      .getPublicUrl(path);

    return {
      url:      urlData.publicUrl,
      path,
      angle:    photo.angle,
      fileSize: photo.fileSize,
    };
  },

  async uploadMultiple(
    photos:  CapturedPhoto[],
    claimId: string,
    userId:  string,
    onProgress?: (done: number, total: number) => void
  ): Promise<UploadedPhoto[]> {
    const results: UploadedPhoto[] = [];

    for (let i = 0; i < photos.length; i++) {
      const uploaded = await photosService.uploadPhoto(photos[i], claimId, userId);
      results.push(uploaded);
      onProgress?.(i + 1, photos.length);
    }

    return results;
  },

  async deletePhoto(path: string): Promise<void> {
    const { error } = await supabase.storage
      .from('claim-photos')
      .remove([path]);
    if (error) throw error;
  },

  async deleteClaimPhotos(claimId: string, userId: string): Promise<void> {
    const folderPath = `${userId}/${claimId}`;
    const { data, error } = await supabase.storage
      .from('claim-photos')
      .list(folderPath);

    if (error || !data) return;

    const paths = data.map(f => `${folderPath}/${f.name}`);
    if (paths.length === 0) return;

    await supabase.storage.from('claim-photos').remove(paths);
  },
};