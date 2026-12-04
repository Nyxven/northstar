import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * First line of defence only: bounces visitors without a valid session
 * cookie away from the app, and signed-in visitors away from the login
 * screens. Every page, action and API route still re-checks the user
 * against the database (see lib/auth/guard.ts).
 */

const AUTH_PAGES = ["/login", "/signup", "/forgot-password", "/reset-password"];
const PUBLIC_PAGES = ["/", "/offline"];

async function hasValidSession(request: NextRequest) {
  const token = request.cookies.get("northstar_session")?.value;
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = await hasValidSession(request);
  const isAuthPage = AUTH_PAGES.some((p) => pathname === p);

  if (isAuthPage) {
    if (signedIn && pathname === "/login" && request.nextUrl.searchParams.has("expired")) {
      const response = NextResponse.next();
      response.cookies.set("northstar_session", "", { path: "/", maxAge: 0 });
      return response;
    }
    return signedIn && pathname !== "/reset-password"
      ? NextResponse.redirect(new URL("/dashboard", request.url))
      : NextResponse.next();
  }
  if (PUBLIC_PAGES.includes(pathname)) return NextResponse.next();
  if (!signedIn) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: [
    /* Everything except API routes (they authenticate themselves), Next internals and static files. */
    "/((?!api/|_next/|icons/|sw\\.js|manifest\\.webmanifest|icon|apple-icon|favicon|.*\\.(?:svg|png|jpg|jpeg|webp|ico|txt)$).*)",
  ],
};
