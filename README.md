# Tek3

Suivi visuel des roadblocks, projets et crédits de l'année Tek3 : une frise (Gantt) des projets avec leur statut, et un calcul de crédits validés/prévus par roadblock.

## Lancer le projet

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Contribuer

Toute contribution passe par une Pull Request (pas de push direct sur `main`).

1. Crée une branche
2. Fais tes changements (`npm run lint` avant de push)
3. Ouvre une PR

## Déploiement

Le projet est prêt pour un déploiement sans configuration sur [Vercel](https://vercel.com) (détection automatique de Next.js).

## Stockage : navigateur ou Google Drive

Dans **Réglages → Stockage**, on choisit où sont gardés les crédits obtenus et prévus :

- **Ce navigateur** (par défaut) : `localStorage` uniquement.
- **Google Drive** : les crédits sont enregistrés dans `Tek3Prevision data.json` sur le Drive (le plus récent gagne, le `localStorage` sert de cache). Un bouton « Drive » dans la barre affiche l'état de la synchro. Le Vivi Dashboard lit ce fichier pour afficher les deadlines et les crédits par roadblock.

- Variable d'environnement `NEXT_PUBLIC_GOOGLE_CLIENT_ID` : le **même** client OAuth que ToDoCharts et le Vivi Dashboard (le scope `drive.file` ne montre un fichier qu'aux applications du même client).
- Dans la Google Cloud Console, ajouter l'origine du site (ex. `https://tek3-prevision.vercel.app`, et `http://localhost:3000` en local) aux « Origines JavaScript autorisées » de ce client.

Sans la variable, seul le stockage navigateur est proposé et l'app marche comme avant.
