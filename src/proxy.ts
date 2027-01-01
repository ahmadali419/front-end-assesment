import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/server/session-cookie";

export const proxy = (request: NextRequest) => {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const url = new URL("/login", request.url);
  const target = request.nextUrl.pathname + request.nextUrl.search;
  if (target !== "/") url.searchParams.set("next", target);
  return NextResponse.redirect(url);
};

export const config = {
  matcher: ["/((?!api|login|images/|_next/static|_next/image|favicon.ico).*)"],
};
