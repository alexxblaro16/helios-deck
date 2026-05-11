import type { Dict } from "./en";

// Diccionario español (mismo shape que en.ts)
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
    heroBadge: "EN VIVO · agregador geofísico multifuente",
    heroTitle: "Tierra, sol y órbita",
    heroTitleAccent: "en tiempo real.",
    heroSubtitle:
      "HELIOS DECK agrega datos abiertos de USGS, NOAA, NASA y Open Notify para mostrarte en un solo lugar qué está pasando en la Tierra, en el Sol y en la Estación Espacial Internacional.",
    ctaExplore: "Explorar el panel",
    ctaEarthquakes: "Terremotos recientes",
    statsTitle: "Qué está pasando ahora mismo",
    statQuakes24h: "Terremotos (24h)",
    statBigQuakes: "Eventos M≥5",
    statSolarWind: "Viento solar",
    statIssAlt: "Altitud EEI",
    sectionsTitle: "Elige una capa de la realidad",
    sectionEarthquakesDesc:
      "Actividad sísmica mundial en vivo, sobre un mapa interactivo con filtros.",
    sectionSolarDesc:
      "Velocidad, densidad e índice Kp del viento solar, directo desde NOAA SWPC.",
    sectionIssDesc:
      "Las coordenadas de la Estación Espacial Internacional cada pocos segundos.",
    sectionDashboardDesc:
      "Tu sala de control personal: todos los datos, una pantalla. Requiere login.",
    footerNote:
      "Hecho para UDIT Front-End I (2026). Solo datos públicos y abiertos.",
  },

  facts: {
    earthquakesTitle: "¿Sabías que?",
    earthquakesBody:
      "El USGS registra más de 500.000 terremotos detectables cada año, pero solo unos 100.000 son lo bastante grandes como para ser sentidos por el ser humano.",
    solarTitle: "¿Sabías que?",
    solarBody:
      "El viento solar viaja entre 300 y 800 km/s. En su pico, las partículas del Sol pueden llegar a la Tierra en menos de dos días.",
    issTitle: "¿Sabías que?",
    issBody:
      "La EEI orbita la Tierra cada 90 minutos a unos 28.000 km/h, así que los astronautas viven 16 amaneceres y 16 atardeceres al día.",
    donkiTitle: "¿Sabías que?",
    donkiBody:
      "Una sola eyección de masa coronal (CME) puede transportar miles de millones de toneladas de plasma al espacio a más de 3 millones de km/h.",
  },

  auth: {
    loginTitle: "Iniciar sesión",
    registerTitle: "Crea tu cuenta",
    email: "Correo",
    password: "Contraseña",
    name: "Nombre",
    submitLogin: "Entrar",
    submitRegister: "Crear cuenta",
    switchToRegister: "¿Aún no tienes cuenta?",
    switchToLogin: "¿Ya tienes cuenta?",
    demoHint: "Demo: demo@helios.deck / demo123",
    errInvalid: "Correo o contraseña incorrectos.",
    errExists: "Ya existe una cuenta con ese correo.",
    errRequired: "Todos los campos son obligatorios.",
    loggedInAs: "Sesión iniciada como",
    welcomeBack: "Bienvenido de nuevo",
  },

  dashboard: {
    title: "Sala de control",
    subtitle: "Todas tus señales en un solo sitio.",
    refreshNow: "Actualizar",
    latestQuakes: "Últimos terremotos",
    solarWindNow: "Viento solar ahora",
    issNow: "EEI ahora",
    donkiNow: "Eventos solares (7 días)",
    seeMore: "Ver más",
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
    kpIndex: "Índice Kp",
    latitude: "Latitud",
    longitude: "Longitud",
    altitude: "Altitud",
    source: "Fuente",
    type: "Tipo",
    backHome: "Volver al inicio",
    filter: "Filtro",
    minMagnitude: "Magnitud mínima",
    last24h: "Últimas 24h",
    last7d: "Últimos 7 días",
    last30d: "Últimos 30 días",
  },
};
