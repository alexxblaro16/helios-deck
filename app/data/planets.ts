// Datos cientificos de los planetas del sistema solar.
// Fuentes: NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/)
// Texturas: repo publico jeromeetienne/threex.planets (mirror estable de las
// texturas planetarias que distribuye la NASA, sirvio CORS via GitHub raw).
//
// @ai-assisted Datos verificados a mano contra el factsheet de NASA.

export type Moon = {
  name: string;
  // Factores relativos para el render 3D (no a escala real)
  radiusFactor: number; // multiplica el radio del planeta
  orbitFactor: number; // multiplica el radio del planeta
  speed: number; // rad/s
  color: string;
  // Datos cientificos
  realDiameterKm: number;
  realDistanceKm: number;
};

export type PlanetTheme = {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  glow: string;
};

export type PlanetId =
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

export type PlanetData = {
  id: PlanetId;
  name: { en: string; es: string };
  symbol: string;
  textureUrl: string | null;
  // Si null, usamos color solido
  color: string; // fallback / tinte general

  // Para el render 3D
  radius: number; // escala estetica
  orbit: number; // radio orbital
  speed: number; // rad/s
  tilt: number; // rad, inclinacion axial
  emissive: string;
  emissiveIntensity: number;
  atmosphere?: { color: string; opacity: number; scale: number };
  ring?: {
    inner: number;
    outer: number;
    color: string;
    opacity: number;
    tilt: number;
    textureUrl?: string;
  };
  moons: Moon[];

  // Datos cientificos reales
  facts: {
    diameterKm: number;
    massKg: string; // notacion humana "5.97 × 10²⁴"
    distanceAuFromSun: number;
    orbitalPeriodDays: number;
    rotationPeriodHours: number;
    surfaceGravityG: number;
    meanTempC: number;
    atmosphereSummary: { en: string; es: string };
    moonsCount: number;
    discovery: { en: string; es: string };
  };

  description: { en: string; es: string };
  curiosity: { en: string; es: string };

  // Paleta de tema cuando este planeta esta seleccionado como background
  theme: PlanetTheme;
};

// URL base de las texturas (mirror three.js community)
const TEX = (file: string) =>
  `https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/${file}`;

