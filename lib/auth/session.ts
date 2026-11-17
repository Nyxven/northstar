import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

export const SESSION_COOKIE = "northstar_session";
const MAX_AGE = 60 * 60 * 24 * 30;

export type SessionClaims = { uid: string; stamp: string };

function secret() {
  return new TextEncoder().encode(env().SESSION_SECRET);
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function createSession(claims: SessionClaims) {
  const token = await new SignJWT({ uid: claims.uid, stamp: claims.stamp })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(MAX_AGE));
}

export async function clearSession() {
  (await cookies()).set(SESSION_COOKIE, "", cookieOptions(0));
}

export async function verifySessionToken(token: string | undefined): Promise<SessionClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (typeof payload.uid !== "string" || typeof payload.stamp !== "string") return null;
    return { uid: payload.uid, stamp: payload.stamp };
  } catch {
    return null;
  }
}

export async function readSession(): Promise<SessionClaims | null> {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}
