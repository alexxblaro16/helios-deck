// Diccionario ingles
export const en = {
  // Marca
  appName: "HELIOS DECK",
  tagline: "A live observatory of our planet and its star.",

  // Navegacion
  nav: {
    home: "Home",
    earthquakes: "Earthquakes",
    solar: "Solar Wind",
    iss: "ISS Live",
    dashboard: "Dashboard",
    login: "Sign in",
    register: "Sign up",
    logout: "Sign out",
    language: "Language",
  },

  // Landing
  landing: {
    heroBadge: "LIVE · multi-source geophysical aggregator",
    heroTitle: "Earth, sun and orbit",
    heroTitleAccent: "in real time.",
    heroSubtitle:
      "HELIOS DECK aggregates open data from USGS, NOAA, NASA and Open Notify to show in one place what is happening on Earth, in the Sun and on the International Space Station.",
    ctaExplore: "Explore the dashboard",
    ctaEarthquakes: "Recent earthquakes",
    statsTitle: "What is happening right now",
    statQuakes24h: "Earthquakes (24h)",
    statBigQuakes: "M≥5 events",
    statSolarWind: "Solar wind",
    statIssAlt: "ISS altitude",
    sectionsTitle: "Pick a layer of reality",
    sectionEarthquakesDesc:
      "Live seismic activity worldwide, plotted on an interactive map with filters.",
    sectionSolarDesc:
      "Solar wind speed, density and Kp index, sourced directly from NOAA SWPC.",
    sectionIssDesc:
      "The International Space Station's coordinates updated every few seconds.",
    sectionDashboardDesc:
      "Your personal mission control: all data, one screen. Login required.",
    footerNote:
      "Built for UDIT Front-End I (2026). Aggregates only public, open data.",
  },

  // Datos curiosos
  facts: {
    earthquakesTitle: "Did you know?",
    earthquakesBody:
      "USGS records over 500,000 detectable earthquakes every year, but only about 100,000 are large enough to be felt by humans.",
    solarTitle: "Did you know?",
    solarBody:
      "The solar wind travels between 300 and 800 km/s. At peak speed, particles from the Sun can reach Earth in under two days.",
    issTitle: "Did you know?",
    issBody:
      "The ISS orbits Earth every 90 minutes at roughly 28,000 km/h, so astronauts experience 16 sunrises and 16 sunsets every day.",
    donkiTitle: "Did you know?",
    donkiBody:
      "A single coronal mass ejection (CME) can carry billions of tons of plasma into space at over 3 million km/h.",
  },

  // Auth
  auth: {
    loginTitle: "Sign in",
    registerTitle: "Create your account",
    email: "Email",
    password: "Password",
    name: "Name",
    submitLogin: "Sign in",
    submitRegister: "Create account",
    switchToRegister: "No account yet?",
    switchToLogin: "Already have an account?",
    demoHint: "Demo: demo@helios.deck / demo123",
    errInvalid: "Invalid email or password.",
    errExists: "An account with that email already exists.",
    errRequired: "All fields are required.",
    loggedInAs: "Signed in as",
    welcomeBack: "Welcome back",
  },

  // Dashboard
  dashboard: {
    title: "Mission control",
    subtitle: "All your signals in one place.",
    refreshNow: "Refresh now",
    latestQuakes: "Latest earthquakes",
    solarWindNow: "Solar wind right now",
    issNow: "ISS right now",
    donkiNow: "Solar events (last 7 days)",
    seeMore: "See more",
  },

  // Comun
  common: {
    loading: "Loading...",
    error: "Could not load data.",
    retry: "Retry",
    magnitude: "Magnitude",
    depth: "Depth",
    place: "Place",
    time: "Time",
    speed: "Speed",
    density: "Density",
    kpIndex: "Kp index",
    latitude: "Latitude",
    longitude: "Longitude",
    altitude: "Altitude",
    source: "Source",
    type: "Type",
    backHome: "Back to home",
    filter: "Filter",
    minMagnitude: "Minimum magnitude",
    last24h: "Last 24h",
    last7d: "Last 7 days",
    last30d: "Last 30 days",
  },
};

export type Dict = typeof en;
