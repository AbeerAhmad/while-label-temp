import { keepPreviousData, useQuery } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { ConsumerNotification } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getConsumerNotificationById = async (
  consumer_notification_id: string,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: { consumer_notification: ConsumerNotification } } =
    await serverApi.get(
      `/stores/${String(
        storeId,
      )}/consumer-notifications/${consumer_notification_id}`,
    );
  return data;
};

const getAllConsumerNotification = async () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const {
    data,
  }: {
    data: {
      consumer_notifications: ConsumerNotification[];
      total_consumer_notifications: number;
    };
  } = await serverApi.get(`/stores/${String(storeId)}/consumer-notifications`);
  return data;
};

export const useGetConsumerNotificationById = (
  consumer_notification_id: string,
) => {
  return useQuery({
    queryKey: [consumer_notification_id],
    queryFn: () => getConsumerNotificationById(consumer_notification_id),
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export const useGetAllConsumerNotifications = () => {
  return useQuery({
    queryKey: ["consumer_notifications"],
    queryFn: getAllConsumerNotification,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
