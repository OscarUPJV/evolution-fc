import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { PublicUser, SessionUser, UserRole } from "@/lib/auth-types";
import { getSupabaseServerClient } from "@/lib/supabase-server";

type AppUserRow = {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
};


type SessionTokenPayload = {
  sub: string;
  email: string;
  role: UserRole;
  exp: number;
};

const SESSION_COOKIE_NAME = "evolution_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret === "replace-with-a-long-random-secret") {
    throw new Error("AUTH_SECRET est obligatoire pour gerer les comptes.");
  }

  return secret;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function validateEmail(email: string) {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !normalizedEmail.includes("@")) {
    throw new Error("Adresse e-mail invalide.");
  }

  return normalizedEmail;
}

function validatePassword(password: string) {
  const normalizedPassword = password.trim();

  if (normalizedPassword.length < 8) {
    throw new Error("Le mot de passe doit contenir au moins 8 caracteres.");
  }

  return normalizedPassword;
}

function encodeBase64Url(value: string) {
  return Buffer.from(value).toString("base64url");
}

function decodeBase64Url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signSessionPayload(payload: string) {
  return createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
}

function serializeSession(user: SessionUser) {
  const payload: SessionTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS
  };

  const encodedPayload = encodeBase64Url(JSON.stringify(payload));
  const signature = signSessionPayload(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

function parseSession(token: string): SessionUser | null {
  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = signSessionPayload(encodedPayload);

  if (signature.length !== expectedSignature.length) {
    return null;
  }

  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return null;
  }

  try {
    const payload = JSON.parse(decodeBase64Url(encodedPayload)) as SessionTokenPayload;

    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    if (payload.role !== "admin" && payload.role !== "user") {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role
    };
  } catch {
    return null;
  }
}

export function createPasswordHash(password: string) {
  const normalizedPassword = validatePassword(password);
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(normalizedPassword, salt, 64).toString("hex");

  return `${salt}:${derivedKey}`;
}

function verifyPassword(password: string, storedHash: string) {
  const [salt, storedDerivedKey] = storedHash.split(":");

  if (!salt || !storedDerivedKey) {
    return false;
  }

  const derivedKey = scryptSync(password, salt, 64).toString("hex");

  if (derivedKey.length !== storedDerivedKey.length) {
    return false;
  }

  return timingSafeEqual(Buffer.from(derivedKey), Buffer.from(storedDerivedKey));
}

function mapPublicUser(user: Pick<AppUserRow, "id" | "email" | "role" | "created_at">): PublicUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.created_at
  };
}

export async function countUsers() {
  const supabase = getSupabaseServerClient();
  const { count, error } = await supabase.from("app_users").select("id", { count: "exact", head: true });

  if (error) {
    throw error;
  }

  return count ?? 0;
}

export async function authenticateUser(email: string, password: string): Promise<SessionUser | null> {
  const normalizedEmail = validateEmail(email);
  const normalizedPassword = validatePassword(password);
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("app_users")
    .select("id, email, password_hash, role, created_at")
    .eq("email", normalizedEmail)
    .maybeSingle<AppUserRow>();

  if (error) {
    throw error;
  }

  if (!data || !verifyPassword(normalizedPassword, data.password_hash)) {
    return null;
  }

  return {
    id: data.id,
    email: data.email,
    role: data.role
  };
}

export async function createUserAccount(input: {
  email: string;
  password: string;
  role: UserRole;
}) {
  const email = validateEmail(input.email);
  const passwordHash = createPasswordHash(input.password);
  const role = input.role === "admin" ? "admin" : "user";
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("app_users")
    .insert({
      email,
      password_hash: passwordHash,
      role
    })
    .select("id, email, role, created_at")
    .single<Pick<AppUserRow, "id" | "email" | "role" | "created_at">>();

  if (error) {
    throw error;
  }

  return mapPublicUser(data);
}

export async function listUsers() {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("app_users")
    .select("id, email, role, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map((user) =>
    mapPublicUser(user as Pick<AppUserRow, "id" | "email" | "role" | "created_at">)
  );
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return parseSession(token);
}

export async function requireSessionUser() {
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    redirect("/login");
  }

  return sessionUser;
}

export async function requireAdminUser() {
  const sessionUser = await requireSessionUser();

  if (sessionUser.role !== "admin") {
    redirect("/global");
  }

  return sessionUser;
}

type CookieWritableResponse = {
  cookies: {
    set: (name: string, value: string, options: Record<string, unknown>) => void;
  };
};

export function applySessionCookie(response: CookieWritableResponse, user: SessionUser) {
  response.cookies.set(SESSION_COOKIE_NAME, serializeSession(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS
  });
}

export function clearSessionCookie(response: CookieWritableResponse) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });
}
