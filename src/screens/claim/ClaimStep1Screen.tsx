import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import useTheme from '../../theme/useTheme';
import { ClaimFormData, ClaimType, CLAIM_TYPE_CONFIG } from '../../types/claim.types';
import TextInputField from '../../components/ui/TextInputField';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import GradientHeader from '../../components/layout/GradientHeader';
import { Car, LockKeyhole, Hammer, Flame, CloudRain, ClipboardList } from 'lucide-react-native';

const TYPE_ICONS: Record<ClaimType, React.ComponentType<{ size?: number; color?: string }>> = {
  collision:   Car,
  vol:          LockKeyhole,
  vandalisme:   Hammer,
  incendie:     Flame,
  intemperie:   CloudRain,
  autre:        ClipboardList,
};

interface Props {
  form:     ClaimFormData;
  onChange: (data: Partial<ClaimFormData>) => void;
  onNext:   () => void;
  onBack:   () => void;
}

const ClaimStep1Screen: React.FC<Props> = ({ form, onChange, onNext, onBack }) => {
  const { theme } = useTheme();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim())   e.title     = 'Titre requis';
    if (!form.claimType)      e.claimType = 'Type de sinistre requis';
    if (!form.date)           e.date      = 'Date requise';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (validate()) onNext();
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ÉTAPE 1 / 4</Text>
        <Text style={styles.headerTitle}>Informations générales</Text>
        <Text style={styles.headerSub}>Décrivez rapidement votre sinistre</Text>

        {/* Progress bar */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '25%' }]} />
        </View>
      </GradientHeader>

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* Title */}
        <TextInputField
          label="Titre du sinistre *"
          placeholder="Ex: Collision rue de la Paix"
          value={form.title}
          onChangeText={v => onChange({ title: v })}
          error={errors.title}
        />

        {/* Claim type */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.fieldLabel, { color: theme.text2 }]}>
            Type de sinistre *
          </Text>
          {errors.claimType ? (
            <Text style={styles.errorText}>{errors.claimType}</Text>
          ) : null}
          <View style={styles.typeGrid}>
            {(Object.entries(CLAIM_TYPE_CONFIG) as [ClaimType, any][]).map(([key, cfg]) => {
              const isSelected = form.claimType === key;
              const Icon = TYPE_ICONS[key];
              const iconColor = isSelected ? cfg.color : theme.text2;
              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.typeCard,
                    {
                      backgroundColor: isSelected ? cfg.color + '20' : theme.surface,
                      borderColor:     isSelected ? cfg.color : theme.border,
                    },
                  ]}
                  onPress={() => onChange({ claimType: key })}
                  activeOpacity={0.75}
                >
                  <Icon size={24} color={iconColor} />
                  <Text style={[styles.typeLabel, { color: isSelected ? cfg.color : theme.text2 }]}>
                    {cfg.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Description */}
        <TextInputField
          label="Description"
          placeholder="Décrivez les circonstances du sinistre..."
          value={form.description}
          onChangeText={v => onChange({ description: v })}
          multiline
        />

        {/* Date & Time row */}
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <TextInputField
              label="Date *"
              placeholder="AAAA-MM-JJ"
              value={form.date}
              onChangeText={v => onChange({ date: v })}
              error={errors.date}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextInputField
              label="Heure"
              placeholder="HH:MM"
              value={form.time}
              onChangeText={v => onChange({ time: v })}
              keyboardType="numeric"
            />
          </View>
        </View>

        <PrimaryButton label="Suivant — Localisation →" onPress={handleNext} />
        {(!form.title.trim() || !form.claimType || !form.date) && (
          <Text style={[styles.inlineHint, { color: theme.text3 }]}>
            Remplissez le titre, le type et la date pour continuer.
          </Text>
        )}

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root:        { flex: 1 },
  backBtn:     { marginBottom: 8 },
  backText:    { color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  stepBadge:   { fontSize: 10, fontWeight: '800', letterSpacing: 2, color: 'rgba(255,255,255,.5)', marginBottom: 4, textTransform: 'uppercase' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 2 },
  headerSub:   { fontSize: 12, color: 'rgba(255,255,255,.7)', marginBottom: 12 },
  progressBar: { height: 3, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 2 },
  progressFill:{ height: 3, backgroundColor: '#FF4D6D', borderRadius: 2 },

  body:        { padding: 20, gap: 16, paddingBottom: 40 },

  fieldWrap:   { gap: 6 },
  fieldLabel:  { fontSize: 12, fontWeight: '700' },
  errorText:   { fontSize: 11, color: '#FF4D6D' },

  typeGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeCard:    { width: '30%', borderRadius: 12, borderWidth: 1.5, padding: 12, alignItems: 'center', gap: 6 },
  typeLabel:   { fontSize: 11, fontWeight: '700', textAlign: 'center' },

  row:         { flexDirection: 'row', gap: 12 },
  inlineHint:  { fontSize: 11, textAlign: 'center', marginTop: 8 },
});

export default ClaimStep1Screen;