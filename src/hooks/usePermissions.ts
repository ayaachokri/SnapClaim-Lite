import { useEffect, useState } from 'react';
import { PermissionsAndroid, Platform, Alert } from 'react-native';
import { Camera } from 'react-native-vision-camera';

export type PermissionStatus = 'granted' | 'denied' | 'blocked' | 'checking';

export const usePermissions = () => {
  const [cameraPermission, setCameraPermission] = useState<PermissionStatus>('checking');

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    try {
      const status = await Camera.getCameraPermissionStatus();
      if (status === 'granted') {
        setCameraPermission('granted');
      } else {
        setCameraPermission('denied');
      }
    } catch {
      setCameraPermission('denied');
    }
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title:   'Permission Caméra',
            message: 'SnapClaim a besoin d\'accéder à votre caméra pour photographier le sinistre.',
            buttonPositive: 'Autoriser',
            buttonNegative: 'Refuser',
          }
        );
        const granted = result === PermissionsAndroid.RESULTS.GRANTED;
        setCameraPermission(granted ? 'granted' : 'denied');
        return granted;
      } else {
        const status = await Camera.requestCameraPermission();
        const granted = status === 'granted';
        setCameraPermission(granted ? 'granted' : 'denied');
        return granted;
      }
    } catch {
      setCameraPermission('denied');
      return false;
    }
  };

  return { cameraPermission, requestCameraPermission, checkPermissions };
};