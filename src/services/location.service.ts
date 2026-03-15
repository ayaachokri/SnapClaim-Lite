import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';

export interface LocationData {
  latitude:  number;
  longitude: number;
  accuracy:  number;
  address:   string;
  city:      string;
  country:   string;
}

Geolocation.setRNConfiguration({
  skipPermissionRequests: false,
  authorizationLevel:     'whenInUse',
});

export const locationService = {

  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return true;
    try {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title:          'Permission Localisation',
          message:        'SnapClaim a besoin de votre position pour localiser le sinistre.',
          buttonPositive: 'Autoriser',
          buttonNegative: 'Refuser',
        }
      );
      return result === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
      return false;
    }
  },

  getCurrentPosition(): Promise<{ latitude: number; longitude: number; accuracy: number }> {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        pos => resolve({
          latitude:  pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy:  pos.coords.accuracy,
        }),
        err => reject(err),
        {
          enableHighAccuracy: true,
          timeout:            15000,
          maximumAge:         10000,
        }
      );
    });
  },

  // Reverse geocoding without API key using OpenStreetMap Nominatim (free)
  async reverseGeocode(lat: number, lng: number): Promise<{ address: string; city: string; country: string }> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'SnapClaimLite/1.0',
          },
        }
      );
      const data = await response.json();

      const a       = data.address || {};
      const road    = a.road || a.street || '';
      const number  = a.house_number || '';
      const city    = a.city || a.town || a.village || a.county || '';
      const country = a.country || '';
      const address = [number, road, city].filter(Boolean).join(', ');

      return {
        address: address || data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        city,
        country,
      };
    } catch {
      return {
        address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        city:    '',
        country: '',
      };
    }
  },

  async getFullLocation(): Promise<LocationData> {
    const granted = await locationService.requestPermission();
    if (!granted) throw new Error('Permission de localisation refusée');

    const coords  = await locationService.getCurrentPosition();
    const geocode = await locationService.reverseGeocode(coords.latitude, coords.longitude);

    return {
      ...coords,
      ...geocode,
    };
  },

  formatCoords(lat: number, lng: number): string {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'O';
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
  },
};