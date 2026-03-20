import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import useTheme from '../../theme/useTheme';
import { shareService } from '../../services/share.service';
import { usePDF }       from '../../hooks/usePDF';
import { Claim }        from '../../services/claims.service';

const { height: SH } = Dimensions.get('window');

interface Props {
  claim:   Claim | null;
  visible: boolean;
  onClose: () => void;
}

interface ShareOption {
  id:    string;
  icon:  string;
  label: string;
  color: string;
  bg:    string;
}

const SHARE_OPTIONS: ShareOption[] = [
  { id: 'system',   icon: '📤', label: 'Partager',    color: '#6C63FF', bg: 'rgba(108,99,255,.12)' },
  { id: 'whatsapp', icon: '💬', label: 'WhatsApp',    color: '#25D366', bg: 'rgba(37,211,102,.12)'  },
  { id: 'telegram', icon: '✈️', label: 'Telegram',    color: '#0088CC', bg: 'rgba(0,136,204,.12)'   },
  { id: 'email',    icon: '📧', label: 'Email',       color: '#FF4D6D', bg: 'rgba(255,77,109,.12)'  },
  { id: 'pdf',      icon: '📄', label: 'Voir PDF',    color: '#00E5A0', bg: 'rgba(0,229,160,.12)'   },
];

