import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivateRoute =
    pathname.startsWith("/espace-avocat") || pathname.startsWith("/espace-client");

  const config = getSupabasePublicConfig();
  if (!config) {
    if (isPrivateRoute) {
      const loginUrl = new URL("/connexion", request.url);
      loginUrl.searchParams.set("erreur", "supabase_non_configure");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isPrivateRoute && !user) {
    const loginUrl = new URL("/connexion", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/espace-avocat/:path*",
    "/espace-client/:path*",
    "/connexion",
    "/activation/:path*",
    "/mot-de-passe-oublie",
    "/reinitialiser-mot-de-passe",
  ],
};
