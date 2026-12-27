import { NextResponse, type NextRequest } from "next/server";

/**
 * Exposes the request pathname to Server Components (the global not-found page
 * reads it to pick the right language/direction). Next.js does not provide a
 * built-in pathname header, so we attach it here.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  // Skip static assets and generated images/fonts where the header is unused.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff2?)$).*)",
  ],
};
