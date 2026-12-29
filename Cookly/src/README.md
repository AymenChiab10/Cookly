# Architecture initiale

Le code applicatif est organisé par domaine dans `src/domains/` : authentification, recettes, courses et carnet. Les types partagés sont dans `src/types/`, les utilitaires de validation dans `src/utils/`, le stockage local Zustand/MMKV dans `src/store/` et les accès aux données dans `src/repositories/`.

Les écrans ne doivent pas lire directement les fichiers JSON ni MMKV. Ils consomment les stores ; les repositories encapsulent l'accès au catalogue local. Les types d'entrée venant de JSON ou d'un formulaire doivent être validés à l'exécution.
