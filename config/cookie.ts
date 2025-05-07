import type { IronSessionOptions } from "iron-session";
import getConfig from "next/config";

import { ServerRuntimeConfig } from "../types";

const { COOKIE_DOMAIN, IS_PRODUCTION, COOKIE_NAME, COOKIE_PASSWORD } =
  getConfig().serverRuntimeConfig as ServerRuntimeConfig;

const cookieConfig: IronSessionOptions = {
  cookieName: COOKIE_NAME,
  password: COOKIE_PASSWORD,
  cookieOptions: {
    secure: IS_PRODUCTION,
    domain: COOKIE_DOMAIN ?? undefined,
  },
};

export default cookieConfig;
