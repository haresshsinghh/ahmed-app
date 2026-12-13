import { NextResponse } from "next/server";

export function middleware(request: Request) {
  const { pathname } = new URL(request.url);

  // Allow public paths
  const publicPaths = ["/", "/login", "/register", "/api/auth", "/api/customer"];
  if (publicPaths.some((p) => pathname === p || pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow NextAuth internal routes
  if (pathname.startsWith("/_next") || pathname.endsWith(".ico") || pathname.endsWith(".svg") || pathname.endsWith(".png") || pathname.endsWith(".jpg")) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};



