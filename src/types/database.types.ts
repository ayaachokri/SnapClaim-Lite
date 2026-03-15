export type ClaimStatus = 'draft' | 'signed' | 'shared';
export type ClaimType   = 'collision' | 'glass' | 'theft' | 'other';
export type Platform    = 'ios' | 'android';
export type ShareChannel = 'email' | 'whatsapp' | 'sms' | 'link' | 'other';

export interface Profile {
  id:         string;
  full_name:  string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Claim {
  id:          string;
  user_id:     string;
  title:       string;
  description: string | null;
  claim_type:  ClaimType;
  status:      ClaimStatus;
  address:     string | null;
  latitude:    number | null;
  longitude:   number | null;
  incident_at: string;
  pdf_url:     string | null;
  share_token: string | null;
  created_at:  string;
  updated_at:  string;
}

export interface ClaimPhoto {
  id:         string;
  claim_id:   string;
  user_id:    string;
  photo_url:  string;
  angle_tag:  string | null;
  file_size:  number | null;
  created_at: string;
}

export interface Signature {
  id:            string;
  claim_id:      string;
  user_id:       string;
  signature_url: string;
  signed_at:     string;
  device_info:   string | null;
}

export interface ShareEvent {
  id:              string;
  claim_id:        string;
  user_id:         string;
  channel:         ShareChannel;
  recipient_email: string | null;
  sent_at:         string | null;
  created_at:      string;
}

export interface PushToken {
  id:         string;
  user_id:    string;
  token:      string;
  platform:   Platform;
  created_at: string;
}