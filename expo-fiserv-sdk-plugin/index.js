// index.js expone todos los metodos del bridge nativo anotados en android por ejm con @ReactMethod
import { NativeModules, Platform } from 'react-native';

const LINKING_ERROR =
  `El paquete 'expo-fiserv-sdk-plugin' no está vinculado correctamente.\n` +
  (Platform.OS === 'ios'
    ? 'Ejecuta: npx pod-install'
    : 'Asegúrate de que el .aar esté en android/libs y el build.gradle lo incluya.');

const FiservSDKAPIBridge = NativeModules.FiservSDKAPIBridge
  ? NativeModules.FiservSDKAPIBridge
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      }
    );

export default FiservSDKAPIBridge; 