import { useLocation } from '../../hooks/useLocation';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ClaimStackParamList } from '../../types/navigation.types';
import { useClaimStore } from '../../store/claimStore';
import { CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';
import useTheme from '../../theme/useTheme';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import TextInputField from '../../components/ui/TextInputField';
import { showToast } from '../../components/ui/Toast';
import { Car, LockKeyhole, Hammer, Flame, CloudRain, ClipboardList } from 'lucide-react-native';

type Nav = StackNavigationProp<ClaimStackParamList, 'Step2_Form'>;

const CLAIM_TYPES: ClaimType[] = ['collision', 'vol', 'vandalisme', 'incendie', 'intemperie', 'autre'];
const TYPE_ICONS: Record<ClaimType, React.ComponentType<{ size?: number; color?: string }>> = {
  collision:   Car,
  vol:          LockKeyhole,
  vandalisme:   Hammer,
  incendie:     Flame,
  intemperie:   CloudRain,
  autre:        ClipboardList,
};
const MAX_DESC = 200;

const Step2_FormScreen = () => {
  const { theme }  = useTheme();
  const navigation = useNavigation<Nav>();
  const { form, setForm } = useClaimStore();
  const { fetchLocation, isLoading: locationLoading } = useLocation();

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const isValid = form.title.trim().length > 0 && form.claimType !== null;

  // ── Date handler ──────────────────────────────────────────────────────────
  const handleDateChange = (_: any, selected?: Date) => {
    setShowDatePicker(false);
    if (selected) {
      const yyyy = selected.getFullYear();
      const mm   = String(selected.getMonth() + 1).padStart(2, '0');
      const dd   = String(selected.getDate()).padStart(2, '0');
      setForm({ date: `${yyyy}-${mm}-${dd}` });
    }
  };

  // ── Time handler ──────────────────────────────────────────────────────────
  const handleTimeChange = (_: any, selected?: Date) => {
    setShowTimePicker(false);
    if (selected) {
      const hh = String(selected.getHours()).padStart(2, '0');
      const mn = String(selected.getMinutes()).padStart(2, '0');
      setForm({ time: `${hh}:${mn}` });
    }
  };

  // ── Parse current date/time for picker ────────────────────────────────────
  const currentDate = () => {
    const [y, m, d] = form.date.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const currentTime = () => {
    const [h, m] = form.time.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m);
    return d;
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity
  style={[styles.gpsBtn, { backgroundColor: locationLoading ? '#4A4672' : '#6C63FF' }]}
  onPress={async () => {
    const loc = await fetchLocation();
    if (loc) {
      setForm({
        address:   loc.address ?? '',
        city:      loc.city ?? '',
        latitude:  loc.latitude,
        longitude: loc.longitude,
      });
    }
  }}
  disabled={locationLoading}
  activeOpacity={0.85}>
  <Text style={styles.gpsBtnText}>
    {locationLoading ? '⏳' : '📍'}
  </Text>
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

        {/* ── Title (required) ── */}
        <View style={styles.fieldWrap}>
          <View style={styles.labelRow}>
            <Text style={[styles.fieldLabel, { color: theme.text3 }]}>TITRE DU CONSTAT</Text>
            <Text style={styles.required}>*</Text>
          </View>
          <TextInputField
            label="TITRE DU CONSTAT"
            placeholder="Ex: Collision rue Victor Hugo"
            value={form.title}
            onChangeText={text => setForm({ title: text })}
            autoCapitalize="sentences"
          />
        </View>

        {/* ── Claim type (required) ── */}
        <View style={styles.fieldWrap}>
          <View style={styles.labelRow}>
            <Text style={[styles.fieldLabel, { color: theme.text3 }]}>TYPE DE SINISTRE</Text>
            <Text style={styles.required}>*</Text>
          </View>
          <View style={styles.typeGrid}>
            {CLAIM_TYPES.map(type => {
              const cfg    = CLAIM_TYPE_CONFIG[type];
              const active = form.claimType === type;
              const Icon = TYPE_ICONS[type];
              const iconColor = active ? cfg.color : theme.text2;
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
                  <Icon size={26} color={iconColor} />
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
        </View>

        {/* ── Description with counter ── */}
        <View style={styles.fieldWrap}>
          <View style={styles.labelRow}>
            <Text style={[styles.fieldLabel, { color: theme.text3 }]}>DESCRIPTION</Text>
            <Text style={[styles.counter, { color: form.description.length > MAX_DESC * 0.8 ? '#FFB020' : theme.text3 }]}>
              {form.description.length}/{MAX_DESC}
            </Text>
          </View>
          <TextInputField
            label="TITRE DU CONSTAT"
            placeholder="Décrivez ce qui s'est passé..."
            value={form.description}
            onChangeText={text => {
              if (text.length <= MAX_DESC) setForm({ description: text });
            }}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* ── Date & Time pickers ── */}
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.fieldLabel, { color: theme.text3, marginBottom: 6 }]}>DATE</Text>
            <TouchableOpacity
              style={[styles.pickerBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}>
              <Text style={styles.pickerIcon}>📅</Text>
              <Text style={[styles.pickerText, { color: theme.text1 }]}>{form.date}</Text>
            </TouchableOpacity>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.fieldLabel, { color: theme.text3, marginBottom: 6 }]}>HEURE</Text>
            <TouchableOpacity
              style={[styles.pickerBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => setShowTimePicker(true)}
              activeOpacity={0.7}>
              <Text style={styles.pickerIcon}>🕐</Text>
              <Text style={[styles.pickerText, { color: theme.text1 }]}>{form.time}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date picker modal */}
        {showDatePicker && (
          <DateTimePicker
            value={currentDate()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}

        {/* Time picker modal */}
        {showTimePicker && (
          <DateTimePicker
            value={currentTime()}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleTimeChange}
            is24Hour
          />
        )}

        {/* ── Address with GPS button ── */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.fieldLabel, { color: theme.text3, marginBottom: 6 }]}>ADRESSE</Text>
          <View style={styles.addressRow}>
            <View style={{ flex: 1 }}>
              <TextInputField
                label="ADRESSE"
                placeholder="12 rue Victor Hugo"
                value={form.address}
                onChangeText={text => setForm({ address: text })}
              />
            </View>
            <TouchableOpacity
              style={[
                styles.gpsBtn,
                { backgroundColor: locationLoading ? '#4A4672' : '#6C63FF' },
              ]}
              onPress={async () => {
                const loc = await fetchLocation();
                if (loc) {
                  setForm({
                    address: loc.address ?? '',
                    city: loc.city ?? '',
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                  });
                } else if (locationLoading === false) {
                  // fetchLocation already sets an error in the hook; show a friendly message here.
                  showToast.error('Impossible de récupérer votre position.');
                }
              }}
              disabled={locationLoading}
              activeOpacity={0.85}>
              <Text style={styles.gpsBtnText}>
                {locationLoading ? '⏳' : '📍'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TextInputField
          label="VILLE"
          placeholder="Paris"
          value={form.city}
          onChangeText={text => setForm({ city: text })}
        />

        {/* ── Other party ── */}
        <Text style={[styles.fieldLabel, { color: theme.text3, marginTop: 8, marginBottom: 10 }]}>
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
            Le titre <Text style={styles.required}>*</Text> et le type <Text style={styles.required}>*</Text> sont obligatoires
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

  fieldWrap:  { marginBottom: 16 },
  labelRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  fieldLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  required:   { color: '#FF4D6D', fontSize: 12, fontWeight: '800' },
  counter:    { fontSize: 11, fontWeight: '600' },

  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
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

  row: { flexDirection: 'row', gap: 12, marginBottom: 16 },

  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  pickerIcon: { fontSize: 16 },
  pickerText: { fontSize: 13, fontWeight: '600' },

  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  gpsBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  gpsBtnText: { fontSize: 20 },

  hint: { fontSize: 11, textAlign: 'center', marginTop: 8 },
});

export default Step2_FormScreen;