export const PLANETS: PlanetData[] = [
  {
    id: "mercury",
    name: { en: "Mercury", es: "Mercurio" },
    symbol: "☿",
    textureUrl: TEX("mercurymap.jpg"),
    color: "#9a8a82",
    radius: 0.085,
    orbit: 2.3,
    speed: 0.95,
    tilt: 0.01,
    emissive: "#3a2a22",
    emissiveIntensity: 0.12,
    moons: [],
    facts: {
      diameterKm: 4879,
      massKg: "3.30 × 10²³",
      distanceAuFromSun: 0.39,
      orbitalPeriodDays: 88,
      rotationPeriodHours: 1407.6,
      surfaceGravityG: 0.38,
      meanTempC: 167,
      atmosphereSummary: {
        en: "Practically none (trace Na, He, O)",
        es: "Prácticamente ninguna (trazas Na, He, O)",
      },
      moonsCount: 0,
      discovery: { en: "Known since antiquity", es: "Conocido desde la antigüedad" },
    },
    description: {
      en: "The smallest and innermost planet. Its surface looks like our Moon, covered in craters. A day on Mercury is longer than its year.",
      es: "El planeta más pequeño y cercano al Sol. Su superficie parece la de nuestra Luna, llena de cráteres. Un día en Mercurio dura más que su año.",
    },
    curiosity: {
      en: "The Sun appears 3× larger in Mercury's sky than from Earth.",
      es: "El Sol se ve 3 veces más grande en el cielo de Mercurio que desde la Tierra.",
    },
    theme: {
      primary: "#c9b89e",
      secondary: "#e6d4b8",
      accent: "#f0c060",
      background: "#0d0a06",
      glow: "rgba(240, 192, 96, 0.5)",
    },
  },

  {
    id: "venus",
    name: { en: "Venus", es: "Venus" },
    symbol: "♀",
    textureUrl: TEX("venusmap.jpg"),
    color: "#e6c089",
    radius: 0.16,
    orbit: 3.2,
    speed: 0.7,
    tilt: 0.05,
    emissive: "#7a3f1d",
    emissiveIntensity: 0.22,
    atmosphere: { color: "#ffb070", opacity: 0.4, scale: 1.18 },
    moons: [],
    facts: {
      diameterKm: 12104,
      massKg: "4.87 × 10²⁴",
      distanceAuFromSun: 0.72,
      orbitalPeriodDays: 225,
      rotationPeriodHours: -5832.5, // retrograda
      surfaceGravityG: 0.91,
      meanTempC: 464,
      atmosphereSummary: {
        en: "CO₂ 96%, N₂ 3.5%, sulfuric acid clouds",
        es: "CO₂ 96%, N₂ 3.5%, nubes de ácido sulfúrico",
      },
      moonsCount: 0,
      discovery: { en: "Known since antiquity", es: "Conocido desde la antigüedad" },
    },
    description: {
      en: "The hottest planet — its runaway greenhouse effect makes surface temperatures hotter than Mercury, even though it's farther from the Sun. Rotates backwards.",
      es: "El planeta más caliente — su efecto invernadero descontrolado hace que la superficie sea más cálida que Mercurio, a pesar de estar más lejos del Sol. Rota al revés.",
    },
    curiosity: {
      en: "A Venusian day (243 Earth days) is longer than its year (225 Earth days).",
      es: "Un día en Venus (243 días terrestres) dura más que su año (225 días).",
    },
    theme: {
      primary: "#ffb070",
      secondary: "#ffd49a",
      accent: "#ff8b3d",
      background: "#1a0e04",
      glow: "rgba(255, 139, 61, 0.5)",
    },
  },

  {
    id: "earth",
    name: { en: "Earth", es: "Tierra" },
    symbol: "♁",
    textureUrl: TEX("earthmap1k.jpg"),
    color: "#2d7fe0",
    radius: 0.2,
    orbit: 4.4,
    speed: 0.5,
    tilt: 0.41,
    emissive: "#0a1a3a",
    emissiveIntensity: 0.18,
    atmosphere: { color: "#7ec4ff", opacity: 0.32, scale: 1.15 },
    moons: [
      {
        name: "Moon",
        radiusFactor: 0.27,
        orbitFactor: 2.6,
        speed: 1.8,
        color: "#cccccc",
        realDiameterKm: 3474,
        realDistanceKm: 384400,
      },
    ],
    facts: {
      diameterKm: 12742,
      massKg: "5.97 × 10²⁴",
      distanceAuFromSun: 1.0,
      orbitalPeriodDays: 365.25,
      rotationPeriodHours: 23.93,
      surfaceGravityG: 1.0,
      meanTempC: 15,
      atmosphereSummary: {
        en: "N₂ 78%, O₂ 21%, Ar 0.9%, CO₂ 0.04%",
        es: "N₂ 78%, O₂ 21%, Ar 0.9%, CO₂ 0.04%",
      },
      moonsCount: 1,
      discovery: { en: "Our home", es: "Nuestra casa" },
    },
    description: {
      en: "The only known world with life. Liquid water covers ~71% of its surface. Its atmosphere shields life from UV radiation and stabilizes temperature.",
      es: "El único mundo conocido con vida. El agua líquida cubre ~71% de su superficie. Su atmósfera protege la vida de la radiación UV y estabiliza la temperatura.",
    },
    curiosity: {
      en: "Earth is the densest planet in the Solar System — the iron in our core gives it its magnetic field.",
      es: "La Tierra es el planeta más denso del sistema solar — el hierro de su núcleo le da su campo magnético.",
    },
    theme: {
      primary: "#4fb7de",
      secondary: "#7ec4ff",
      accent: "#5ad26c",
      background: "#040815",
      glow: "rgba(79, 183, 222, 0.55)",
    },
  },

  {
    id: "mars",
    name: { en: "Mars", es: "Marte" },
    symbol: "♂",
    textureUrl: TEX("marsmap1k.jpg"),
    color: "#c75b3c",
    radius: 0.14,
    orbit: 5.6,
    speed: 0.4,
    tilt: 0.44,
    emissive: "#5a1a08",
    emissiveIntensity: 0.22,
    atmosphere: { color: "#ff7a5a", opacity: 0.16, scale: 1.15 },
    moons: [
      {
        name: "Phobos",
        radiusFactor: 0.12,
        orbitFactor: 2.0,
        speed: 3.2,
        color: "#998877",
        realDiameterKm: 22,
        realDistanceKm: 9376,
      },
      {
        name: "Deimos",
        radiusFactor: 0.08,
        orbitFactor: 3.0,
        speed: 1.4,
        color: "#aa9988",
        realDiameterKm: 12,
        realDistanceKm: 23460,
      },
    ],
    facts: {
      diameterKm: 6779,
      massKg: "6.42 × 10²³",
      distanceAuFromSun: 1.52,
      orbitalPeriodDays: 687,
      rotationPeriodHours: 24.62,
      surfaceGravityG: 0.38,
      meanTempC: -63,
      atmosphereSummary: { en: "CO₂ 95%, N₂ 2.8%, Ar 2%", es: "CO₂ 95%, N₂ 2.8%, Ar 2%" },
      moonsCount: 2,
      discovery: { en: "Known since antiquity", es: "Conocido desde la antigüedad" },
    },
    description: {
      en: "The Red Planet. Iron oxide on its surface gives it the red color. Home to Olympus Mons, the largest volcano in the Solar System (~22 km tall).",
      es: "El Planeta Rojo. El óxido de hierro le da su color característico. Alberga el Olympus Mons, el mayor volcán del sistema solar (~22 km de altura).",
    },
    curiosity: {
      en: "Sunsets on Mars are blue, the opposite of Earth.",
      es: "Los atardeceres en Marte son azules, justo lo contrario que en la Tierra.",
    },
    theme: {
      primary: "#e6764e",
      secondary: "#ffaa70",
      accent: "#ffd6a0",
      background: "#180704",
      glow: "rgba(230, 118, 78, 0.55)",
    },
  },

  {
    id: "jupiter",
    name: { en: "Jupiter", es: "Júpiter" },
    symbol: "♃",
    textureUrl: TEX("jupitermap.jpg"),
    color: "#c89d6a",
    radius: 0.5,
    orbit: 7.8,
    speed: 0.22,
    tilt: 0.05,
    emissive: "#5a3a1a",
    emissiveIntensity: 0.18,
    moons: [
      // 4 lunas galileanas
      {
        name: "Io",
        radiusFactor: 0.075,
        orbitFactor: 1.6,
        speed: 2.5,
        color: "#e8d75a",
        realDiameterKm: 3643,
        realDistanceKm: 421700,
      },
      {
        name: "Europa",
        radiusFactor: 0.065,
        orbitFactor: 1.95,
        speed: 1.6,
        color: "#d4c0a8",
        realDiameterKm: 3122,
        realDistanceKm: 671100,
      },
      {
        name: "Ganymede",
        radiusFactor: 0.11,
        orbitFactor: 2.4,
        speed: 0.95,
        color: "#7c6f5f",
        realDiameterKm: 5268,
        realDistanceKm: 1070400,
      },
      {
        name: "Callisto",
        radiusFactor: 0.1,
        orbitFactor: 2.9,
        speed: 0.55,
        color: "#5e524b",
        realDiameterKm: 4821,
        realDistanceKm: 1882700,
      },
    ],
    facts: {
      diameterKm: 139820,
      massKg: "1.90 × 10²⁷",
      distanceAuFromSun: 5.2,
      orbitalPeriodDays: 4333,
      rotationPeriodHours: 9.93,
      surfaceGravityG: 2.53,
      meanTempC: -110,
      atmosphereSummary: { en: "H₂ 90%, He 10%", es: "H₂ 90%, He 10%" },
      moonsCount: 95,
      discovery: { en: "Galilean moons: Galileo, 1610", es: "Lunas galileanas: Galileo, 1610" },
    },
    description: {
      en: "The largest planet — a gas giant 11× wider than Earth. Its Great Red Spot is a storm twice the size of Earth that has lasted at least 350 years.",
      es: "El planeta más grande — un gigante gaseoso 11 veces más ancho que la Tierra. Su Gran Mancha Roja es una tormenta dos veces más grande que la Tierra que lleva al menos 350 años activa.",
    },
    curiosity: {
      en: "Júpiter has 95 known moons. Ganymede is the largest moon in the Solar System — bigger than Mercury.",
      es: "Júpiter tiene 95 lunas conocidas. Ganímedes es la luna más grande del sistema solar — mayor que Mercurio.",
    },
    theme: {
      primary: "#e4b888",
      secondary: "#f5d8a8",
      accent: "#ff8a3c",
      background: "#180e06",
      glow: "rgba(228, 184, 136, 0.5)",
    },
  },

  {
    id: "saturn",
    name: { en: "Saturn", es: "Saturno" },
    symbol: "♄",
    textureUrl: TEX("saturnmap.jpg"),
    color: "#d4b87a",
    radius: 0.42,
    orbit: 9.6,
    speed: 0.16,
    tilt: 0.47,
    emissive: "#5c4517",
    emissiveIntensity: 0.18,
    ring: {
      inner: 0.6,
      outer: 1.15,
      color: "#e8c98a",
      opacity: 0.7,
      tilt: Math.PI / 2.2,
      textureUrl: TEX("saturnringcolor.jpg"),
    },
    moons: [
      {
        name: "Titan",
        radiusFactor: 0.12,
        orbitFactor: 2.5,
        speed: 0.85,
        color: "#d8a76b",
        realDiameterKm: 5149,
        realDistanceKm: 1221870,
      },
      {
        name: "Rhea",
        radiusFactor: 0.065,
        orbitFactor: 3.1,
        speed: 0.55,
        color: "#b5b0a8",
        realDiameterKm: 1527,
        realDistanceKm: 527108,
      },
      {
        name: "Enceladus",
        radiusFactor: 0.045,
        orbitFactor: 2.1,
        speed: 1.4,
        color: "#e8f0f5",
        realDiameterKm: 504,
        realDistanceKm: 238040,
      },
    ],
    facts: {
      diameterKm: 116460,
      massKg: "5.68 × 10²⁶",
      distanceAuFromSun: 9.54,
      orbitalPeriodDays: 10759,
      rotationPeriodHours: 10.7,
      surfaceGravityG: 1.07,
      meanTempC: -140,
      atmosphereSummary: { en: "H₂ 96%, He 3%", es: "H₂ 96%, He 3%" },
      moonsCount: 146,
      discovery: { en: "Rings: Galileo, 1610", es: "Anillos: Galileo, 1610" },
    },
    description: {
      en: "The ringed giant. Its rings are made of ice and rock chunks, only ~10 meters thick on average but spanning 280,000 km wide.",
      es: "El gigante con anillos. Sus anillos son trozos de hielo y roca, con un grosor medio de ~10 metros pero un ancho de 280.000 km.",
    },
    curiosity: {
      en: "Saturn is less dense than water — in theory it would float in a giant bathtub.",
      es: "Saturno es menos denso que el agua — en teoría flotaría en una bañera gigante.",
    },
    theme: {
      primary: "#f5d699",
      secondary: "#ffe9b8",
      accent: "#b388ff",
      background: "#100c08",
      glow: "rgba(245, 214, 153, 0.55)",
    },
  },

  {
    id: "uranus",
    name: { en: "Uranus", es: "Urano" },
    symbol: "⛢",
    textureUrl: TEX("uranusmap.jpg"),
    color: "#7bd8d4",
    radius: 0.3,
    orbit: 11.5,
    speed: 0.11,
    tilt: 1.7,
    emissive: "#1a4a48",
    emissiveIntensity: 0.22,
    atmosphere: { color: "#a8f0ec", opacity: 0.28, scale: 1.13 },
    ring: {
      inner: 0.46,
      outer: 0.62,
      color: "#a8f0ec",
      opacity: 0.35,
      tilt: Math.PI / 2.05,
    },
    moons: [
      {
        name: "Titania",
        radiusFactor: 0.085,
        orbitFactor: 2.3,
        speed: 0.95,
        color: "#a8a8b8",
        realDiameterKm: 1577,
        realDistanceKm: 435910,
      },
      {
        name: "Oberon",
        radiusFactor: 0.08,
        orbitFactor: 2.85,
        speed: 0.65,
        color: "#988878",
        realDiameterKm: 1523,
        realDistanceKm: 583520,
      },
    ],
    facts: {
      diameterKm: 50724,
      massKg: "8.68 × 10²⁵",
      distanceAuFromSun: 19.2,
      orbitalPeriodDays: 30687,
      rotationPeriodHours: -17.24,
      surfaceGravityG: 0.89,
      meanTempC: -195,
      atmosphereSummary: {
        en: "H₂ 83%, He 15%, CH₄ 2%",
        es: "H₂ 83%, He 15%, CH₄ 2%",
      },
      moonsCount: 27,
      discovery: { en: "William Herschel, 1781", es: "William Herschel, 1781" },
    },
    description: {
      en: "An ice giant tilted on its side (97°) — likely from a colossal impact early on. Its rotation axis nearly lies on the orbital plane.",
      es: "Un gigante helado inclinado de lado (97°) — probablemente por un impacto colosal en su pasado. Su eje de rotación está casi en el plano orbital.",
    },
    curiosity: {
      en: "At Uranus, each pole gets 42 years of sunlight followed by 42 years of darkness.",
      es: "En Urano, cada polo recibe 42 años de luz seguidos de 42 años de oscuridad.",
    },
    theme: {
      primary: "#a8f0ec",
      secondary: "#cef7f4",
      accent: "#88e0ff",
      background: "#020a14",
      glow: "rgba(168, 240, 236, 0.55)",
    },
  },

  {
    id: "neptune",
    name: { en: "Neptune", es: "Neptuno" },
    symbol: "♆",
    textureUrl: TEX("neptunemap.jpg"),
    color: "#3a5dd9",
    radius: 0.28,
    orbit: 13.5,
    speed: 0.08,
    tilt: 0.49,
    emissive: "#0a1a5a",
    emissiveIntensity: 0.28,
    atmosphere: { color: "#5a8aff", opacity: 0.32, scale: 1.14 },
    moons: [
      {
        name: "Tritón",
        radiusFactor: 0.1,
        orbitFactor: 2.6,
        speed: -1.1, // retrograda
        color: "#d4d0c8",
        realDiameterKm: 2707,
        realDistanceKm: 354759,
      },
    ],
    facts: {
      diameterKm: 49244,
      massKg: "1.02 × 10²⁶",
      distanceAuFromSun: 30.06,
      orbitalPeriodDays: 60190,
      rotationPeriodHours: 16.11,
      surfaceGravityG: 1.14,
      meanTempC: -201,
      atmosphereSummary: {
        en: "H₂ 80%, He 19%, CH₄ 1.5%",
        es: "H₂ 80%, He 19%, CH₄ 1.5%",
      },
      moonsCount: 14,
      discovery: { en: "Le Verrier / Galle, 1846", es: "Le Verrier / Galle, 1846" },
    },
    description: {
      en: "The windiest planet — supersonic winds reach 2,100 km/h. Discovered through mathematics before being seen, by analyzing perturbations in Uranus's orbit.",
      es: "El planeta más ventoso — vientos supersónicos de hasta 2.100 km/h. Descubierto matemáticamente antes que visualmente, analizando las perturbaciones en la órbita de Urano.",
    },
    curiosity: {
      en: "Neptune's moon Tritón orbits backwards — it's likely a captured Kuiper Belt object.",
      es: "Tritón, la luna de Neptuno, orbita al revés — probablemente es un objeto del cinturón de Kuiper capturado.",
    },
    theme: {
      primary: "#5a8aff",
      secondary: "#8babff",
      accent: "#7c4dff",
      background: "#020618",
      glow: "rgba(90, 138, 255, 0.55)",
    },
  },
];

