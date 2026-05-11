import { Link, redirect, useNavigation } from "react-router";
import type { Route } from "./+types/login";
import { useI18n, resolveLocale } from "../i18n";
import {
  createUserSession,
  getUser,
  verifyCredentials,
} from "../lib/session.server";

export async function loader({ request, params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.locale);
  const user = await getUser(request);
  if (user) throw redirect(`/${locale}/dashboard`);
  return { locale };
}

export async function action({ request, params }: Route.ActionArgs) {
  const locale = resolveLocale(params.locale);
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const from = String(form.get("from") ?? `/${locale}/dashboard`);

  if (!email || !password) {
    return { error: "required" as const };
  }
  const user = await verifyCredentials(email, password);
  if (!user) {
    return { error: "invalid" as const };
  }
  return createUserSession(user.id, from);
}

export default function Login({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  const { t } = useI18n();
  const nav = useNavigation();
  const submitting = nav.state === "submitting";
  // El from de query lo leemos client-side
  const from =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("from") ??
        `/${loaderData.locale}/dashboard`
      : `/${loaderData.locale}/dashboard`;

  const err = actionData?.error
    ? actionData.error === "invalid"
      ? t.auth.errInvalid
      : t.auth.errRequired
    : null;

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <div className="glass rounded-2xl p-7">
        <h1 className="text-2xl font-bold text-glow-cyan">
          {t.auth.loginTitle}
        </h1>
        <p className="text-xs text-gray-400 mt-1 font-mono">
          {t.auth.demoHint}
        </p>

        <form method="post" className="mt-6 space-y-4">
          <input type="hidden" name="from" value={from} />
          <Field
            name="email"
            type="email"
            label={t.auth.email}
            autoComplete="email"
            required
            defaultValue="demo@helios.deck"
          />
          <Field
            name="password"
            type="password"
            label={t.auth.password}
            autoComplete="current-password"
            required
            defaultValue="demo123"
          />
          {err && (
            <p className="text-saber-red text-sm" role="alert">
              {err}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="btn-neon w-full justify-center disabled:opacity-60"
          >
            {submitting ? t.common.loading : t.auth.submitLogin}
          </button>
        </form>

        <p className="text-sm text-gray-400 mt-5 text-center">
          {t.auth.switchToRegister}{" "}
          <Link
            to={`/${loaderData.locale}/register`}
            className="text-saber-blue hover:underline"
          >
            {t.auth.submitRegister}
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field(
  props: React.InputHTMLAttributes<HTMLInputElement> & { label: string },
) {
  const { label, ...rest } = props;
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-widest text-gray-400 mb-1">
        {label}
      </span>
      <input
        {...rest}
        className="w-full rounded-lg bg-space-900/80 border border-white/10 px-3 py-2 outline-none focus:border-saber-blue/70 focus:ring-2 focus:ring-saber-blue/20 transition-colors"
      />
    </label>
  );
}
