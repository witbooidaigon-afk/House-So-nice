import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin + dashboard routes: check hsn-admin-session cookie (existing behavior)
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
    const adminSession = request.cookies.get("hsn-admin-session");
    if (!adminSession) {
      return NextResponse.redirect(new URL(`/auth?next=${pathname}`, request.url));
    }
    return NextResponse.next();
  }

  // Client routes: check Supabase session (skip the auth page itself)
  if (pathname.startsWith("/client") && pathname !== "/client/auth") {
    const response = NextResponse.next({ request: { headers: request.headers } });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (cookiesToSet) => {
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
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/client/:path*", "/admin/:path*"],
};
