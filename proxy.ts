import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin + dashboard routes: validate hsn-admin-session JWT with Supabase
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
    const adminSession = request.cookies.get("hsn-admin-session");
    if (!adminSession) {
      return NextResponse.redirect(new URL(`/auth?next=${pathname}`, request.url));
    }

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );
    const { data: { user } } = await supabase.auth.getUser(adminSession.value);
    if (!user) {
      const redirectResponse = NextResponse.redirect(
        new URL(`/auth?next=${pathname}`, request.url)
      );
      redirectResponse.cookies.delete("hsn-admin-session");
      return redirectResponse;
    }

    return NextResponse.next();
  }

  // Client routes: refresh Supabase session + guard (skip /client/auth/* pages)
  if (pathname.startsWith("/client") && !pathname.startsWith("/client/auth")) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (cookiesToSet) => {
            // Update request cookies so server components see the refreshed session
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            // Recreate response with updated request, then set response cookies for the browser
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(
        new URL(`/client/auth?next=${encodeURIComponent(pathname)}`, request.url)
      );
    }

    // If user has 2FA enrolled but hasn't verified this session, send to verify page
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      return NextResponse.redirect(
        new URL(`/client/auth/verify?next=${encodeURIComponent(pathname)}`, request.url)
      );
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/client/:path*", "/admin/:path*"],
};
