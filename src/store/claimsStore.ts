import { create } from 'zustand';
import { Claim } from '../services/claims.service';
import { ClaimFormData, INITIAL_FORM } from '../types/claim.types';

interface ClaimsState {
  // Data
  claims:       Claim[];
  activeClaim:  Claim | null;
  stats: {
    total:  number;
    draft:  number;
    signed: number;
    shared: number;
  };

  // Form (in-progress claim creation)
  form:         ClaimFormData;
  currentStep:  number;

  // UI state
  isLoading:    boolean;
  error:        string | null;

  // Actions
  setClaims:       (claims: Claim[])          => void;
  addClaim:        (claim: Claim)             => void;
  updateClaim:     (claim: Claim)             => void;
  removeClaim:     (id: string)               => void;
  setActiveClaim:  (claim: Claim | null)      => void;
  setStats:        (stats: ClaimsState['stats']) => void;

  // Form actions
  setForm:         (data: Partial<ClaimFormData>) => void;
  resetForm:       ()                          => void;
  setStep:         (step: number)              => void;

  // UI actions
  setLoading:      (v: boolean)               => void;
  setError:        (e: string | null)         => void;
}

export const useClaimsStore = create<ClaimsState>(set => ({
  claims:      [],
  activeClaim: null,
  stats:       { total: 0, draft: 0, signed: 0, shared: 0 },

  form:        INITIAL_FORM,
  currentStep: 1,

  isLoading: false,
  error:     null,

  setClaims:      claims      => set({ claims }),
  addClaim:       claim       => set(s => ({ claims: [claim, ...s.claims] })),
  updateClaim:    claim       => set(s => ({
    claims: s.claims.map(c => c.id === claim.id ? claim : c),
  })),
  removeClaim:    id          => set(s => ({
    claims: s.claims.filter(c => c.id !== id),
  })),
  setActiveClaim: activeClaim => set({ activeClaim }),
  setStats:       stats       => set({ stats }),

  setForm:  data => set(s => ({ form: { ...s.form, ...data } })),
  resetForm:()   => set({ form: INITIAL_FORM, currentStep: 1 }),
  setStep:  step => set({ currentStep: step }),

  setLoading: isLoading => set({ isLoading }),
  setError:   error     => set({ error }),
}));