import React, { useCallback } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RecipeQrScanner } from '@/screens/journal/RecipeQrScanner';
import type { JournalStackParamList } from '@/navigation/navigators';

type Props = NativeStackScreenProps<JournalStackParamList, 'ScanRecipe'>;
export function ScanRecipeScreen({ navigation }: Props) {
 const onFound = useCallback((recipe: { id: string }) => navigation.replace('NewJournalEntry', { recipeId: recipe.id }), [navigation]);
 return <RecipeQrScanner onFound={onFound} onClose={() => navigation.goBack()} />;
}
