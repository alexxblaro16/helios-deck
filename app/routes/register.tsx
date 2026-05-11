import { Link, redirect, useNavigation } from "react-router";
import type { Route } from "./+types/register";
import { useI18n, resolveLocale } from "../i18n";
import { createUserSession, getUser, userStore } from "../lib/session.server";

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
  const name = String(form.get("name") ?? "").trim();

  if (!email || !password || !name) {
    return { error: "required" as const };
  }
  try {
    const user = userStore.create({ email, password, name });
    return createUserSession(user.id, `/${locale}/dashboard`);
  } catch {
    return { error: "exists" as const };
  }
}

export default function Register({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  const { t } = useI18n();
  const nav = useNavigation();
  const submitting = nav.state === "submitting";
  const err = actionData?.error
    ? actionData.error === "exists"
      ? t.auth.errExists
      : t.auth.errRequired
    : null;

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <div className="glass rounded-2xl p-7">
        <h1 className="text-2xl font-bold text-glow-violet">
          {t.auth.registerTitle}
        </h1>

        <form method="post" className="mt-6 space-y-4">
          <Field name="name" type="text" label={t.auth.name} required />
          <Field
            name="email"
            type="email"
            label={t.auth.email}
            autoComplete="email"
            required
          />
          <Field
            name="password"
            type="password"
            label={t.auth.password}
            autoComplete="new-password"
            required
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
            {submitting ? t.common.loading : t.auth.submitRegister}
          </button>
        </form>

        <p className="text-sm text-gray-400 mt-5 text-center">
          {t.auth.switchToLogin}{" "}
          <Link
            to={`/${loaderData.locale}/login`}
            className="text-saber-blue hover:underline"
          >
            {t.auth.submitLogin}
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
