import 'react-native-url-polyfill/auto'; // MUST be line 1
import './src/i18n';                      // i18n init before everything
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);