import { supabase } from '../lib/supabase';
import { ClaimFormData, ClaimStatus } from '../types/claim.types';
import { UploadedPhoto } from './photos.service';

export interface Claim {
  id:           string;
  user_id:      string;
  title:        string;
  claim_type:   string;
  status:       ClaimStatus;
  description:  string;
  date:         string;
  time:         string;
  address:      string;
  city:         string;
  latitude:     number | null;
  longitude:    number | null;
  pdf_url:      string | null;
  share_token:  string | null;
  created_at:   string;
  updated_at:   string;
  photos?:      ClaimPhoto[];
}

export interface ClaimPhoto {
  id:        string;
  claim_id:  string;
  photo_url: string;
  angle_tag: string;
  file_size: number;
}

export const claimsService = {

  async createClaim(
    form:   ClaimFormData,
    userId: string
  ): Promise<Claim> {
    const { data, error } = await supabase
      .from('claims')
      .insert({
        user_id:     userId,
        title:       form.title.trim(),
        claim_type:  form.claimType,
        status:      'draft',
        description: form.description.trim(),
        date:        form.date,
        time:        form.time,
        address:     form.address,
        city:        form.city,
        latitude:    form.latitude,
        longitude:   form.longitude,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateClaim(
    id:      string,
    updates: Partial<ClaimFormData & { status: ClaimStatus; pdf_url: string; share_token: string }>
  ): Promise<Claim> {
    const { data, error } = await supabase
      .from('claims')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteClaim(id: string): Promise<void> {
    const { error } = await supabase
      .from('claims')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  async getClaims(userId: string): Promise<Claim[]> {
    const { data, error } = await supabase
      .from('claims')
      .select('*, photos:claim_photos(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getClaimById(id: string): Promise<Claim | null> {
    const { data, error } = await supabase
      .from('claims')
      .select('*, photos:claim_photos(*)')
      .eq('id', id)
      .single();

    if (error) return null;
    return data;
  },

  async savePhotos(
  claimId: string,
  userId: string,
  photos:  UploadedPhoto[]
): Promise<void> {
  const rows = photos.map(p => ({
    claim_id:     claimId,
    user_id:      userId,
    public_url:   p.url,        // ✅ était photo_url
    storage_path: p.path,       // ✅ nouveau
    angle_tag:    p.angle,
    file_size_kb: Math.round(p.fileSize / 1024), // ✅ était file_size
  }));

  const { error } = await supabase
    .from('claim_photos')
    .insert(rows);

  if (error) throw error;
},

  async getStats(userId: string): Promise<{
    total: number;
    draft: number;
    signed: number;
    shared: number;
  }> {
    const { data, error } = await supabase
      .from('claims')
      .select('status')
      .eq('user_id', userId);

    if (error || !data) return { total: 0, draft: 0, signed: 0, shared: 0 };

    return {
      total:  data.length,
      draft:  data.filter(c => c.status === 'draft').length,
      signed: data.filter(c => c.status === 'signed').length,
      shared: data.filter(c => c.status === 'shared').length,
    };
  },

  // Real-time subscription
  subscribeToUserClaims(
    userId:   string,
    callback: (claims: Claim[]) => void
  ) {
    return supabase
      .channel('claims-channel')
      .on(
        'postgres_changes',
        {
          event:  '*',
          schema: 'public',
          table:  'claims',
          filter: `user_id=eq.${userId}`,
        },
        async () => {
          const claims = await claimsService.getClaims(userId);
          callback(claims);
        }
      )
      .subscribe();
  },
};