import { NextResponse, type NextRequest } from "next/server";
import { hasDemoSession } from "./src/server/demo-auth";
import { PRESENTATION_ROUTES } from "@profitia/srm-xray/full-report-operations";

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/api/health" || path === "/api/auth/login" || path === "/api/auth/logout") return NextResponse.next();
  // These pages contain a neutral shell/sign-in UI only. Their client session
  // state is not data authority: every admitted API still verifies its own
  // backend authority. The pilot may accept one bounded public report before Search.
  if (["/", "/login"].includes(path) && process.env.PROFITIA_AUTH_PROVIDER === "clerk") {
    return NextResponse.next({ headers: { "Cache-Control": "private, no-store", "Vary": "Cookie, Authorization" } });
  }
  // These accepted entries own their complete backend identity/permission/audit
  // boundary. Other legacy entrances are still closed in explicit Clerk mode.
  // Presentation admission delegates only the closed contract path/method pairs
  // to their peer verifier and current HUMAN/E1 boundary; it grants no access.
  if (process.env.PROFITIA_AUTH_PROVIDER === "clerk" &&
    Object.values(PRESENTATION_ROUTES).some(route => route.path === path && route.method === request.method)) {
    return NextResponse.next({ headers: { "Cache-Control": "private, no-store", "Vary": "Cookie, Authorization" } });
  }
  // These two Development routes own their existing readiness and signed HUMAN checks.
  if (process.env.TARGET_ENVIRONMENT === "development"
    && process.env.PROFITIA_AUTH_PROVIDER === "clerk"
    && process.env.PROFITIA_ORGANISATION_BOOTSTRAP_ENABLED === "true"
    && ((path === "/api/organisation-onboarding/ready" && request.method === "GET")
      || (path === "/api/organisation-onboarding/company" && request.method === "POST"))) {
    return NextResponse.next({ headers: { "Cache-Control": "private, no-store", "Vary": "Cookie, Authorization" } });
  }
  // The opted-in assistant reader owns bearer verification and current E1.
  // Delegate this exact stored GET only; no demo cookie or adjacent API is admitted.
  if (path === "/api/xray/assistant-context" && request.method === "GET"
    && process.env.PROFITIA_AUTH_PROVIDER === "clerk"
    && process.env.PROFITIA_ASSISTANT_CONTEXT_PEER_READ_VERSION === "srm-assistant-context-peer-development-v1") {
    return NextResponse.next({ headers: { "Cache-Control": "private, no-store", "Vary": "Cookie, Authorization" } });
  }
  if (["/api/xray/admission", "/api/xray/report-data", "/api/xray/financial-excel", "/api/xray/financial-summary", "/api/xray/requests",
    "/api/xray/search", "/api/xray/lookup", "/api/xray/jdg", "/api/xray/jdg/kys",
    "/api/xray/kys", "/api/xray/kys/pesel", "/api/xray/kys/pdf", "/api/xray/kys/krs", "/api/xray/web-identity", "/api/supplier-locations",
    "/api/xray/krs/status", "/api/xray/krs/search", "/api/xray/krs/verify", "/api/xray/krs/lookup"].includes(path) && process.env.PROFITIA_AUTH_PROVIDER === "clerk") {
    return NextResponse.next({ headers: { "Cache-Control": "private, no-store", "Vary": "Cookie, Authorization" } });
  }
  const authenticated = await hasDemoSession(request);
  if (path === "/login") return authenticated
    ? NextResponse.redirect(new URL("/", request.url))
    : NextResponse.next({ headers: { "Cache-Control": "no-store" } });
  if (authenticated) return NextResponse.next({ headers: { "Cache-Control": "no-store" } });
  if (path.startsWith("/api/")) return NextResponse.json({ error: "Wymagane logowanie." }, {
    status: 401, headers: { "Cache-Control": "no-store" },
  });
  return NextResponse.redirect(new URL("/login", request.url), { headers: { "Cache-Control": "no-store" } });
}

export const config = { matcher: ["/((?!_next/|favicon.ico|porr-demo/|.*\\..*).*)"] };
