import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ClaimStackParamList } from '../../types/navigation.types';
import { useClaimStore } from '../../store/claimStore';
import { CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';
import useTheme from '../../theme/useTheme';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import TextInputField from '../../components/ui/TextInputField';

type Nav = StackNavigationProp<ClaimStackParamList, 'Step2_Form'>;

const CLAIM_TYPES: ClaimType[] = ['collision', 'vol', 'vandalisme', 'incendie', 'intemperie', 'autre'];

const Step2_FormScreen = () => {
  const { theme }  = useTheme();
  const navigation = useNavigation<Nav>();
  const { form, setForm } = useClaimStore();

  const isValid = form.title.trim().length > 0 && form.claimType !== null;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ÉTAPE 2 / 4</Text>
        <Text style={styles.headerTitle}>📋 Formulaire</Text>
        <Text style={styles.headerSub}>Détails du constat</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '50%' }]} />
        </View>
      </GradientHeader>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        <TextInputField
          label="TITRE DU CONSTAT"
          placeholder="Ex: Collision rue Victor Hugo"
          value={form.title}
          onChangeText={text => setForm({ title: text })}
          autoCapitalize="sentences"
        />

        <Text style={[styles.sectionLabel, { color: theme.text3 }]}>
          TYPE DE SINISTRE
        </Text>
        <View style={styles.typeGrid}>
          {CLAIM_TYPES.map(type => {
            const cfg    = CLAIM_TYPE_CONFIG[type];
            const active = form.claimType === type;
            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeBtn,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  active && { backgroundColor: cfg.color + '20', borderColor: cfg.color },
                ]}
                onPress={() => setForm({ claimType: type })}
                activeOpacity={0.7}>
                <Text style={styles.typeIcon}>{cfg.icon}</Text>
                <Text style={[
                  styles.typeLabel,
                  { color: active ? cfg.color : theme.text2 },
                ]}>
                  {cfg.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TextInputField
          label="DESCRIPTION"
          placeholder="Décrivez ce qui s'est passé..."
          value={form.description}
          onChangeText={text => setForm({ description: text })}
          multiline
          numberOfLines={4}
        />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <TextInputField
              label="DATE"
              placeholder="2025-01-12"
              value={form.date}
              onChangeText={text => setForm({ date: text })}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextInputField
              label="HEURE"
              placeholder="14:30"
              value={form.time}
              onChangeText={text => setForm({ time: text })}
            />
          </View>
        </View>

        <TextInputField
          label="ADRESSE"
          placeholder="12 rue Victor Hugo"
          value={form.address}
          onChangeText={text => setForm({ address: text })}
        />

        <TextInputField
          label="VILLE"
          placeholder="Paris"
          value={form.city}
          onChangeText={text => setForm({ city: text })}
        />

        <Text style={[styles.sectionLabel, { color: theme.text3, marginTop: 8 }]}>
          AUTRE PARTIE (OPTIONNEL)
        </Text>

        <TextInputField
          label="CONDUCTEUR ADVERSE"
          placeholder="Nom du conducteur"
          value={form.otherDriver}
          onChangeText={text => setForm({ otherDriver: text })}
        />

        <TextInputField
          label="PLAQUE D'IMMATRICULATION"
          placeholder="AB-123-CD"
          value={form.otherPlate}
          onChangeText={text => setForm({ otherPlate: text })}
          autoCapitalize="characters"
        />

        <TextInputField
          label="ASSUREUR ADVERSE"
          placeholder="Nom de l'assurance"
          value={form.otherInsurer}
          onChangeText={text => setForm({ otherInsurer: text })}
        />

        <TextInputField
          label="TÉMOINS"
          placeholder="Noms et coordonnées des témoins"
          value={form.witnesses}
          onChangeText={text => setForm({ witnesses: text })}
          multiline
          numberOfLines={2}
        />

        <PrimaryButton
          label="Continuer → Signature"
          onPress={() => navigation.navigate('Step3_Sign')}
          disabled={!isValid}
          style={{ marginTop: 16 }}
        />

        {!isValid && (
          <Text style={[styles.hint, { color: theme.text3 }]}>
            Le titre et le type de sinistre sont obligatoires
          </Text>
        )}

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root:    { flex: 1 },
  backBtn: { marginBottom: 8 },
  backText:{ color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  stepBadge:    { fontSize: 9, fontWeight: '800', letterSpacing: 2, color: 'rgba(255,255,255,.5)', marginBottom: 4 },
  headerTitle:  { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 2 },
  headerSub:    { fontSize: 12, color: 'rgba(255,255,255,.6)', marginBottom: 12 },
  progressBar:  { height: 3, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 2 },
  progressFill: { height: 3, backgroundColor: '#00E5A0', borderRadius: 2 },
  body: { padding: 20, paddingBottom: 40 },
  sectionLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 10, marginTop: 4 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  typeBtn: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 6,
  },
  typeIcon:  { fontSize: 24 },
  typeLabel: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  row:  { flexDirection: 'row', gap: 12 },
  hint: { fontSize: 11, textAlign: 'center', marginTop: 8 },
});

export default Step2_FormScreen;