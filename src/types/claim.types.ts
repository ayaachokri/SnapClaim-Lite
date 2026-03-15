export type ClaimType =
  | 'collision'
  | 'vol'
  | 'vandalisme'
  | 'incendie'
  | 'intemperie'
  | 'autre';

export type ClaimStatus =
  | 'draft'
  | 'signed'
  | 'shared'
  | 'pending';

export interface ClaimFormData {
  // Step 1 — Basic info
  title:        string;
  claimType:    ClaimType | null;
  description:  string;
  date:         string;
  time:         string;

  // Step 2 — Location + Photos
  address:      string;
  city:         string;
  latitude:     number | null;
  longitude:    number | null;
  photos:       any[];

  // Step 3 — Parties involved
  otherDriver:  string;
  otherPlate:   string;
  otherInsurer: string;
  witnesses:    string;

  // Step 4 — Review (no extra fields)
}

export const CLAIM_TYPE_CONFIG: Record<ClaimType, { label: string; icon: string; color: string }> = {
  collision:   { label: 'Collision',    icon: '💥', color: '#FF4D6D' },
  vol:         { label: 'Vol',          icon: '🔓', color: '#FF8C00' },
  vandalisme:  { label: 'Vandalisme',   icon: '🔨', color: '#FFB020' },
  incendie:    { label: 'Incendie',     icon: '🔥', color: '#FF6B35' },
  intemperie:  { label: 'Intempérie',   icon: '⛈️', color: '#00C2FF' },
  autre:       { label: 'Autre',        icon: '📋', color: '#6C63FF' },
};

export const INITIAL_FORM: ClaimFormData = {
  title:        '',
  claimType:    null,
  description:  '',
  date:         new Date().toISOString().split('T')[0],
  time:         new Date().toTimeString().slice(0, 5),
  address:      '',
  city:         '',
  latitude:     null,
  longitude:    null,
  photos:       [],
  otherDriver:  '',
  otherPlate:   '',
  otherInsurer: '',
  witnesses:    '',
};