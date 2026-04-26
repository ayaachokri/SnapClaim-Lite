import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, StatusBar,
} from 'react-native';
import { WebView } from 'react-native-webview';
import useTheme from '../../theme/useTheme';
import { usePDF } from '../../hooks/usePDF';

interface Props {
  url:      string;
  title:    string;
  claimId:  string;
  onClose:  () => void;
  onShare?: () => void;
}

const PDFViewerScreen: React.FC<Props> = ({ url, title, claimId, onClose, onShare }) => {
  const { theme }                           = useTheme();
  const { isDownloading, downloadPDF, openPDF } = usePDF();
  const [loading, setLoading]               = useState(true);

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
          <TouchableOpacity onPress={onShare} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>📤</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>

      {/* PDF via WebView */}
      <WebView
        source={{ uri: url }}
        style={styles.webview}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={()   => setLoading(false)}
        originWhitelist={['*']}
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />

      {/* Loading overlay */}
      {loading && (
        <View style={[styles.loadingOverlay, { backgroundColor: theme.bg }]}>
          <ActivityIndicator size="large" color="#4F46E5" />
          <Text style={[styles.loadingTxt, { color: theme.text2 }]}>
            Chargement du PDF...
          </Text>
        </View>
      )}

      {/* Bottom action bar */}
      <View style={[styles.bottomBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>

        {/* Ouvrir avec lecteur PDF */}
        <TouchableOpacity
          style={[styles.actionBarBtn, { backgroundColor: 'rgba(79,70,229,0.10)' }]}
          onPress={() => openPDF(url)}
          activeOpacity={0.8}
        >
          <Text style={styles.actionBarIcon}>📖</Text>
          <Text style={[styles.actionBarLabel, { color: '#4F46E5' }]}>Ouvrir</Text>
        </TouchableOpacity>

        {/* Télécharger */}
        <TouchableOpacity
          style={[styles.actionBarBtn, { backgroundColor: 'rgba(16,185,129,0.10)' }]}
          onPress={() => downloadPDF(url, title)}
          disabled={isDownloading}
          activeOpacity={0.8}
        >
          {isDownloading ? (
            <ActivityIndicator size="small" color="#10B981" />
          ) : (
            <Text style={styles.actionBarIcon}>⬇️</Text>
          )}
          <Text style={[styles.actionBarLabel, { color: '#10B981' }]}>
            {isDownloading ? 'En cours...' : 'Télécharger'}
          </Text>
        </TouchableOpacity>

        {/* Partager */}
        {onShare && (
          <TouchableOpacity
            style={[styles.actionBarBtn, { backgroundColor: 'rgba(99,102,241,0.10)' }]}
            onPress={onShare}
            activeOpacity={0.8}
          >
            <Text style={styles.actionBarIcon}>📤</Text>
            <Text style={[styles.actionBarLabel, { color: '#6366F1' }]}>Partager</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root:    { flex: 1 },
  header:  {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    padding:           16,
    paddingTop:        48,
    borderBottomWidth: 1,
  },
  closeBtn:       { width: 80 },
  closeTxt:       { fontSize: 13, fontWeight: '600' },
  title:          { flex: 1, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  actionBtn:      { width: 60, alignItems: 'flex-end' },
  actionIcon:     { fontSize: 20 },
  webview:        { flex: 1 },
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
  loadingTxt:     { fontSize: 13, fontWeight: '600' },
  bottomBar:      {
    flexDirection:  'row',
    padding:        12,
    gap:            10,
    borderTopWidth: 1,
    paddingBottom:  28,
  },
  actionBarBtn:   {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            6,
    borderRadius:   12,
    paddingVertical: 10,
  },
  actionBarIcon:  { fontSize: 20 },
  actionBarLabel: { fontSize: 11, fontWeight: '700' },
});

export default PDFViewerScreen;