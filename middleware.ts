import { type NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const session = request.cookies.get("hsn-admin-session");
  if (!session) {
    return NextResponse.redirect(new URL(`/auth?next=${request.nextUrl.pathname}`, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
