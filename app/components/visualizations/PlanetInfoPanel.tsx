import { motion, AnimatePresence } from "framer-motion";
import type { BodyId, PlanetData } from "../../data/planets";
import { PLANETS, SUN } from "../../data/planets";
import { useI18n } from "../../i18n";

type Props = {
  body: PlanetData | null;
  onClose: () => void;
  onSelectBody: (id: BodyId) => void;
};

// Cuerpos navegables: Sol + planetas en orden de distancia al Sol.
const BODY_ORDER: { id: BodyId; data: PlanetData }[] = [
  { id: "sun", data: SUN },
  ...PLANETS.map((p) => ({ id: p.id as BodyId, data: p })),
];

export function PlanetInfoPanel({ body, onClose, onSelectBody }: Props) {
  const { locale } = useI18n();
  if (!body) return null;

  const isSun = body.id === ("sun" as PlanetData["id"]);
  const idx = BODY_ORDER.findIndex(
    (b) => b.data === body || (isSun && b.id === "sun"),
  );
  const prev = idx > 0 ? BODY_ORDER[idx - 1] : null;
  const next = idx < BODY_ORDER.length - 1 ? BODY_ORDER[idx + 1] : null;

  const t = (s: { en: string; es: string }) => s[locale];
  const f = body.facts;

  // Formato humano del periodo de rotacion
  const rotation = Math.abs(f.rotationPeriodHours);
  const rotationLabel =
    rotation >= 24
      ? `${(rotation / 24).toFixed(1)} d${f.rotationPeriodHours < 0 ? " (retro)" : ""}`
      : `${rotation.toFixed(1)} h${f.rotationPeriodHours < 0 ? " (retro)" : ""}`;

  const orbitLabel =
    f.orbitalPeriodDays === 0
      ? "—"
      : f.orbitalPeriodDays >= 365
        ? `${(f.orbitalPeriodDays / 365.25).toFixed(2)} yr`
        : `${f.orbitalPeriodDays} d`;

  // Lista de hechos: en el Sol omitimos los irrelevantes (orbita)
  type Fact = { label: string; value: string };
  const facts: Fact[] = isSun
    ? [
        { label: locale === "es" ? "Diámetro" : "Diameter", value: `${f.diameterKm.toLocaleString()} km` },
        { label: locale === "es" ? "Masa" : "Mass", value: `${f.massKg} kg` },
        { label: locale === "es" ? "Rotación" : "Rotation", value: rotationLabel },
        { label: locale === "es" ? "Gravedad" : "Gravity", value: `${f.surfaceGravityG} g` },
        { label: locale === "es" ? "Temp. superficie" : "Surface temp", value: `${f.meanTempC.toLocaleString()} °C` },
        { label: locale === "es" ? "Núcleo" : "Core temp", value: "~15.000.000 °C" },
        { label: locale === "es" ? "Tipo espectral" : "Spectral type", value: "G2V" },
        { label: locale === "es" ? "Edad" : "Age", value: "4,6 Gy" },
      ]
    : [
        { label: locale === "es" ? "Diámetro" : "Diameter", value: `${f.diameterKm.toLocaleString()} km` },
        { label: locale === "es" ? "Masa" : "Mass", value: `${f.massKg} kg` },
        { label: locale === "es" ? "Del Sol" : "From Sun", value: `${f.distanceAuFromSun} AU` },
        { label: locale === "es" ? "Año" : "Year", value: orbitLabel },
        { label: locale === "es" ? "Día" : "Day", value: rotationLabel },
        { label: locale === "es" ? "Gravedad" : "Gravity", value: `${f.surfaceGravityG} g` },
        { label: locale === "es" ? "Temp. media" : "Mean temp", value: `${f.meanTempC} °C` },
        { label: locale === "es" ? "Lunas" : "Moons", value: String(f.moonsCount) },
      ];

  return (
    <AnimatePresence>
      <motion.aside
        key={body.id}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 30 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="glass rounded-2xl p-4 relative overflow-hidden"
        style={{
          borderColor: body.theme.primary + "55",
          boxShadow: `0 0 26px -8px ${body.theme.glow}`,
        }}
      >
        {/* Halo del color del cuerpo */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-12 w-48 h-48 rounded-full blur-3xl opacity-35"
          style={{ background: body.theme.primary }}
        />

        {/* Header compacto */}
        <header className="flex items-center justify-between gap-2 mb-3 relative">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="text-3xl font-bold leading-none shrink-0"
              style={{
                color: body.theme.primary,
                textShadow: `0 0 12px ${body.theme.glow}`,
              }}
            >
              {body.symbol}
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-widest text-gray-400">
                {isSun ? "Star" : "Planet"}
              </p>
              <h3
                className="text-xl font-extrabold truncate"
                style={{ color: body.theme.primary }}
              >
                {body.name[locale]}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-gray-400 hover:text-white text-lg leading-none w-7 h-7 flex items-center justify-center rounded-md hover:bg-white/5 shrink-0"
          >
            ✕
          </button>
        </header>

        {/* Stats en grid 2 columnas compacto */}
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs mb-3">
          {facts.map((f) => (
            <div key={f.label} className="min-w-0">
              <dt className="text-[9px] uppercase tracking-widest text-gray-500">
                {f.label}
              </dt>
              <dd className="font-mono text-gray-100 text-sm truncate">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mb-3">
          <p className="text-[9px] uppercase tracking-widest text-gray-500 mb-1">
            {locale === "es" ? "Atmósfera" : "Atmosphere"}
          </p>
          <p className="text-xs text-gray-200">{t(f.atmosphereSummary)}</p>
        </div>

        {/* Descripcion: collapsable visual */}
        <details className="mb-3 group" open>
          <summary className="text-[9px] uppercase tracking-widest text-gray-500 cursor-pointer hover:text-gray-300 list-none flex items-center gap-1 mb-1">
            <span className="group-open:rotate-90 inline-block transition-transform">
              ▸
            </span>
            {locale === "es" ? "Descripción" : "Description"}
          </summary>
          <p className="text-xs text-gray-300 leading-relaxed pl-3">
            {t(body.description)}
          </p>
        </details>

        {body.moons.length > 0 && (
          <details className="mb-3 group">
            <summary className="text-[9px] uppercase tracking-widest text-gray-500 cursor-pointer hover:text-gray-300 list-none flex items-center gap-1 mb-1">
              <span className="group-open:rotate-90 inline-block transition-transform">
                ▸
              </span>
              {locale === "es" ? "Lunas destacadas" : "Featured moons"} (
              {body.moons.length})
            </summary>
            <ul className="text-xs text-gray-200 space-y-0.5 pl-3">
              {body.moons.map((m) => (
                <li key={m.name} className="flex justify-between font-mono">
                  <span>{m.name}</span>
                  <span className="text-gray-500">
                    Ø {m.realDiameterKm.toLocaleString()} km
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}

        <div
          className="rounded-lg p-2.5 mb-3 text-xs"
          style={{
            background: body.theme.primary + "11",
            border: `1px solid ${body.theme.primary}33`,
          }}
        >
          <p
            className="text-[9px] uppercase tracking-widest mb-1"
            style={{ color: body.theme.accent }}
          >
            {locale === "es" ? "¿Sabías que?" : "Did you know?"}
          </p>
          <p className="text-gray-200 italic leading-relaxed">
            {t(body.curiosity)}
          </p>
        </div>

        {/* Navegacion prev/next compacta */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => prev && onSelectBody(prev.id)}
            disabled={!prev}
            className="flex-1 text-xs px-2 py-1.5 rounded-md border border-white/10 hover:border-saber-blue/60 hover:bg-white/5 disabled:opacity-25 disabled:cursor-not-allowed text-left truncate"
          >
            ←{" "}
            <span className="text-gray-400">
              {prev ? prev.data.name[locale] : "—"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => next && onSelectBody(next.id)}
            disabled={!next}
            className="flex-1 text-xs px-2 py-1.5 rounded-md border border-white/10 hover:border-saber-blue/60 hover:bg-white/5 disabled:opacity-25 disabled:cursor-not-allowed text-right truncate"
          >
            <span className="text-gray-400">
              {next ? next.data.name[locale] : "—"}
            </span>{" "}
            →
          </button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
