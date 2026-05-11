import type { Dict } from "./en";

// Diccionario espanol (mismo shape que en.ts)
export const es: Dict = {
  appName: "HELIOS DECK",
  tagline: "Un observatorio en directo de nuestro planeta y su estrella.",

  nav: {
    home: "Inicio",
    earthquakes: "Terremotos",
    solar: "Viento solar",
    iss: "EEI en vivo",
    dashboard: "Panel",
    login: "Acceder",
    register: "Registro",
    logout: "Salir",
    language: "Idioma",
  },

  landing: {
    heroBadge: "EN VIVO · agregador geofisico multifuente",
    heroTitle: "Tierra, sol y orbita",
    heroTitleAccent: "en tiempo real.",
    heroSubtitle:
      "HELIOS DECK agrega datos abiertos de USGS, NOAA, NASA y Open Notify para mostrarte en un solo lugar que esta pasando en la Tierra, en el Sol y en la Estacion Espacial Internacional.",
    ctaExplore: "Explorar el panel",
    ctaEarthquakes: "Terremotos recientes",
    statsTitle: "Que esta pasando ahora mismo",
    statQuakes24h: "Terremotos (24h)",
    statBigQuakes: "Eventos M≥5",
    statSolarWind: "Viento solar",
    statIssAlt: "Altitud EEI",
    sectionsTitle: "Elige una capa de la realidad",
    sectionEarthquakesDesc:
      "Actividad sismica mundial en vivo, sobre un mapa interactivo con filtros.",
    sectionSolarDesc:
      "Velocidad, densidad e indice Kp del viento solar, directo desde NOAA SWPC.",
    sectionIssDesc:
      "Las coordenadas de la Estacion Espacial Internacional cada pocos segundos.",
    sectionDashboardDesc:
      "Tu sala de control personal: todos los datos, una pantalla. Requiere login.",
    footerNote:
      "Hecho para UDIT Front-End I (2026). Solo datos publicos y abiertos.",
  },

  facts: {
    earthquakesTitle: "Sabias que?",
    earthquakesBody:
      "El USGS registra mas de 500.000 terremotos detectables cada ano, pero solo unos 100.000 son lo bastante grandes como para ser sentidos por el ser humano.",
    solarTitle: "Sabias que?",
    solarBody:
      "El viento solar viaja entre 300 y 800 km/s. En su pico, las particulas del Sol pueden llegar a la Tierra en menos de dos dias.",
    issTitle: "Sabias que?",
    issBody:
      "La EEI orbita la Tierra cada 90 minutos a unos 28.000 km/h, asi que los astronautas viven 16 amaneceres y 16 atardeceres al dia.",
    donkiTitle: "Sabias que?",
    donkiBody:
      "Una sola eyeccion de masa coronal (CME) puede transportar miles de millones de toneladas de plasma al espacio a mas de 3 millones de km/h.",
  },

  auth: {
    loginTitle: "Iniciar sesion",
    registerTitle: "Crea tu cuenta",
    email: "Correo",
    password: "Contrasena",
    name: "Nombre",
    submitLogin: "Entrar",
    submitRegister: "Crear cuenta",
    switchToRegister: "Aun no tienes cuenta?",
    switchToLogin: "Ya tienes cuenta?",
    demoHint: "Demo: demo@helios.deck / demo123",
    errInvalid: "Correo o contrasena incorrectos.",
    errExists: "Ya existe una cuenta con ese correo.",
    errRequired: "Todos los campos son obligatorios.",
    loggedInAs: "Sesion iniciada como",
    welcomeBack: "Bienvenido de nuevo",
  },

  dashboard: {
    title: "Sala de control",
    subtitle: "Todas tus senales en un solo sitio.",
    refreshNow: "Actualizar",
    latestQuakes: "Ultimos terremotos",
    solarWindNow: "Viento solar ahora",
    issNow: "EEI ahora",
    donkiNow: "Eventos solares (7 dias)",
    seeMore: "Ver mas",
  },

  common: {
    loading: "Cargando...",
    error: "No se pudieron cargar los datos.",
    retry: "Reintentar",
    magnitude: "Magnitud",
    depth: "Profundidad",
    place: "Lugar",
    time: "Hora",
    speed: "Velocidad",
    density: "Densidad",
    kpIndex: "Indice Kp",
    latitude: "Latitud",
    longitude: "Longitud",
    altitude: "Altitud",
    source: "Fuente",
    type: "Tipo",
    backHome: "Volver al inicio",
    filter: "Filtro",
    minMagnitude: "Magnitud minima",
    last24h: "Ultimas 24h",
    last7d: "Ultimos 7 dias",
    last30d: "Ultimos 30 dias",
  },
};
