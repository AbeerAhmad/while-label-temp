import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  isSupported,
  Messaging,
} from "firebase/messaging";
import getConfig from "next/config";

import {
  ALL_LOCATIONS_TOPIC,
  FIREBASE_CONFIG,
  MD_ADMIN_TOPIC,
  MD_MERCHANT_TOPIC,
  TOPIC_PREFIX,
  USER_TYPES,
} from "./config/constants";
import sessionConfig from "./config/session";
import serverApi from "./lib/apiInstances/serverApi";
import { logger } from "./lib/logger";
import { User } from "./types";
import { getFromLocalStorage } from "./utils";
const { NEXT_PUBLIC_FIREBASE_FCM_VAPID_KEY } = getConfig().publicRuntimeConfig;

const app = getApps().length === 0 ? initializeApp(FIREBASE_CONFIG) : getApp();

const messaging = async () => {
  const supported = await isSupported();
  if (!supported) {
    return null;
  }
  const messagingInstance = getMessaging(app);
  return messagingInstance as unknown;
};

export const subscribeToTopics = async (token: string, topics?: string[]) => {
  const activeStoreId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const user = getFromLocalStorage<User>(sessionConfig.user);

  if (!activeStoreId || !token || !user) {
    return;
  }

  let topicsToSubscribe: string[] = [];

  if (user.type === USER_TYPES.ADMIN) {
    topicsToSubscribe = [`${MD_ADMIN_TOPIC}`];
  } else {
    const isAllLocation = user.notifications_preference?.notify_all_locations;
    const notifyLocations =
      user?.notifications_preference?.notify_location_ids?.map(
        (locationId) => `${activeStoreId}_location_${locationId}`,
      ) || [];

    const allTopics = isAllLocation
      ? [`${activeStoreId}_${ALL_LOCATIONS_TOPIC}`, activeStoreId]
      : [...notifyLocations, activeStoreId, MD_MERCHANT_TOPIC];

    topicsToSubscribe = topics?.length ? topics : allTopics;
  }
  try {
    await serverApi.post(
      `/stores/${activeStoreId}/firebase-topic?subscribe=true`,
      {
        token: token,
        topics: topicsToSubscribe,
      },
    );
    // ADDING IT HERE FOR STAGING TESTING
    console.log(
      `Subscribed to following topics: ${JSON.stringify(topicsToSubscribe)}`,
    );
  } catch (err) {
    logger.error(
      `Failed to subscribe to topic: ${TOPIC_PREFIX}_${activeStoreId}`,
      err,
    );
  }
};

export const unsubscribeToTopics = async (topics?: string[]) => {
  const activeStoreId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const firebaseToken = getFromLocalStorage<string>(
    sessionConfig.firebaseToken,
  );

  if (!activeStoreId || !firebaseToken || !user) {
    return;
  }

  let topicsToUnsubscribe: string[] = [];

  if (user.type === USER_TYPES.ADMIN) {
    topicsToUnsubscribe = [`${MD_ADMIN_TOPIC}`];
  } else {
    const isAllLocation = user.notifications_preference?.notify_all_locations;

    const notifyLocations =
      user?.notifications_preference?.notify_location_ids?.map(
        (locationId) => `${activeStoreId}_location_${locationId}`,
      ) || [];

    const allTopics = isAllLocation
      ? [
          `${activeStoreId}_${ALL_LOCATIONS_TOPIC}`,
          activeStoreId,
          MD_MERCHANT_TOPIC,
        ]
      : [...notifyLocations, activeStoreId, MD_MERCHANT_TOPIC];

    topicsToUnsubscribe = topics?.length ? topics : allTopics;
  }

  try {
    await serverApi.post(
      `/stores/${activeStoreId}/firebase-topic?subscribe=false`,
      {
        token: firebaseToken,
        topics: topicsToUnsubscribe,
      },
    );

    // ADDING IT HERE FOR STAGING TESTING
    console.log(`Unsubscribed to following topics: ${topicsToUnsubscribe}`);
  } catch (err) {
    logger.error(
      `Failed to unsubscribe from topic: ${TOPIC_PREFIX}_${activeStoreId}`,
      err,
    );
  }
};

export const fetchToken = async () => {
  try {
    const fcmMessaging = (await messaging()) as Messaging;
    const activeStoreId = getFromLocalStorage<string>(
      sessionConfig.activeStore,
    );
    if (fcmMessaging && activeStoreId) {
      const token = await getToken(fcmMessaging, {
        vapidKey: NEXT_PUBLIC_FIREBASE_FCM_VAPID_KEY,
      });

      if (token) {
        // Subscribe the user to the topic based on their active store
        await subscribeToTopics(token);
      }
      return token;
    }
    return null;
  } catch (err) {
    logger.error(
      `An error occurred while fetching the token: ${err as string}`,
    );
    return null;
  }
};

export { app, messaging };
