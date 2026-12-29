import { Alert } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import type { ImagePickerResponse } from 'react-native-image-picker';

export async function chooseRecipePhoto(source: 'camera' | 'library'): Promise<string | null> {
  const options = { mediaType: 'photo' as const, quality: 0.8 as const, selectionLimit: 1 as const, saveToPhotos: false };
  let result: ImagePickerResponse;
  if (source === 'camera') result = await launchCamera(options);
  else result = await launchImageLibrary(options);
  if (result.didCancel) return null;
  if (result.errorCode) {
    const message = result.errorMessage ?? 'Impossible d’ajouter cette photo.';
    Alert.alert('Photo indisponible', message);
    return null;
  }
  return result.assets?.[0]?.uri ?? null;
}
