import { withIronSessionApiRoute, withIronSessionSsr } from "iron-session/next";
import {
  GetServerSidePropsContext,
  GetServerSidePropsResult,
  NextApiHandler,
} from "next";
import getConfig from "next/config";

import { ServerRuntimeConfig } from "../types";
const { COOKIE_PASSWORD, IS_PRODUCTION, COOKIE_NAME } = getConfig()
  .serverRuntimeConfig as ServerRuntimeConfig;

const sessionOptions = {
  password: COOKIE_PASSWORD,
  cookieName: COOKIE_NAME,
  // secure: true should be used in production (HTTPS) but can't be used in development (HTTP)
  cookieOptions: {
    secure: IS_PRODUCTION,
  },
};

export function withSessionRoute(handler: NextApiHandler) {
  return withIronSessionApiRoute(handler, sessionOptions);
}

export function withSessionSsr<
  P extends { [key: string]: unknown } = { [key: string]: unknown },
>(
  handler: (
    context: GetServerSidePropsContext,
  ) => GetServerSidePropsResult<P> | Promise<GetServerSidePropsResult<P>>,
) {
  return withIronSessionSsr(handler, sessionOptions);
}