// Tema por defecto: Mace Windu / nebula violeta
export const DEFAULT_THEME: PlanetTheme = {
  primary: "#b388ff",
  secondary: "#e040fb",
  accent: "#f5c842",
  background: "#000004",
  glow: "rgba(179, 136, 255, 0.6)",
};

// === SOL — datos cientificos reales ===
// El Sol no es un planeta; tiene su propio bloque con campos que no aplican
// (orbita, dia) marcados como 0 o null.
export type BodyId = PlanetId | "sun";

export const SUN: PlanetData = {
  id: "sun" as PlanetId, // hack: extiende el id en runtime
  name: { en: "Sun", es: "Sol" },
  symbol: "☉",
  textureUrl: null, // El Sol se renderiza con material emisivo, no textura
  color: "#ffb14a",
  radius: 0,
  orbit: 0,
  speed: 0,
  tilt: 0,
  emissive: "#ff7a1a",
  emissiveIntensity: 3.0,
  moons: [],
  facts: {
    diameterKm: 1392700,
    massKg: "1.989 × 10³⁰",
    distanceAuFromSun: 0,
    orbitalPeriodDays: 0,
    rotationPeriodHours: 587.28, // ~25 dias en el ecuador
    surfaceGravityG: 27.94,
    meanTempC: 5500, // superficie / fotosfera
    atmosphereSummary: {
      en: "H 73.5%, He 25%, O/C/Fe/Ne traces",
      es: "H 73,5%, He 25%, trazas de O/C/Fe/Ne",
    },
    moonsCount: 0,
    discovery: {
      en: "Center of our Solar System",
      es: "Centro de nuestro sistema solar",
    },
  },
  description: {
    en: "A G2V yellow dwarf star, the gravitational anchor of our Solar System. It contains 99.86% of the system's mass and converts ~600 million tons of hydrogen into helium every second through nuclear fusion in its core.",
    es: "Una estrella enana amarilla tipo G2V, el ancla gravitacional de nuestro sistema solar. Contiene el 99,86% de la masa del sistema y convierte ~600 millones de toneladas de hidrógeno en helio cada segundo mediante fusión nuclear en su núcleo.",
  },
  curiosity: {
    en: "Sunlight takes 8 minutes and 20 seconds to reach Earth. The Sun's core is ~15 million °C — hot enough to fuse hydrogen.",
    es: "La luz del Sol tarda 8 minutos y 20 segundos en llegar a la Tierra. El núcleo del Sol alcanza ~15 millones de °C — suficiente para fusionar hidrógeno.",
  },
  theme: {
    primary: "#ffb14a",
    secondary: "#ffd28a",
    accent: "#ff7a1a",
    background: "#100600",
    glow: "rgba(255, 177, 74, 0.6)",
  },
};

export function getPlanetById(id: PlanetId): PlanetData | undefined {
  return PLANETS.find((p) => p.id === id);
}

export function getBodyById(id: BodyId): PlanetData | undefined {
  if (id === "sun") return SUN;
  return PLANETS.find((p) => p.id === id);
}
