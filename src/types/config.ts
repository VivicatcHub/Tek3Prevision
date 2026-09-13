export interface ProjectData {
  /** Identifiant unique et stable (utilisé comme clé de stockage local). */
  id: string;
  name: string;
  /** Sous-titre affiché sous le nom (ex: code d'accès au projet). */
  subtitle?: string;
  /** Date de début, format ISO "YYYY-MM-DD". Absente = projet non planifié (pas encore de dates). */
  startDate?: string;
  /** Date de fin (incluse), format ISO "YYYY-MM-DD". Absente = projet non planifié. */
  endDate?: string;
  /** Nombre de personnes dans le projet. */
  people?: number;
  /** Nombre de crédits gagnés si le projet est intégralement résolu. */
  credits: number;
  /** Projet obligatoire ("M" sur le Google Sheet d'origine). */
  mandatory?: boolean;
}

export interface RoadblockData {
  id: string;
  name: string;
  /** Couleur de base (hex) utilisée pour les barres et l'en-tête. */
  color: string;
  /** Nombre de crédits minimum à atteindre pour valider ce roadblock (peut être 0). */
  minCredits: number;
  projects: ProjectData[];
}

export interface AppConfig {
  /** Nom affiché de l'année / du planning. */
  title: string;
  /** Début de la frise (lundi, ISO "YYYY-MM-DD"). */
  timelineStart: string;
  /** Fin de la frise (lundi, ISO "YYYY-MM-DD"), incluse. */
  timelineEnd: string;
  /** Crédits minimum sur l'ensemble de l'année pour valider. */
  minTotalCredits: number;
  roadblocks: RoadblockData[];
}
