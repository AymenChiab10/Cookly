# Cookly

**Cook smarter. Eat better.** Cookly est une application mobile de recettes et d’organisation des repas, pensée en priorité pour les étudiants et les petits budgets. Le projet fonctionne localement et ne dépend pas d’un backend.

## Fonctionnalités disponibles

- Création de compte local, connexion et session persistée ; les mots de passe sont dérivés avec PBKDF2 et un sel aléatoire.
- Catalogue intégré de 20 recettes réparties en 5 catégories, recherche par nom ou ingrédient, filtres et recette du jour.
- Détails des recettes, portions ajustables de 1 à 8 personnes et favoris.
- Création, modification et suppression de recettes personnelles, avec photo depuis la galerie ou la caméra.
- Liste de courses groupée par recette, cases à cocher, compteur de progression et suppression.
- Carnet de cuisine avec date, note, commentaire et photo ; statistiques personnelles.
- Scan de QR `cookly://recipe/{id}` et QR partageable pour les recettes personnelles.
- Thème clair/sombre mémorisé localement.

Les recettes personnelles peuvent être exportées en fichier JSON via le menu de partage natif. L’import accepte un fichier JSON choisi sur l’appareil ou un tableau collé dans le profil ; les entrées invalides sont ignorées et les recettes existantes sont conservées.

## Stack

- React Native CLI 0.83.1 et TypeScript strict (`noUncheckedIndexedAccess`).
- React Navigation 7, Zustand 5 et MMKV 4.
- VisionCamera 5 et son module de scan de codes-barres.
- React Native Image Picker et React Native FS pour les photos persistantes.
- `react-native-quick-crypto` pour PBKDF2.

## Organisation du code

```text
src/
├── components/       # composants atoms, molecules, organisms et templates
├── domains/          # stores authentification, recettes, courses et carnet
├── navigation/      # stacks, onglets et paramètres typés
├── repositories/    # accès au catalogue local et aux comptes
├── screens/         # écrans regroupés par domaine
├── store/           # adaptateur MMKV pour Zustand
├── theme/           # thèmes clair/sombre et contexte
├── types/           # modèles métier
└── utils/           # validation, hash, photos et calculs
assets/data/recipes.json
```

Les écrans utilisent les stores ; le catalogue passe par le repository. Les données personnelles sont associées à l’identifiant du compte local.

## Prérequis

- Node.js 20 ou plus récent et npm.
- JDK 17 recommandé par React Native.
- Android Studio, Android SDK, Platform Tools (`adb`) et un émulateur ou appareil Android.
- Pour construire iOS : macOS avec Xcode et CocoaPods.

## Installation et lancement Android

À la racine du projet :

```powershell
npm install
npm start
```

Dans un autre terminal, avec un émulateur démarré ou un appareil connecté :

```powershell
npm run android
```

Pour produire un APK debug :

```powershell
cd android
.\gradlew.bat assembleDebug
```

L’APK est produit dans `android/app/build/outputs/apk/debug/` si la configuration native et le SDK Android sont installés.

## Vérifications locales

```powershell
npx tsc --noEmit
npm run lint -- --no-cache
```

## Scénario de démonstration (environ 10 minutes)

1. Créer un compte et présenter la session locale.
2. Rechercher une recette par ingrédient et filtrer par durée ou difficulté.
3. Ouvrir une recette, changer le nombre de personnes, ajouter un favori et envoyer ses ingrédients aux courses.
4. Cocher des achats et montrer le compteur.
5. Créer une recette personnelle et ajouter une photo.
6. Ajouter une réalisation au carnet avec date, note, commentaire et photo.
7. Montrer les statistiques et le thème dans le profil.
8. Scanner un QR `cookly://recipe/r-001`, puis montrer le message en cas d’identifiant inconnu.
9. Présenter brièvement les stores Zustand, les données MMKV et le repository local.

Préparer un compte et quelques données de démonstration avant la soutenance. Vérifier les permissions caméra sur l’appareil utilisé.

## Limites connues

- L’authentification est locale : pas de synchronisation ni de récupération de compte.
- Les données personnelles sont conservées sur l’appareil. La suppression des données de l’application peut les faire perdre.
- Les photos sont copiées dans le dossier privé de l’application ; elles ne sont pas synchronisées.
- Les URI photo locales d’une recette ne sont pas incorporées dans l’export JSON ; les recettes importées conservent leurs autres données, mais pas le fichier photo associé.
- Le build natif doit être vérifié sur une machine configurée avec Android SDK ; cette vérification n’est pas incluse dans cet environnement.

## Git

La branche `main` contient les commits de progression au format Conventional Commits. Le remote configuré est `origin`. Les contributions de chaque membre doivent être effectuées avec leurs propres identités Git ; le journal actuel du dépôt montre un seul auteur.
