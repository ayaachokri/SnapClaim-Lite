import { create } from 'zustand';
import { ClaimFormData, INITIAL_FORM } from '../types/claim.types';
import { CapturedPhoto } from '../services/camera.service';

interface ClaimState {
  form:         ClaimFormData;
  photos:       CapturedPhoto[];
  signatureUri: string | null;
  isLoading:    boolean;
  error:        string | null;
  claims:       any[];
  setForm:      (form: Partial<ClaimFormData>) => void;
  addPhoto:     (photo: CapturedPhoto) => void;
  removePhoto:  (index: number) => void;
  setSignature: (uri: string | null) => void;
  setLoading:   (loading: boolean) => void;
  setError:     (error: string | null) => void;
  setClaims:    (claims: any[]) => void;
  resetClaim:   () => void;
}

export const useClaimStore = create<ClaimState>(set => ({
  form:         { ...INITIAL_FORM },
  photos:       [],
  signatureUri: null,
  isLoading:    false,
  error:        null,
  claims:       [],
  setForm:      (updates) => set(state => ({ form: { ...state.form, ...updates } })),
  addPhoto:     (photo)   => set(state => ({ photos: [...state.photos, photo] })),
  removePhoto:  (index)   => set(state => ({ photos: state.photos.filter((_, i) => i !== index) })),
  setSignature: (uri)     => set({ signatureUri: uri }),
  setLoading:   (loading) => set({ isLoading: loading }),
  setError:     (error)   => set({ error }),
  setClaims:    (claims)  => set({ claims }),
  resetClaim:   () => set({
    form:         { ...INITIAL_FORM },
    photos:       [],
    signatureUri: null,
    error:        null,
  }),
}));