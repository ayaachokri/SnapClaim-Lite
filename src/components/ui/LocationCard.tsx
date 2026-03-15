import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import useTheme from '../../theme/useTheme';
import { LocationData, locationService } from '../../services/location.service';

interface LocationCardProps {
  location:   LocationData | null;
  isLoading:  boolean;
  error:      string | null;
  onFetch:    () => void;
}

const LocationCard: React.FC<LocationCardProps> = ({
  location, isLoading, error, onFetch,
}) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>

      {/* Header row */}
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={styles.pin}>📍</Text>
          <Text style={[styles.title, { color: theme.text1 }]}>Localisation</Text>
        </View>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: isLoading ? theme.surface2 : '#6C63FF' }]}
          onPress={onFetch}
          disabled={isLoading}
        >
          {isLoading
            ? <ActivityIndicator size="small" color="#fff" />
            : <Text style={styles.btnText}>{location ? 'Actualiser' : 'Localiser'}</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Error */}
      {error ? (
        <View style={[styles.errorBox, { backgroundColor: 'rgba(255,77,109,.08)', borderColor: 'rgba(255,77,109,.2)' }]}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      ) : null}

      {/* Location data */}
      {location ? (
        <View style={styles.dataBox}>
          <Text style={[styles.address, { color: theme.text1 }]} numberOfLines={2}>
            {location.address}
          </Text>
          <View style={styles.coordRow}>
            <Text style={[styles.coords, { color: theme.text3 }]}>
              🌐 {locationService.formatCoords(location.latitude, location.longitude)}
            </Text>
            <Text style={[styles.accuracy, { color: theme.text3 }]}>
              ±{Math.round(location.accuracy)}m
            </Text>
          </View>
          {location.city ? (
            <Text style={[styles.city, { color: theme.text2 }]}>
              🏙️ {location.city}{location.country ? `, ${location.country}` : ''}
            </Text>
          ) : null}
        </View>
      ) : (
        !isLoading && !error && (
          <Text style={[styles.placeholder, { color: theme.text3 }]}>
            Appuyez sur "Localiser" pour obtenir votre position
          </Text>
        )
      )}

    </View>
  );
};

const styles = StyleSheet.create({
  card:       { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  headerRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleRow:   { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pin:        { fontSize: 16 },
  title:      { fontSize: 14, fontWeight: '800' },
  btn:        { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, minWidth: 80, alignItems: 'center' },
  btnText:    { color: '#fff', fontSize: 12, fontWeight: '700' },
  errorBox:   { borderRadius: 8, borderWidth: 1, padding: 10 },
  errorText:  { color: '#FF4D6D', fontSize: 12 },
  dataBox:    { gap: 6 },
  address:    { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  coordRow:   { flexDirection: 'row', justifyContent: 'space-between' },
  coords:     { fontSize: 11, fontFamily: 'monospace' },
  accuracy:   { fontSize: 11 },
  city:       { fontSize: 12 },
  placeholder:{ fontSize: 12, fontStyle: 'italic', textAlign: 'center', paddingVertical: 8 },
});

export default LocationCard;