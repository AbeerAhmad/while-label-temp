import { keepPreviousData, useQuery } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { OrderAnalyticsResponse } from "@/types";
import {
  CustomerAnalyticsResponse,
  ReferralsAnalyticsResponse,
  SubscriptionsAnalyticsResponse,
} from "@/types/Analytics";
import { getFromLocalStorage } from "@/utils";

type Props = {
  interval: string;
  enabled?: boolean;
};

const getOrderAnalytics = async ({
  interval,
  locations_ids,
}: Props & { locations_ids?: string[] }) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: OrderAnalyticsResponse } = await serverApi.get(
    `/stores/${String(storeId)}/analytics/orders`,
    {
      params: {
        interval,
        ...(locations_ids?.length && { external_location_ids: locations_ids }),
      },
    },
  );
  return data;
};

const getCustomersAnalytics = async ({ interval }: Props) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: CustomerAnalyticsResponse } = await serverApi.get(
    `/stores/${String(storeId)}/analytics/customers`,
    {
      params: { interval },
    },
  );
  return data;
};

const getReferralsAnalytics = async ({ interval }: Props) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: ReferralsAnalyticsResponse } = await serverApi.get(
    `/stores/${String(storeId)}/analytics/referrals`,
    {
      params: { interval },
    },
  );
  return data;
};

const getSubscriptionsAnalytics = async ({ interval }: Props) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: SubscriptionsAnalyticsResponse } =
    await serverApi.get(`/stores/${String(storeId)}/analytics/subscriptions`, {
      params: { interval },
    });
  return data;
};

export const useGetOrdersAnalytics = ({
  interval,
  locations_ids,
}: Props & { locations_ids?: string[] }) => {
  return useQuery({
    queryKey: ["order_analytics", { interval, locations_ids }],
    queryFn: () => {
      return getOrderAnalytics({ interval, locations_ids });
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 60 * 1000 * 4, // 4 hours
  });
};

export const useGetCustomersAnalytics = ({ interval }: Props) => {
  return useQuery({
    queryKey: ["customer_analytics", { interval }],
    queryFn: () => {
      return getCustomersAnalytics({ interval });
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 60 * 1000 * 4, // 4 hours
  });
};

export const useGetReferralsAnalytics = ({
  interval,
  enabled = false,
}: Props) => {
  return useQuery({
    enabled,
    queryKey: ["referrals_analytics", { interval }],
    queryFn: () => {
      return getReferralsAnalytics({ interval });
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 60 * 1000 * 4, // 4 hours
  });
};

export const useGetSubscriptionsAnalytics = ({ interval }: Props) => {
  return useQuery({
    queryKey: ["subscriptions_analytics", { interval }],
    queryFn: () => {
      return getSubscriptionsAnalytics({ interval });
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 60 * 1000 * 4, // 4 hours
  });
};
