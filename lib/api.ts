import Axios from "axios";
import getConfig from "next/config";

import { ServerRuntimeConfig } from "../types";

const { PERDIEM_API, BONO_API, ANDROID_PUBLISHER_URL } = getConfig()
  .serverRuntimeConfig as ServerRuntimeConfig;

const headers = {
  Accept: "application/json",
  "Content-Type": "application/json",
  "Accept-Encoding": "gzip,deflate,compress",
};

export const perdiemApi = Axios.create({
  baseURL: PERDIEM_API,
  headers,
});

export const bonoApi = Axios.create({
  baseURL: BONO_API,
  headers,
});

export const androidPublisherApi = Axios.create({
  baseURL: ANDROID_PUBLISHER_URL,
});
