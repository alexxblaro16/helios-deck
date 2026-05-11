import { useI18n } from "../../i18n";

export function Footer() {
  const { t } = useI18n();
  const sources = [
    { name: "USGS Earthquake", url: "https://earthquake.usgs.gov/" },
    { name: "NOAA SWPC", url: "https://www.swpc.noaa.gov/" },
    { name: "NASA DONKI", url: "https://ccmc.gsfc.nasa.gov/tools/DONKI/" },
    { name: "Where the ISS at?", url: "https://wheretheiss.at/" },
  ];
  return (
    <footer className="relative z-10 border-t border-white/5 bg-space-950/60 backdrop-blur-md mt-16">
      <div className="container mx-auto px-4 py-8 grid gap-6 md:grid-cols-2">
        <div>
          <p className="font-bold text-glow-cyan">{t.appName}</p>
          <p className="text-sm text-gray-400 mt-1">{t.landing.footerNote}</p>
        </div>
        <div className="md:text-right">
          <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">
            {t.common.source}
          </p>
          <div className="flex flex-wrap md:justify-end gap-3 text-sm">
            {sources.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="text-gray-300 hover:text-saber-blue transition-colors"
              >
                {s.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
