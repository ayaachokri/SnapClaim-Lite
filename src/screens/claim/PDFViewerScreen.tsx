import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { WebView } from 'react-native-webview';
import useTheme from '../../theme/useTheme';

interface Props {
  html:     string;
  title:    string;
  onClose:  () => void;
  onShare?: () => void;
}

const PDFViewerScreen: React.FC<Props> = ({ html, title, onClose, onShare }) => {
  const { theme }      = useTheme();
  const [loading, setLoading] = useState(true);

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Text style={[styles.closeTxt, { color: theme.text2 }]}>✕ Fermer</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text1 }]} numberOfLines={1}>
          {title}
        </Text>
        {onShare ? (
          <TouchableOpacity onPress={onShare} style={styles.shareBtn}>
            <Text style={styles.shareTxt}>📤</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>

      {/* WebView */}
      <WebView
        source={{ html }}
        style={styles.webview}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        originWhitelist={['*']}
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />

      {/* Loading overlay */}
      {loading && (
        <View style={[styles.loadingOverlay, { backgroundColor: theme.bg }]}>
          <ActivityIndicator size="large" color="#6C63FF" />
          <Text style={[styles.loadingTxt, { color: theme.text2 }]}>
            Chargement du constat...
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root:    { flex: 1 },
  header:  {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    padding:        16,
    paddingTop:     48,
    borderBottomWidth: 1,
  },
  closeBtn:  { width: 80 },
  closeTxt:  { fontSize: 13, fontWeight: '600' },
  title:     { flex: 1, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  shareBtn:  { width: 60, alignItems: 'flex-end' },
  shareTxt:  { fontSize: 20 },
  webview:   { flex: 1 },
  loadingOverlay: {
    position:       'absolute',
    top:            80,
    left:           0,
    right:          0,
    bottom:         0,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            12,
  },
  loadingTxt: { fontSize: 13, fontWeight: '600' },
});

export default PDFViewerScreen;