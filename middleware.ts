import { getIronSession } from "iron-session/edge";
import { NextRequest, NextResponse } from "next/server";

import { COOKIE_NAME, COOKIE_PASSWORD } from "./config/constants";
import sessionConfig from "./config/session";

const IS_PRODUCTION = ["production", "staging"].includes(process.env.NODE_ENV);

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const session = await getIronSession(req, res, {
    cookieName: COOKIE_NAME,
    password: COOKIE_PASSWORD,
    cookieOptions: {
      secure: IS_PRODUCTION,
    },
  });

  const pathName = req.nextUrl.pathname;
  if (IS_PRODUCTION && req.headers.get("x-forwarded-proto") !== "https") {
    if (
      pathName.startsWith("/dashboard") &&
      !session?.[sessionConfig.isAdmin]
    ) {
      if (!session?.[sessionConfig.isLoggedIn]) {
        return NextResponse.redirect(
          `https://${
            req.headers.get("host") as string
          }/signin?redirect_to=${pathName}`,
          301,
        );
      }

      if (!session?.[sessionConfig.storeHasAccess]) {
        return NextResponse.redirect(
          `https://${req.headers.get("host") as string}/no-access`,
          301,
        );
      }
    }

    if (pathName.startsWith("/admin")) {
      if (
        !session?.[sessionConfig.isAdmin] ||
        !session?.[sessionConfig.isLoggedIn]
      ) {
        return NextResponse.redirect(
          `https://${
            req.headers.get("host") as string
          }/admin/signin?redirect_to=${pathName}`,
          301,
        );
      }
    }

    if (
      pathName.startsWith("/no-access") &&
      session?.[sessionConfig.storeHasAccess]
    ) {
      return NextResponse.redirect(
        `https://${req.headers.get("host") as string}/dashboard`,
        301,
      );
    }

    return NextResponse.redirect(
      `https://${req.headers.get("host") as string}${pathName}`,
      301,
    );
  }

  if (pathName.startsWith("/dashboard") && !session?.[sessionConfig.isAdmin]) {
    if (!session?.[sessionConfig.isLoggedIn]) {
      return NextResponse.redirect(
        new URL(`/signin?redirect_to=${pathName}`, req.url),
      );
    }

    if (!session?.[sessionConfig.storeHasAccess]) {
      return NextResponse.redirect(new URL("/onboarding/connect-pos", req.url));
    }
  }

  if (
    pathName.startsWith("/no-access") &&
    session?.[sessionConfig.storeHasAccess]
  ) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return res;
}
