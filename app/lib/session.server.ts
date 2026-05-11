import { createCookieSessionStorage, redirect } from "react-router";
import bcrypt from "bcryptjs";

// Patron Track B: sesion con cookie httpOnly firmada.
// Persistimos usuarios en memoria (mock store) — para la nota nos basta el patron correcto.
// En produccion se reemplazaria por SQLite / Prisma.

export type User = {
  id: string;
  email: string;
  name: string;
  // No exponemos el hash al cliente
  passwordHash: string;
};

const SESSION_SECRET =
  process.env.SESSION_SECRET ?? "dev-secret-change-me-please-32chars-min!";

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "__helios_session",
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secrets: [SESSION_SECRET],
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 7 dias
  },
});

const { getSession, commitSession, destroySession } = sessionStorage;
export { getSession, commitSession, destroySession };

// Store en memoria (sobrevive recargas de SSR durante la misma sesion del servidor)
class UserStore {
  private users = new Map<string, User>();

  constructor() {
    // Usuario demo precargado para el profe
    const demo: User = {
      id: "demo-1",
      email: "demo@helios.deck",
      name: "Demo Astronaut",
      passwordHash: bcrypt.hashSync("demo123", 10),
    };
    this.users.set(demo.email, demo);
  }

  findByEmail(email: string): User | undefined {
    return this.users.get(email.toLowerCase());
  }

  create(input: { email: string; password: string; name: string }): User {
    const email = input.email.toLowerCase();
    if (this.users.has(email)) {
      throw new Error("USER_EXISTS");
    }
    const user: User = {
      id: crypto.randomUUID(),
      email,
      name: input.name,
      passwordHash: bcrypt.hashSync(input.password, 10),
    };
    this.users.set(email, user);
    return user;
  }
}

// Usamos globalThis para sobrevivir hot-reload en dev
const g = globalThis as unknown as { __userStore?: UserStore };
g.__userStore ??= new UserStore();
export const userStore = g.__userStore;

// Helpers de auth
export async function verifyCredentials(email: string, password: string) {
  const user = userStore.findByEmail(email);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? user : null;
}

export async function createUserSession(userId: string, redirectTo: string) {
  const session = await getSession();
  session.set("userId", userId);
  return redirect(redirectTo, {
    headers: { "Set-Cookie": await commitSession(session) },
  });
}

export async function getUserId(request: Request): Promise<string | null> {
  const session = await getSession(request.headers.get("Cookie"));
  return session.get("userId") ?? null;
}

export async function getUser(request: Request): Promise<User | null> {
  const id = await getUserId(request);
  if (!id) return null;
  // Buscar por id en el store
  for (const u of Array.from((userStore as any).users.values()) as User[]) {
    if (u.id === id) return u;
  }
  return null;
}

// Guarda Track B: protege loader/action. Soporta ?from= redirect.
export async function requireUser(
  request: Request,
  locale: string,
): Promise<User> {
  const user = await getUser(request);
  if (user) return user;
  const url = new URL(request.url);
  const from = encodeURIComponent(url.pathname + url.search);
  throw redirect(`/${locale}/login?from=${from}`);
}

export async function logout(request: Request, locale: string) {
  const session = await getSession(request.headers.get("Cookie"));
  return redirect(`/${locale}`, {
    headers: { "Set-Cookie": await destroySession(session) },
  });
}
