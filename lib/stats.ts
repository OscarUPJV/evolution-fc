export type InputDefinition = {
  key: string;
  label: string;
  short: string;
  weight: number;
  defaultValue: number;
};

export type StatDefinition = {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  formulaLabel: string;
  inputs: InputDefinition[];
};

export type PlayerStats = Record<string, number>;

export type SavedPlayer = {
  id: string;
  firstName: string;
  lastName: string;
  customOverall: number;
  calculatedAverage: number;
  stats: PlayerStats;
  createdAt: string;
  createdBy: string | null;
};

export const statDefinitions: StatDefinition[] = [
  {
    slug: "rapidite",
    code: "RAP",
    title: "Rapidité",
    shortTitle: "Vitesse",
    description: "Mesure l'impact de l'accélération et de la vitesse sur la note RAP.",
    formulaLabel: "RAP = 0.45 × Accélération + 0.55 × Vitesse",
    inputs: [
      { key: "acceleration", label: "Accélération", short: "Acc", weight: 0.45, defaultValue: 80 },
      { key: "vitesse", label: "Vitesse", short: "Vit", weight: 0.55, defaultValue: 80 }
    ]
  },
  {
    slug: "frappe",
    code: "TIR",
    title: "Tir",
    shortTitle: "Tir",
    description: "Montre le poids dominant de la finition dans la note TIR.",
    formulaLabel: "TIR = 0.05 × Positionnement + 0.45 × Finition + 0.20 × Puissance + 0.20 × Tirs de loin + 0.05 × Volées + 0.05 × Penalty",
    inputs: [
      { key: "positionnement", label: "Positionnement offensif", short: "Pos", weight: 0.05, defaultValue: 80 },
      { key: "finition", label: "Finition", short: "Fin", weight: 0.45, defaultValue: 80 },
      { key: "puissance", label: "Puissance de tir", short: "Pow", weight: 0.2, defaultValue: 80 },
      { key: "tirsLoin", label: "Tirs de loin", short: "Long", weight: 0.2, defaultValue: 80 },
      { key: "volees", label: "Volées", short: "Vol", weight: 0.05, defaultValue: 80 },
      { key: "penalty", label: "Penalty", short: "Pen", weight: 0.05, defaultValue: 80 }
    ]
  },
  {
    slug: "passes",
    code: "PAS",
    title: "Passe",
    shortTitle: "Passe",
    description: "Décompose la contribution de la vision, des centres et des passes courtes.",
    formulaLabel: "PAS = 0.20 × Vision + 0.20 × Centres + 0.05 × Précision CF + 0.35 × Passes courtes + 0.15 × Passes longues + 0.05 × Effet",
    inputs: [
      { key: "vision", label: "Vision du jeu", short: "Vision", weight: 0.2, defaultValue: 80 },
      { key: "centres", label: "Centres", short: "Centres", weight: 0.2, defaultValue: 80 },
      { key: "coupFranc", label: "Précision coup franc", short: "CF", weight: 0.05, defaultValue: 80 },
      { key: "passesCourtes", label: "Passes courtes", short: "PC", weight: 0.35, defaultValue: 80 },
      { key: "passesLongues", label: "Passes longues", short: "PL", weight: 0.15, defaultValue: 80 },
      { key: "effet", label: "Effet", short: "Effet", weight: 0.05, defaultValue: 80 }
    ]
  },
  {
    slug: "dribbles",
    code: "DRI",
    title: "Dribbles",
    shortTitle: "Dribbles",
    description: "Expose la domination des dribbles et de la conduite de balle dans le DRI.",
    formulaLabel: "DRI = 0.10 × Agilité + 0.05 × Équilibre + 0.05 × Réactivité + 0.30 × Conduite de balle + 0.45 × Dribbles + 0.05 × Calme",
    inputs: [
      { key: "agility", label: "Agilité", short: "A", weight: 0.1, defaultValue: 80 },
      { key: "balance", label: "Équilibre", short: "B", weight: 0.05, defaultValue: 80 },
      { key: "reactions", label: "Réactivité", short: "R", weight: 0.05, defaultValue: 80 },
      { key: "ballControl", label: "Conduite de balle", short: "BC", weight: 0.3, defaultValue: 80 },
      { key: "dribbling", label: "Dribbles", short: "D", weight: 0.45, defaultValue: 80 },
      { key: "composure", label: "Calme", short: "C", weight: 0.05, defaultValue: 80 }
    ]
  },
  {
    slug: "defense",
    code: "DEF",
    title: "Défense",
    shortTitle: "Défense",
    description: "Met en avant le poids central de la lucidité défensive et du tacle debout.",
    formulaLabel: "DEF = 0.20 × Interceptions + 0.10 × Précision tête + 0.30 × Lucidité défensive + 0.30 × Tacle debout + 0.10 × Tacle glissé",
    inputs: [
      { key: "interceptions", label: "Interceptions", short: "INT", weight: 0.2, defaultValue: 80 },
      { key: "precisionTete", label: "Précision de la tête", short: "Tête", weight: 0.1, defaultValue: 80 },
      { key: "luciditeDefensive", label: "Lucidité défensive", short: "LUC", weight: 0.3, defaultValue: 80 },
      { key: "tacleDebout", label: "Tacle debout", short: "TD", weight: 0.3, defaultValue: 80 },
      { key: "tacleGlisse", label: "Tacle glissé", short: "TG", weight: 0.1, defaultValue: 80 }
    ]
  },
  {
    slug: "physique",
    code: "PHY",
    title: "Physique",
    shortTitle: "Physique",
    description: "Visualise la domination de la force dans la note physique.",
    formulaLabel: "PHY = 0.50 × Force + 0.25 × Endurance + 0.20 × Agressivité + 0.05 × Détente",
    inputs: [
      { key: "detente", label: "Détente", short: "J", weight: 0.05, defaultValue: 80 },
      { key: "endurance", label: "Endurance", short: "Sta", weight: 0.25, defaultValue: 80 },
      { key: "force", label: "Force", short: "F", weight: 0.5, defaultValue: 80 },
      { key: "agressivite", label: "Agressivité", short: "Agg", weight: 0.2, defaultValue: 80 }
    ]
  }
];

