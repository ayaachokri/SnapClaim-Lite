import { useEffect, useCallback } from 'react';
import { claimsService } from '../services/claims.service';
import { useClaimsStore } from '../store/claimsStore';
import { useAuthStore }   from '../store/authStore';
import { photosService }  from '../services/photos.service';
import { ClaimFormData }  from '../types/claim.types';
import { CapturedPhoto }  from '../services/camera.service';

export const useClaims = () => {
  const store  = useClaimsStore();
  const { user } = useAuthStore();

  // Load claims on mount
  useEffect(() => {
    if (user) loadClaims();
  }, [user]);

  const loadClaims = useCallback(async () => {
    if (!user) return;
    store.setLoading(true);
    try {
      const [claims, stats] = await Promise.all([
        claimsService.getClaims(user.id),
        claimsService.getStats(user.id),
      ]);
      store.setClaims(claims);
      store.setStats(stats);
    } catch (e: any) {
      store.setError(e.message);
    } finally {
      store.setLoading(false);
    }
  }, [user]);

  const createClaim = useCallback(async (
    form:   ClaimFormData,
    photos: CapturedPhoto[]
  ): Promise<string | null> => {
    if (!user) return null;
    store.setLoading(true);
    store.setError(null);
    try {
      // 1. Create claim record
      const claim = await claimsService.createClaim(form, user.id);

      // 2. Upload photos
      if (photos.length > 0) {
        const uploaded = await photosService.uploadMultiple(
          photos, claim.id, user.id
        );
        // 3. Save photo records
        await claimsService.savePhotos(claim.id, uploaded);
      }

      // 4. Reload claims
      await loadClaims();
      store.resetForm();

      return claim.id;
    } catch (e: any) {
      store.setError(e.message);
      return null;
    } finally {
      store.setLoading(false);
    }
  }, [user]);

  const deleteClaim = useCallback(async (id: string) => {
    if (!user) return;
    try {
      await claimsService.deleteClaim(id);
      store.removeClaim(id);
      await loadClaims();
    } catch (e: any) {
      store.setError(e.message);
    }
  }, [user]);

  return {
    claims:       store.claims,
    stats:        store.stats,
    activeClaim:  store.activeClaim,
    isLoading:    store.isLoading,
    error:        store.error,
    form:         store.form,
    currentStep:  store.currentStep,
    loadClaims,
    createClaim,
    deleteClaim,
    setForm:      store.setForm,
    resetForm:    store.resetForm,
    setStep:      store.setStep,
    setActiveClaim: store.setActiveClaim,
  };
};