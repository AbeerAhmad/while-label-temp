import getConfig from "next/config";
import { Client, Environment } from "square";

import { PublicRuntimeConfig } from "../types";
const { NODE_ENV } = getConfig().publicRuntimeConfig as PublicRuntimeConfig;

const environment =
  NODE_ENV === "production" ? Environment.Production : Environment.Sandbox;

/**
 * Square Client Instance
 * timeout: number;
 * squareVersion: string;
 * additionalHeaders: Readonly<Record<string, string>>;
 * userAgentDetail: string;
 * environment: Environment;
 * customUrl: string;
 * accessToken: string;
 * httpClientOptions?: Partial<HttpClientOptions>;
 * unstable_httpClientOptions?: any;
 */
// eslint-disable-next-line import/no-anonymous-default-export
export default new Client({ environment });