export const globalDefaults: Record<string, number> = {
  acceleration: 96,
  vitesse: 94,
  positionnement: 96,
  finition: 93,
  puissance: 89,
  tirsLoin: 92,
  volees: 97,
  penalty: 99,
  vision: 96,
  centres: 91,
  coupFranc: 94,
  passesCourtes: 92,
  passesLongues: 88,
  effet: 95,
  agility: 99,
  balance: 91,
  reactions: 97,
  ballControl: 99,
  dribbling: 99,
  composure: 99,
  interceptions: 44,
  precisionTete: 75,
  luciditeDefensive: 42,
  tacleDebout: 38,
  tacleGlisse: 34,
  detente: 71,
  endurance: 92,
  force: 61,
  agressivite: 72
};

export function clampStat(value: number) {
  if (Number.isNaN(value)) {
    return 0;
  }

  return Math.max(0, Math.min(99, value));
}

export function calculateStat(definition: StatDefinition, values: Record<string, number>) {
  return definition.inputs.reduce((total, input) => {
    const value = clampStat(values[input.key] ?? input.defaultValue);
    return total + value * input.weight;
  }, 0);
}

export function getMetricGradient(value: number) {
  if (value >= 90) {
    return "linear-gradient(90deg, #61d6ff, #2f7cff)";
  }
  if (value >= 80) {
    return "linear-gradient(90deg, #27d17d, #0ea65a)";
  }
  if (value >= 75) {
    return "linear-gradient(90deg, #99ea53, #6dc83d)";
  }
  if (value >= 70) {
    return "linear-gradient(90deg, #d7ef55, #adc533)";
  }
  if (value >= 60) {
    return "linear-gradient(90deg, #ffd066, #ffb24d)";
  }
  if (value >= 50) {
    return "linear-gradient(90deg, #ffb15a, #ff8b40)";
  }
  return "linear-gradient(90deg, #ff8190, #ff4565)";
}

export function getStatBySlug(slug: string) {
  return statDefinitions.find((stat) => stat.slug === slug);
}

export function calculateGlobalMetrics(values: Record<string, number>) {
  return statDefinitions.map((definition) => ({
    code: definition.code,
    title: definition.title,
    value: calculateStat(definition, values),
    inputs: definition.inputs
  }));
}

export function calculateAverageOverall(values: Record<string, number>) {
  const metrics = calculateGlobalMetrics(values);
  return metrics.reduce((sum, metric) => sum + metric.value, 0) / metrics.length;
}
