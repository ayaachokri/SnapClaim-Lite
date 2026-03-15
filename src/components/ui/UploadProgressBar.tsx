import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import useTheme from '../../theme/useTheme';

interface Props {
  progress:    number; // 0-100
  isUploading: boolean;
  uploaded:    number;
  total:       number;
}

const UploadProgressBar: React.FC<Props> = ({
  progress, isUploading, uploaded, total,
}) => {
  const { theme } = useTheme();
  const anim      = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue:         progress,
      duration:        300,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  if (!isUploading && progress === 0) return null;

  const width = anim.interpolate({
    inputRange:  [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.wrap, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: theme.text1 }]}>
          {isUploading ? 'Upload en cours...' : 'Upload terminé ✅'}
        </Text>
        <Text style={[styles.count, { color: theme.text3 }]}>
          {uploaded}/{total}
        </Text>
      </View>

      <View style={[styles.track, { backgroundColor: theme.surface2 }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              width,
              backgroundColor: progress === 100 ? '#00E5A0' : '#6C63FF',
            },
          ]}
        />
      </View>

      <Text style={[styles.pct, { color: theme.text3 }]}>{progress}%</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap:  { borderRadius: 12, borderWidth: 1, padding: 14, gap: 8 },
  row:   { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 13, fontWeight: '700' },
  count: { fontSize: 12 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill:  { height: '100%', borderRadius: 3 },
  pct:   { fontSize: 11, textAlign: 'right' },
});

export default UploadProgressBar;