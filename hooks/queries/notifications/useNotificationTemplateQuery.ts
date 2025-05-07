import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { DynamicNotificationsTemplatesType } from "@/types/Notification";
import { getFromLocalStorage } from "@/utils";

const getNotificationTemplates = async (offset: number) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset,
  };

  const {
    data,
  }: {
    data: {
      notification_templates: DynamicNotificationsTemplatesType[];
      total_notification_templates: number;
    };
  } = await serverApi.get(
    `/stores/${String(storeId)}/notifications-templates`,
    {
      params,
    },
  );
  return data;
};

export const useGetNotificationTemplates = (offset = 0) => {
  return useQuery({
    queryKey: ["notifications_templates", offset],
    queryFn: () => {
      return getNotificationTemplates(offset);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