const ShareModal: React.FC<Props> = ({ claim, visible, onClose }) => {
  const { theme }  = useTheme();
  const { isGenerating, generatePDF } = usePDF();

  const [activeOption, setActiveOption] = useState<string | null>(null);
  const [email,        setEmail]        = useState('');
  const [showEmail,    setShowEmail]    = useState(false);
  const [pdfUrl,       setPdfUrl]       = useState<string | null>(null);

  if (!claim) return null;

  const getOrGeneratePDF = async (): Promise<string | null> => {
    if (pdfUrl)       return pdfUrl;
    if (claim.pdf_url) { setPdfUrl(claim.pdf_url); return claim.pdf_url; }
    const url = await generatePDF(claim.id);
    if (url) setPdfUrl(url);
    return url;
  };

  const handleOption = async (optionId: string) => {
    if (optionId === 'email') {
      setShowEmail(true);
      return;
    }

    setActiveOption(optionId);
    try {
      const url = await getOrGeneratePDF();
      if (!url) throw new Error('Impossible de générer le PDF');

      switch (optionId) {
        case 'system':
          await shareService.shareViaSystem(url, claim.title);
          break;
        case 'whatsapp':
          await shareService.shareViaWhatsApp(url, claim.title);
          break;
        case 'telegram':
          await shareService.shareViaTelegram(url, claim.title);
          break;
        case 'pdf':
            Alert.alert(
                'Voir le PDF',
                'Ouvrez le constat depuis l\'Historique → tap sur le constat → Voir le constat PDF',
           );

          break;
      }
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setActiveOption(null);
    }
  };

  const handleEmailShare = async () => {
    if (!email.includes('@')) {
      Alert.alert('Email invalide', 'Entrez une adresse email valide');
      return;
    }
    setActiveOption('email');
    try {
      const url = await getOrGeneratePDF();
      if (!url) throw new Error('Impossible de générer le PDF');
      await shareService.shareViaEmail(url, claim.title, email);
      setShowEmail(false);
      setEmail('');
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setActiveOption(null);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.root, { backgroundColor: theme.bg }]}>

        {/* Handle */}
        <View style={styles.handleWrap}>
          <View style={[styles.handle, { backgroundColor: theme.border }]} />
        </View>

        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Text style={[styles.headerTitle, { color: theme.text1 }]}>
            Partager le constat
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={[styles.closeTxt, { color: theme.text2 }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

          {/* Claim info */}
          <View style={[styles.claimCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.claimTitle, { color: theme.text1 }]} numberOfLines={1}>
              {claim.title}
            </Text>
            <Text style={[styles.claimMeta, { color: theme.text3 }]}>
              {claim.claim_type} · {claim.date}
            </Text>
          </View>

          {/* PDF status */}
          {isGenerating && (
            <View style={[styles.generatingRow, { backgroundColor: 'rgba(108,99,255,.08)', borderColor: 'rgba(108,99,255,.2)' }]}>
              <ActivityIndicator size="small" color="#6C63FF" />
              <Text style={[styles.generatingText, { color: '#6C63FF' }]}>
                Génération du PDF en cours...
              </Text>
            </View>
          )}

          {/* Share options grid */}
          <Text style={[styles.sectionLabel, { color: theme.text3 }]}>
            CHOISIR UN CANAL
          </Text>

          <View style={styles.optionsGrid}>
            {SHARE_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.id}
                style={[styles.optionCard, { backgroundColor: opt.bg, borderColor: opt.color + '40' }]}
                onPress={() => handleOption(opt.id)}
                disabled={!!activeOption || isGenerating}
                activeOpacity={0.75}
              >
                {activeOption === opt.id ? (
                  <ActivityIndicator size="small" color={opt.color} />
                ) : (
                  <Text style={styles.optionIcon}>{opt.icon}</Text>
                )}
                <Text style={[styles.optionLabel, { color: opt.color }]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Email input */}
          {showEmail && (
            <View style={[styles.emailBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.emailLabel, { color: theme.text2 }]}>
                Adresse email du destinataire
              </Text>
              <TextInput
                style={[styles.emailInput, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text1 }]}
                placeholder="destinataire@exemple.com"
                placeholderTextColor={theme.text3}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <View style={styles.emailActions}>
                <TouchableOpacity
                  style={[styles.emailCancelBtn, { borderColor: theme.border }]}
                  onPress={() => { setShowEmail(false); setEmail(''); }}
                >
                  <Text style={[styles.emailCancelTxt, { color: theme.text2 }]}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.emailSendBtn, { backgroundColor: '#FF4D6D' }]}
                  onPress={handleEmailShare}
                  disabled={!!activeOption}
                >
                  {activeOption === 'email'
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Text style={styles.emailSendTxt}>Envoyer 📧</Text>
                  }
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Info */}
          <View style={[styles.infoCard, { backgroundColor: 'rgba(108,99,255,.06)', borderColor: 'rgba(108,99,255,.15)' }]}>
            <Text style={styles.infoIcon}>💡</Text>
            <Text style={[styles.infoText, { color: theme.text2 }]}>
              Le constat sera partagé sous forme de document HTML consultable depuis n'importe quel navigateur.
            </Text>
          </View>

        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root:       { flex: 1 },
  handleWrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  handle:     { width: 36, height: 4, borderRadius: 2 },

  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  headerTitle: { fontSize: 18, fontWeight: '800' },
  closeBtn:    { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeTxt:    { fontSize: 16, fontWeight: '600' },

  body: { padding: 20, gap: 16, paddingBottom: 60 },

  claimCard:  { borderRadius: 12, borderWidth: 1, padding: 14, gap: 4 },
  claimTitle: { fontSize: 15, fontWeight: '800' },
  claimMeta:  { fontSize: 12 },

  generatingRow:  { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 10, borderWidth: 1, padding: 12 },
  generatingText: { fontSize: 13, fontWeight: '600' },

  sectionLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },

  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  optionCard:  { width: '30%', borderRadius: 14, borderWidth: 1, padding: 14, alignItems: 'center', gap: 8 },
  optionIcon:  { fontSize: 26 },
  optionLabel: { fontSize: 11, fontWeight: '800', textAlign: 'center' },

  emailBox:     { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  emailLabel:   { fontSize: 13, fontWeight: '700' },
  emailInput:   { borderRadius: 10, borderWidth: 1, padding: 12, fontSize: 13 },
  emailActions: { flexDirection: 'row', gap: 10 },
  emailCancelBtn: { flex: 1, borderRadius: 10, borderWidth: 1, padding: 12, alignItems: 'center' },
  emailCancelTxt: { fontSize: 13, fontWeight: '700' },
  emailSendBtn:   { flex: 1, borderRadius: 10, padding: 12, alignItems: 'center' },
  emailSendTxt:   { fontSize: 13, fontWeight: '800', color: '#fff' },

  infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 12, borderWidth: 1, padding: 14 },
  infoIcon: { fontSize: 16 },
  infoText: { fontSize: 12, flex: 1, lineHeight: 18 },
});

export default ShareModal;