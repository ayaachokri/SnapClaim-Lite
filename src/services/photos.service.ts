import { supabase } from '../lib/supabase';
import { CapturedPhoto } from './camera.service';
import { decode } from 'base64-arraybuffer'; // ✅ Fix

export interface UploadedPhoto {
  url:       string;
  path:      string;
  angle:     string;
  fileSize:  number;
}

export const photosService = {

  async uploadPhoto(
    photo:   CapturedPhoto,
    claimId: string,
    userId:  string
  ): Promise<UploadedPhoto> {
    const ext         = 'jpg';
    const fileName    = `${claimId}/${photo.angle}_${Date.now()}.${ext}`;
    const storagePath = `${userId}/${fileName}`;

    // ✅ Fix — Use RNBlobUtil to read local file as base64
    const RNBlobUtil = require('react-native-blob-util').default;
    const cleanUri   = photo.uri.replace('file://', '');
    const base64Data = await RNBlobUtil.fs.readFile(cleanUri, 'base64');

    // ✅ Fix — Use decode instead of Blob
    const { error } = await supabase.storage
      .from('claim-photos')
      .upload(storagePath, decode(base64Data), {
        contentType: 'image/jpeg',
        upsert:      false,
      });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from('claim-photos')
      .getPublicUrl(storagePath);

    return {
      url:      urlData.publicUrl,
      path:     storagePath,
      angle:    photo.angle,
      fileSize: photo.fileSize,
    };
  },

  async uploadMultiple(
    photos:      CapturedPhoto[],
    claimId:     string,
    userId:      string,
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