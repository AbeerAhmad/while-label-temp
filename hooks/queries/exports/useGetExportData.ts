import { useQuery } from "@tanstack/react-query";

import { EXPORT_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Customer, Order, ReferralsType, Review } from "@/types";
import { getFromLocalStorage } from "@/utils";

export type ExportResponseType = {
  orders: (Order & { customer_name: string; email: string; phone: string })[];
  customers: Customer[];
  reviews: (Review & { customer_name: string; email: string; phone: string })[];
  referrals: (ReferralsType & {
    email: string;
    phone: string;
  })[];
};

const getExportData = async (
  type: string,
  interval: string,
  external_location_id: string[],
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    type: type,
    interval: interval,
    external_location_id: external_location_id,
  };

  const { data }: { data: ExportResponseType } = await serverApi.get(
    `/stores/${String(storeId)}/exports`,
    {
      params,
    },
  );
  return data;
};

export const useGetExportData = (
  type: string,
  interval: string,
  external_location_id: string[],
) => {
  return useQuery({
    queryKey: ["export", type, interval, external_location_id],
    queryFn: () => {
      return getExportData(type, interval, external_location_id);
    },
    enabled: !!type && type !== EXPORT_TYPES.SUBSCRIPTIONS,
    staleTime: 60 * 5000,
  });
};
