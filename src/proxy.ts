import { NextResponse, type NextRequest } from "next/server";
import { checkBasicAuth } from "@/lib/basic-auth";

export function proxy(request: NextRequest) {
  const result = checkBasicAuth(request.headers.get("authorization"), {
    user: process.env.APP_USER,
    password: process.env.APP_PASSWORD,
    isProduction: process.env.NODE_ENV === "production",
  });

  if (result === "allow") return NextResponse.next();
  if (result === "misconfigured") {
    return new NextResponse("Sunucu yapılandırması eksik.", { status: 503 });
  }
  return new NextResponse("Giriş gerekli.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Is Basvuru Takip"' },
  });
}

export const config = {
  // Static build assets carry no user data.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
