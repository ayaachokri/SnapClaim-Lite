export const APP_NAME    = 'SnapClaim Lite';
export const APP_VERSION = '1.0.0';
export const APP_LOCALE  = 'fr';

export const CLAIM_TYPES = [
  { key: 'collision', label: 'Collision',     icon: '🚗' },
  { key: 'glass',     label: 'Bris de glace', icon: '💎' },
  { key: 'theft',     label: 'Vol',            icon: '🔓' },
  { key: 'fire',      label: 'Incendie',       icon: '🔥' },
  { key: 'other',     label: 'Autre',          icon: '📋' },
] as const;

export const CLAIM_STATUS = {
  DRAFT:  'draft',
  SIGNED: 'signed',
  SHARED: 'shared',
} as const;

export const BUCKETS = {
  PHOTOS:     'claim-photos',
  SIGNATURES: 'signatures',
  PDFS:       'pdfs',
} as const;

export const STORAGE_KEYS = {
  THEME:         'snapclaim_theme',
  LANGUAGE:      'snapclaim_language',
  TUTORIAL_DONE: 'snapclaim_tutorial_done',
  OFFLINE_QUEUE: 'snapclaim_offline_queue',
} as const;