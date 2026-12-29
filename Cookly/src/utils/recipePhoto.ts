import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import type { ImagePickerResponse } from 'react-native-image-picker';
import RNFS from 'react-native-fs';

async function ensureCameraPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const permission = PermissionsAndroid.PERMISSIONS.CAMERA;
  const current = await PermissionsAndroid.check(permission);
  if (current) return true;
  const result = await PermissionsAndroid.request(permission, {
    title: 'Autoriser la caméra',
    message: 'Cookly utilise la caméra pour photographier vos recettes et réalisations.',
    buttonPositive: 'Autoriser',
    buttonNegative: 'Annuler',
    buttonNeutral: 'Réglages',
  });
  if (result === PermissionsAndroid.RESULTS.GRANTED) return true;
  const permanentlyDenied = result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN;
  Alert.alert('Accès caméra refusé', permanentlyDenied ? 'Autorisez la caméra dans les réglages pour prendre une photo.' : 'Vous pouvez réessayer ou choisir une image dans la galerie.', permanentlyDenied ? [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
  ] : [{ text: 'OK' }]);
  return false;
}

async function persistPhoto(uri: string, fileName?: string): Promise<string> {
  const directory = `${RNFS.DocumentDirectoryPath}/cookly-photos`;
  await RNFS.mkdir(directory);
  const extensionMatch = uri.match(/\.([a-zA-Z0-9]{2,5})(?:\?|$)/);
  const extension = extensionMatch?.[1]?.toLowerCase() ?? 'jpg';
  const safeName = fileName ?? `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const destination = `${directory}/${safeName}`;
  const source = uri.startsWith('file://') ? uri.slice('file://'.length) : uri;
  await RNFS.copyFile(source, destination);
  return `file://${destination}`;
}

export async function chooseRecipePhoto(source: 'camera' | 'library'): Promise<string | null> {
  if (source === 'camera' && !(await ensureCameraPermission())) return null;
  const options = { mediaType: 'photo' as const, quality: 0.8 as const, selectionLimit: 1 as const, saveToPhotos: false };
  let result: ImagePickerResponse;
  try {
    if (source === 'camera') result = await launchCamera(options);
    else result = await launchImageLibrary(options);
    if (result.didCancel) return null;
    if (result.errorCode) {
      const permissionDenied = result.errorCode === 'permission';
      Alert.alert(permissionDenied ? 'Accès refusé' : 'Photo indisponible', result.errorMessage ?? 'Impossible d’ajouter cette photo.', permissionDenied ? [{ text: 'Annuler', style: 'cancel' }, { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() }] : [{ text: 'OK' }]);
      return null;
    }
    const asset = result.assets?.[0];
    if (!asset?.uri) return null;
    return await persistPhoto(asset.uri, asset.fileName);
  } catch (error) {
    Alert.alert('Photo indisponible', error instanceof Error ? error.message : 'La photo n’a pas pu être copiée dans le stockage de Cookly.');
    return null;
  }
}
