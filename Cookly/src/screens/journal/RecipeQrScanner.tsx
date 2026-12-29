import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Linking, PermissionsAndroid, Platform, StyleSheet, View } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { useBarcodeScannerOutput, type TargetBarcodeFormat } from 'react-native-vision-camera-barcode-scanner';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { EMPTY_PERSONAL_RECIPES, usePersonalRecipesStore } from '@/domains/recipes/usePersonalRecipesStore';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types/domain';

export function RecipeQrScanner({ onFound, onClose }: { onFound: (recipe: Recipe) => void; onClose: () => void }) {
 const { theme } = useTheme();
 const backCamera = useCameraDevice('back');
 const frontCamera = useCameraDevice('front');
 const cameraDevice = backCamera ?? frontCamera;
 const userId = useAuthStore(state => state.currentUserId);
 const catalogRecipes = useRecipesStore(state => state.recipes);
 const personalRecipes = usePersonalRecipesStore(state => userId ? state.byUser[userId] ?? EMPTY_PERSONAL_RECIPES : EMPTY_PERSONAL_RECIPES);
 const [active, setActive] = useState(true);
 const [permissionState, setPermissionState] = useState<'checking' | 'granted' | 'denied'>('checking');
 const [message, setMessage] = useState('Initialisation de la caméra…');
 const barcodeFormats = useMemo((): TargetBarcodeFormat[] => ['qr-code'], []);

 React.useEffect(() => {
  let mounted = true;
  async function requestPermission() {
   try {
    const result = Platform.OS === 'android' ? await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA, { title: 'Autoriser la caméra', message: 'Cookly utilise la caméra pour scanner le QR code de la recette.', buttonPositive: 'Autoriser', buttonNegative: 'Refuser', buttonNeutral: 'Réglages' }) : 'granted';
    if (!mounted) return;
    if (result === 'granted') { setPermissionState('granted'); setMessage('Placez le QR code dans le cadre.'); return; }
    setPermissionState('denied');
    const permanent = result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN;
    Alert.alert('Accès caméra refusé', permanent ? 'Autorisez la caméra dans les réglages pour scanner un QR code.' : 'Vous pouvez autoriser la caméra ou choisir la recette dans le carnet.', permanent ? [{ text: 'Annuler', style: 'cancel' }, { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() }] : [{ text: 'Fermer' }]);
   } catch { if (mounted) { setPermissionState('denied'); setMessage('La permission caméra n’a pas pu être vérifiée.'); } }
  }
  requestPermission();
  return () => { mounted = false; };
 }, []);

 const handleCodes = useCallback((barcodes: Array<{ rawValue?: string; displayValue?: string }>) => {
  if (!active) return;
  const value = barcodes.find(code => code.rawValue || code.displayValue)?.rawValue ?? barcodes.find(code => code.displayValue)?.displayValue;
  if (!value) return;
  setActive(false);
  const match = /^cookly:\/\/recipe\/([a-zA-Z0-9_-]+)\/?$/.exec(value.trim());
  if (!match?.[1]) { setMessage('Ce QR code n’est pas un lien de recette Cookly.'); setActive(true); return; }
  const recipeId = match[1];
  const recipe = personalRecipes.find(item => item.id === recipeId) ?? catalogRecipes.find(item => item.id === recipeId);
  if (!recipe) { setMessage(`Recette introuvable : ${recipeId}. Vérifiez l’identifiant ou choisissez la recette dans le carnet.`); setActive(true); return; }
  onFound(recipe);
 }, [active, catalogRecipes, onFound, personalRecipes]);

 const scannerOutput = useBarcodeScannerOutput({
  barcodeFormats,
  onBarcodeScanned: handleCodes,
  onError: error => setMessage(`Erreur de lecture du QR code : ${error.message}`),
 });

 if (permissionState !== 'granted') return <View style={[styles.container, { backgroundColor: theme.colors.background }]}><AppText variant="title">Scanner une recette</AppText><AppText muted>{message}</AppText><Button title="Fermer" secondary onPress={onClose} /></View>;
 if (!cameraDevice) return <View style={[styles.container, { backgroundColor: theme.colors.background }]}><AppText variant="title">Caméra indisponible</AppText><AppText muted>Aucune caméra n’a été détectée sur cet appareil. Vous pouvez fermer le scanner et choisir la recette dans le carnet.</AppText><Button title="Fermer" secondary onPress={onClose} /></View>;
 return <View style={styles.container}><Camera device={cameraDevice} isActive={active} style={StyleSheet.absoluteFill} outputs={[scannerOutput]} onError={error => setMessage(`Erreur caméra : ${error.message}`)} /><View style={styles.overlay}><AppText variant="title" style={styles.overlayTitle}>Scanner le QR code</AppText><View style={styles.frame} /><AppText style={styles.overlayText}>{message}</AppText><Button title="Fermer" secondary onPress={onClose} /></View></View>;
}
const styles = StyleSheet.create({ container: { flex: 1, justifyContent: 'center', gap: 18, padding: 24, backgroundColor: '#111' }, overlay: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 42 }, overlayTitle: { color: '#FFF' }, frame: { width: 250, height: 250, borderColor: '#A3B18A', borderWidth: 3, borderRadius: 26 }, overlayText: { textAlign: 'center', color: '#FFF' } });
