import React from 'react';
import { ClaimType } from '../../types/claim.types';
import {
  Car,
  LockKeyhole,
  Hammer,
  Flame,
  CloudRain,
  ClipboardList,
} from 'lucide-react-native';

const TYPE_ICONS: Record<ClaimType, React.ComponentType<{ size?: number; color?: string }>> = {
  collision: Car,
  vol: LockKeyhole,
  vandalisme: Hammer,
  incendie: Flame,
  intemperie: CloudRain,
  autre: ClipboardList,
};

export default function ClaimTypeIcon({
  type,
  size = 22,
  color = '#4F46E5',
}: {
  type: ClaimType | null | undefined;
  size?: number;
  color?: string;
}) {
  const Icon = type ? TYPE_ICONS[type] : ClipboardList;
  return <Icon size={size} color={color} />;
}

