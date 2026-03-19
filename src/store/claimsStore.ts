import { create } from 'zustand';
import { ClaimFormData, INITIAL_FORM } from '../types/claim.types';
import { Claim } from '../services/claims.service';

interface Stats {
  total:  number;
  draft:  number;
  signed: number;
  shared: number;
}

interface ClaimsState {
  claims:       Claim[];
  activeClaim:  Claim | null;
  isLoading:    boolean;
  error:        string | null;
  stats:        Stats;
  form:         ClaimFormData;
  currentStep:  number;

  setClaims:      (claims: Claim[]) => void;
  removeClaim:    (id: string) => void;
  setActiveClaim: (claim: Claim | null) => void;
  setLoading:     (loading: boolean) => void;
  setError:       (error: string | null) => void;
  setStats:       (stats: Stats) => void;
  setForm:        (form: Partial<ClaimFormData>) => void;
  resetForm:      () => void;
  setStep:        (step: number) => void;
}

export const useClaimsStore = create<ClaimsState>(set => ({
  claims:      [],
  activeClaim: null,
  isLoading:   false,
  error:       null,
  stats:       { total: 0, draft: 0, signed: 0, shared: 0 },
  form:        { ...INITIAL_FORM },
  currentStep: 1,

  setClaims:      (claims)  => set({ claims }),
  removeClaim:    (id)      => set(state => ({ claims: state.claims.filter(c => c.id !== id) })),
  setActiveClaim: (claim)   => set({ activeClaim: claim }),
  setLoading:     (loading) => set({ isLoading: loading }),
  setError:       (error)   => set({ error }),
  setStats:       (stats)   => set({ stats }),
  setForm:        (updates) => set(state => ({ form: { ...state.form, ...updates } })),
  resetForm:      ()        => set({ form: { ...INITIAL_FORM }, currentStep: 1 }),
  setStep:        (step)    => set({ currentStep: step }),
}));