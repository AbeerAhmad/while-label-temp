import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { MerchantNotificationType } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getMerchantNotifications = async (offset: number) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset,
  };

  const {
    data,
  }: {
    data: {
      merchantNotifications: MerchantNotificationType[];
      totalMerchantNotifications: number;
    };
  } = await serverApi.get(`/stores/${String(storeId)}/merchant-notifications`, {
    params,
  });
  return data;
};

export const useGetMerchantNotifications = (offset = 0) => {
  return useQuery({
    queryKey: ["merchant_notifications", offset],
    queryFn: () => {
      return getMerchantNotifications(offset);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
