import type { Config } from "@react-router/dev/config";
import { vercelPreset } from "@vercel/react-router/vite";

export default {
  ssr: true,
  // El preset solo se aplica cuando vercelPreset esta disponible en runtime.
  // En local con `npm run dev/build` no afecta; en deploy a Vercel construye
  // la funcion serverless con el adapter correcto.
  presets: process.env.VERCEL ? [vercelPreset()] : [],
} satisfies Config;
