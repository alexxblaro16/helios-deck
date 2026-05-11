import { motion } from "framer-motion";
import type { SolarFlare, CME } from "../../services/nasa.server";

type Props = {
  flares: SolarFlare[];
  cmes: CME[];
};

function classColor(c: string) {
  const letter = c?.[0]?.toUpperCase();
  if (letter === "X") return "#ef4444";
  if (letter === "M") return "#fb923c";
  if (letter === "C") return "#fbbf24";
  return "#22d3ee";
}

export function DonkiTimeline({ flares, cmes }: Props) {
  type Item =
    | { kind: "flare"; date: string; flare: SolarFlare }
    | { kind: "cme"; date: string; cme: CME };

  const items: Item[] = [
    ...flares.map((f) => ({
      kind: "flare" as const,
      date: f.peakTime,
      flare: f,
    })),
    ...cmes.map((c) => ({ kind: "cme" as const, date: c.startTime, cme: c })),
  ]
    .filter((i) => !!i.date)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 20);

  if (items.length === 0) {
    return (
      <p className="text-sm text-gray-400">
        No solar events reported in the selected window.
      </p>
    );
  }

  return (
    <ol className="relative border-l-2 border-saber-purple/30 pl-6 space-y-4">
      {items.map((item, idx) => (
        <motion.li
          key={
            item.kind === "flare" ? item.flare.id : item.cme.id
          }
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: idx * 0.04 }}
          className="relative"
        >
          <span
            className="absolute -left-[34px] top-1.5 inline-block w-3 h-3 rounded-full border-2 border-space-950"
            style={{
              background:
                item.kind === "flare"
                  ? classColor(item.flare.classType)
                  : "#a855f7",
              boxShadow: `0 0 10px ${
                item.kind === "flare"
                  ? classColor(item.flare.classType)
                  : "#a855f7"
              }aa`,
            }}
          />
          {item.kind === "flare" ? (
            <>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-mono">
                {new Date(item.flare.peakTime).toLocaleString()}
              </p>
              <p className="text-base">
                <span
                  className="font-bold font-mono"
                  style={{ color: classColor(item.flare.classType) }}
                >
                  Solar flare {item.flare.classType}
                </span>{" "}
                {item.flare.sourceLocation && (
                  <span className="text-gray-300">
                    @ {item.flare.sourceLocation}
                  </span>
                )}
              </p>
            </>
          ) : (
            <>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-mono">
                {new Date(item.cme.startTime).toLocaleString()}
              </p>
              <p className="text-base">
                <span className="text-saber-purple/80 font-semibold">
                  Coronal mass ejection
                </span>{" "}
                {item.cme.speed && (
                  <span className="text-gray-300">
                    · {Math.round(item.cme.speed)} km/s
                  </span>
                )}
                {item.cme.type && (
                  <span className="text-gray-400"> · {item.cme.type}</span>
                )}
              </p>
            </>
          )}
        </motion.li>
      ))}
    </ol>
  );
}
