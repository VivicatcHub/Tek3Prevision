# Tek3Prevision

[![CI](https://github.com/VivicatcHub/Tek3Prevision/actions/workflows/ci.yml/badge.svg)](https://github.com/VivicatcHub/Tek3Prevision/actions/workflows/ci.yml)

Suivi visuel des roadblocks, projets et crédits de l'année Tek3 : une frise (Gantt) des projets avec leur statut, et un calcul de crédits validés/prévus par roadblock.

**En ligne :** [tek3-prevision.vercel.app](https://tek3-prevision.vercel.app)

![Résumé des crédits par roadblock](docs/screenshots/summary.png)

![Planning des projets semaine par semaine](docs/screenshots/planning.png)

## Prérequis

- [Node.js](https://nodejs.org) ≥ 20.9
- npm

## Lancer le projet

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

Optionnel, pour la synchro Google Drive : créer un `.env.local` à la racine.

```bash
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<id du client OAuth Google>
```

## Stockage : navigateur ou Google Drive

Dans **Réglages → Stockage**, on choisit où sont gardés les crédits obtenus et prévus.

![Page Réglages](docs/screenshots/settings.png)

| Mode                           | Où                                     | Détail                                                                                                                                                                                                   |
| ------------------------------ | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ce navigateur** (par défaut) | `localStorage`                         | Rien ne quitte l'appareil                                                                                                                                                                                |
| **Google Drive**               | `Tek3Prevision data.json` sur le Drive | Le plus récent gagne, le `localStorage` sert de cache. Un bouton « Drive » dans la barre affiche l'état de la synchro. Le Vivi Dashboard lit ce fichier pour les deadlines et les crédits par roadblock. |

Pour activer le mode Drive :

1. Mettre dans `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
2. Dans la Google Cloud Console, ajouter l'origine du site (ex. `https://tek3-prevision.vercel.app`, et `http://localhost:3000` en local) aux « Origines JavaScript autorisées » de ce client.

> [!IMPORTANT]
> Le scope `drive.file` ne montre un fichier qu'aux applications du même client OAuth : un autre client ne verra pas les données.

> [!NOTE]
> Sans la variable, seul le stockage navigateur est proposé et l'app marche comme avant.

## Déploiement

Le projet se déploie sans configuration sur [Vercel](https://vercel.com) (détection automatique de Next.js). Ajouter `NEXT_PUBLIC_GOOGLE_CLIENT_ID` dans les variables d'environnement du projet Vercel pour le mode Drive.

## Contribuer

Voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Réutilisation libre, y compris commerciale, en mentionnant « Vivicaty » : voir [LICENSE.md](LICENSE.md).
