import { NextResponse } from "next/server";

export function middleware(req) {
  const token = req.cookies.get("token")?.value;
  const url = req.nextUrl.clone();

  const ownerOnly = ["/admin_panel", "/ownr_profile"];
  const customerOnly = ["/cstmr_profile", "/schedule"];
  const openRoutes = ["/", "/services", "/salons", "/get_listed", "/s_services"];

  if (!token) {
    if (openRoutes.includes(url.pathname)) {
      return NextResponse.next();
    }
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  let user = null;
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64").toString()
    );
    user = payload;
  } catch (e) {
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  if (url.pathname === "get_listed" && user !== null) {
    return;
  }

  if (ownerOnly.includes(url.pathname) && user.role !== "owner") {
    url.pathname = "/admin_panel";
    return NextResponse.redirect(url);
  }

  if (customerOnly.includes(url.pathname) && user.role !== "customer") {
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  if ((url.pathname === "/" || url.pathname === "/salons" || url.pathname === "/services" || url.pathname === "/s_services") && user.role === "owner") {
    url.pathname = "/admin_panel";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api).*)", 
  ],
};
